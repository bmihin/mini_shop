MiniShop
Rails API (backend/), Next.js (frontend/), PostgreSQL. Rails owns business logic, authorization, pricing and inventory; Next.js handles UI, SSR and BFF. Prefer framework conventions and minimal dependencies.
Environment
- CachyOS, Fish, RubyMine.
- Ruby 4.0.10 / Rails 8.1.4.1 via rbenv. Use the existing installation (rbenv exec if needed).
- Node.js 24.24.0 / npm 11.21.3 in root .node/bin. 
- PostgreSQL 19.0 via Docker Compose; separate development and test databases.
- No system upgrades, system package installations, additional version managers, system library or shell configuration changes. Application dependencies are allowed.
- Keep .node/, node_modules/, .idea/ and local secrets out of Git.
  Workflow
- Preserve unrelated changes. Ask before destructive operations, architecture changes or unrequested commits, pushes and branch changes.
- Add relevant tests, run the applicable checks and fix introduced regressions.
- Discover commands from project configuration. Review the diff before finishing. Report changes, actual verification results and blockers concisely.