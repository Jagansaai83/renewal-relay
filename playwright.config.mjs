import { defineConfig, devices } from "@playwright/test";
const localChrome = process.env.CHROMIUM_EXECUTABLE;
export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30000,
  workers: 1,
  reporter: [["list"], ["json", { outputFile: "test-results/results.json" }]],
  use: { baseURL: "http://127.0.0.1:8765", trace: "retain-on-failure" },
  webServer: [
    {
      command: "python tests/serve.py 8765",
      url: "http://127.0.0.1:8765",
      reuseExistingServer: false,
    },
    {
      command: "python tests/serve.py 8766",
      url: "http://127.0.0.1:8766",
      reuseExistingServer: false,
    },
  ],
  projects: [
    {
      name: "Chromium desktop",
      use: {
        ...devices["Desktop Chrome"],
        launchOptions: localChrome
          ? { executablePath: localChrome, args: ["--no-sandbox"] }
          : undefined,
      },
    },
    {
      name: "Chromium mobile",
      use: {
        ...devices["Pixel 7"],
        launchOptions: localChrome
          ? { executablePath: localChrome, args: ["--no-sandbox"] }
          : undefined,
      },
    },
    { name: "Firefox desktop", use: { ...devices["Desktop Firefox"] } },
    { name: "WebKit desktop", use: { ...devices["Desktop Safari"] } },
    { name: "WebKit mobile", use: { ...devices["iPhone 13"] } },
  ],
});
