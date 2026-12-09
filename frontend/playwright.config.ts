import { defineConfig, devices } from "@playwright/test";

const frontend = "http://localhost:3000";

// Starts Rails (own database, seeded demo data) and Next.js unless they are already running.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: frontend, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "bin/rails db:prepare db:seed && bin/rails server -p 3001",
      cwd: "../backend",
      env: { DB_NAME: "minishop_e2e" }, // keep browser tests away from development data
      url: "http://localhost:3001/health/ready",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      command: "npm run start -- -p 3000",
      env: { BACKEND_URL: "http://localhost:3001", COOKIE_SECURE: "false" },
      url: frontend,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
