#!/usr/bin/env bash
# Deploys MiniShop to the current kubectl context (a local kind cluster).
# Expects minishop-backend:dev and minishop-frontend:dev to be loaded into the cluster
# (see README: docker build + kind load docker-image).
set -euo pipefail
cd "$(dirname "$0")"

NS=minishop
kubectl apply -f 00-namespace.yaml

# Secrets are generated once and never committed. Re-running keeps existing values.
if ! kubectl -n "$NS" get secret minishop-secrets >/dev/null 2>&1; then
  kubectl -n "$NS" create secret generic minishop-secrets \
    --from-literal=SECRET_KEY_BASE="$(openssl rand -hex 64)" \
    --from-literal=DB_PASSWORD="$(openssl rand -hex 16)"
fi

kubectl apply -f 10-config.yaml -f 20-postgres.yaml
kubectl -n "$NS" rollout status statefulset/postgres --timeout=180s

# Migrate and seed before the app starts.
kubectl -n "$NS" delete job migrate --ignore-not-found
kubectl apply -f 30-migrate.yaml
kubectl -n "$NS" wait --for=condition=complete job/migrate --timeout=240s

kubectl apply -f 40-backend.yaml -f 50-worker.yaml -f 60-frontend.yaml -f 70-prometheus.yaml
kubectl -n "$NS" rollout restart deployment/backend deployment/worker deployment/frontend >/dev/null
for d in backend worker frontend prometheus; do
  kubectl -n "$NS" rollout status deployment/$d --timeout=240s
done

echo "MiniShop is running: http://localhost:3000  (Prometheus: http://localhost:9090)"
