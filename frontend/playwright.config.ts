import { defineConfig, devices } from "@playwright/test";

const PORT = 3177;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: 4,
  use: { baseURL: `http://localhost:${PORT}`, channel: "chrome", screenshot: "only-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  // Tests run against the production build: run `npm run build` first.
  webServer: { command: `node node_modules/next/dist/bin/next start -p ${PORT}`, url: `http://localhost:${PORT}`, reuseExistingServer: !process.env.CI },
});
