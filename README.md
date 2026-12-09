# MiniShop

A small e-commerce and inventory prototype for practicing Rails, PostgreSQL, Next.js, Docker, Kubernetes, CI/CD and monitoring.

- `backend/`: Rails 8.1 API (`/api/v1`), Active Record, PostgreSQL, Active Job + Solid Queue. Owns authorization, prices and inventory.
- `frontend/`: Next.js 16 (App Router, TypeScript). Server components talk to Rails; mutations are Server Actions. The session token lives in an HttpOnly cookie, never in browser storage.
- `k8s/`: kind cluster config and plain Kubernetes manifests. `compose.yaml`: Docker Compose. `.github/workflows/ci.yml`: CI/CD.

Demo accounts (seeded, password `password123`): `admin@example.com`, `customer@example.com`.

## Local development

Requires Ruby 4.0.10 (rbenv), Node 24.24.0 in `.node/bin`, and a PostgreSQL 19 server (Compose below provides one).

```sh
docker compose up -d db                        # PostgreSQL on 127.0.0.1:${DB_PORT:-5433}
export DB_PORT=5433 DB_PASSWORD=minishop       # or point DB_* at your own server (defaults: 127.0.0.1:5432, user postgres)
cd backend && bin/rails db:prepare db:seed && bin/rails server -p 3001
cd frontend && npm ci && BACKEND_URL=http://localhost:3001 npm run dev   # http://localhost:3000
```

Checks:

```sh
cd backend  && bin/rubocop && bin/bundler-audit && bin/brakeman -q && bin/rails test
cd frontend && npm run lint && npm run typecheck && npm test && npm run build
cd frontend && npm run test:e2e     # Playwright: starts Rails (own DB minishop_e2e) and Next.js; first run: npx playwright install chromium
```

## Docker Compose (full stack)

```sh
docker compose up --build          # http://localhost:3000
docker compose down                # add -v to also delete the database volume
```

Starts PostgreSQL, a one-shot `migrate` service (schema + seeds), the Rails API, the Solid Queue worker (`bin/jobs`) and Next.js. The default `SECRET_KEY_BASE` in `compose.yaml` is for local use only; export your own for anything else.

## Kubernetes (kind)

```sh
kind create cluster --name minishop --config k8s/kind-config.yaml
docker build -t minishop-backend:dev backend && docker build -t minishop-frontend:dev frontend
kind load docker-image minishop-backend:dev minishop-frontend:dev --name minishop
k8s/deploy.sh                      # secrets, PostgreSQL (PVC), migrate+seed Job, backend x2, worker, frontend x2, Prometheus
k8s/verify.sh                      # smoke test
```

Shop: http://localhost:3000, Prometheus: http://localhost:9090. Tear down with `kind delete cluster --name minishop`.

### Monitoring, scaling, performance

Rails exposes `/metrics` (`http_requests_total{controller,action,method,status}` and `http_request_duration_seconds`). Keep this path off any public ingress. Useful Prometheus queries:

```
sum(rate(http_requests_total[1m]))                                  # request rate
sum(rate(http_requests_total{status=~"5.."}[1m]))                   # error rate
histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[1m])))   # p95 latency
```

Scaling demo: measure, scale, measure again.

```sh
node scripts/loadtest.mjs http://localhost:3000/ 20 20       # through Next.js + Rails (the dependency-free load generator)
kubectl -n minishop scale deployment/backend --replicas=4
kubectl -n minishop scale deployment/frontend --replicas=4
node scripts/loadtest.mjs http://localhost:3000/ 20 20
```

A kind cluster runs on one machine, so gains are bounded by local CPU; compare p95 and throughput, and watch the per-pod load in Prometheus.

## CI/CD (GitHub Actions)

`.github/workflows/ci.yml` runs on pull requests and pushes to `main`/tags:

1. **backend**: RuboCop, bundler-audit, Brakeman, Minitest and seed check against PostgreSQL 19.
2. **frontend**: ESLint, `tsc`, Vitest, `next build`.
3. **e2e**: Playwright browser workflow.
4. **deploy-verification**: builds both images, creates a kind cluster, runs `k8s/deploy.sh` and `k8s/verify.sh`.
5. **publish-images** (push only): pushes `ghcr.io/<owner>/<repo>/backend` and `/frontend` to GHCR once everything else passes.

## Security notes

- Auth: database-backed sessions; the token is a Rails signed ID with a 14-day expiry, and logout destroys the session row. Login and registration are rate limited (per IP and per account).
- CSRF: mutations are Server Actions (POST-only, Origin checked against Host by Next.js) with a `SameSite=Lax` HttpOnly cookie.
- Public registration always creates customers. Create an administrator by promoting a user in `bin/rails console` (`User.find_by!(email_address: "...").admin!`) or by seeding.
- Set `RAILS_FORCE_SSL=false` and `COOKIE_SECURE=false` only for plain-HTTP local deployments (Compose and kind do this).
