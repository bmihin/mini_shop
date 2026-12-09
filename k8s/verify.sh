#!/usr/bin/env bash
# Smoke test against a deployed cluster: catalog renders, login works, metrics are scraped.
set -euo pipefail
BASE=${1:-http://localhost:3000}
PROM=${2:-http://localhost:9090}

curl -fsS "$BASE/healthz" >/dev/null
curl -fsS "$BASE/" | grep -q "Wireless Mouse"

# Logging in goes through a Server Action, so verify the API through the cluster instead.
kubectl -n minishop run verify --rm -i --restart=Never --image=curlimages/curl -- \
  sh -c 'curl -fsS -X POST http://backend:3000/api/v1/session -H "Content-Type: application/json" \
    -d "{\"session\":{\"email_address\":\"customer@example.com\",\"password\":\"password123\"}}" | grep -q token'

# Prometheus needs a scrape cycle to see traffic.
for _ in $(seq 1 12); do
  if curl -fsS "$PROM/api/v1/query?query=sum(http_requests_total)" | grep -q '"result":\[{'; then
    echo "Verified: shop, API login and Prometheus metrics"; exit 0
  fi
  sleep 5
done
echo "Prometheus returned no http_requests_total series" >&2; exit 1
