#!/usr/bin/env bash
# Smoke test against a deployed cluster: frontend health, catalog renders, API login works,
# Prometheus scrapes metrics. Each step is retried a bounded number of times so transient
# startup/networking delays (e.g. a cold Rails pod hitting the BFF's 10s API timeout) do not
# fail the run, while a persistent failure still does and names the step that failed.
set -euo pipefail
BASE=${1:-http://localhost:3000}
PROM=${2:-http://localhost:9090}
ATTEMPTS=${VERIFY_ATTEMPTS:-12}
DELAY=${VERIFY_DELAY:-5}

# Output of the last attempt, shown if the step ultimately fails.
last=""

# step <description> <function> [args...]: retries the function up to ATTEMPTS times.
step() {
  local name=$1; shift
  local attempt
  for attempt in $(seq 1 "$ATTEMPTS"); do
    if "$@"; then
      echo "ok: $name (attempt $attempt/$ATTEMPTS)"
      return 0
    fi
    echo "retry: $name failed (attempt $attempt/$ATTEMPTS)" >&2
    sleep "$DELAY"
  done
  echo "FAILED: $name after $ATTEMPTS attempts. Last output:" >&2
  echo "${last:0:1000}" >&2
  exit 1
}

# Fetches a URL and succeeds if the body contains the needle. The body goes through a
# variable, not `curl | grep -q`, which can fail with SIGPIPE under pipefail.
fetch_contains() {
  local url=$1 needle=$2
  last=$(curl -sS --fail --max-time 20 "$url" 2>&1) || return 1
  [[ $last == *"$needle"* ]]
}

# Logging in goes through a Server Action, so verify the API from inside the cluster instead.
api_login() {
  last=$(kubectl -n minishop run verify --rm -i --restart=Never --image=curlimages/curl -- \
    curl -sS --fail --max-time 20 -X POST http://backend:3000/api/v1/session \
    -H "Content-Type: application/json" \
    -d '{"session":{"email_address":"customer@example.com","password":"password123"}}' 2>&1) || return 1
  [[ $last == *'"token"'* ]]
}

# Prometheus needs a scrape cycle to see traffic, so it gets its own query.
prometheus_has_metrics() {
  last=$(curl -sS --fail --max-time 20 "$PROM/api/v1/query?query=sum(http_requests_total)" 2>&1) || return 1
  [[ $last == *'"result":[{'* ]]
}

step "frontend health ($BASE/healthz)" fetch_contains "$BASE/healthz" '"status":"ok"'
step "catalog renders seeded products ($BASE/)" fetch_contains "$BASE/" "Wireless Mouse"
step "API login for the demo customer (in-cluster)" api_login
step "Prometheus has http_requests_total ($PROM)" prometheus_has_metrics

echo "Verified: shop, API login and Prometheus metrics"
