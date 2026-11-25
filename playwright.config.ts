import { defineConfig, devices } from "@playwright/test";

// Two production servers: one with the real API key (AI mode), one with an invalid key so every
// Claude call fails with a real 401 and the app must fall back to rules-only.
export default defineConfig({
  testDir: "e2e",
  timeout: 45_000,
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: { ...devices["Pixel 7"], browserName: "chromium" },
  projects: [
    { name: "ai", use: { baseURL: "http://localhost:3200" }, grepInvert: /@rules-only/ },
    { name: "rules-only", use: { baseURL: "http://localhost:3201" }, grep: /@rules-only|@any/ },
  ],
  webServer: [
    { command: "npx next start -p 3200", port: 3200, reuseExistingServer: false, timeout: 60_000 },
    { command: "npx next start -p 3201", port: 3201, reuseExistingServer: false, timeout: 60_000, env: { ANTHROPIC_API_KEY: "sk-ant-invalid-e2e-key" } },
  ],
});
