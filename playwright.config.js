import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  timeout: 45000,
  use: {
    baseURL: "http://127.0.0.1:4189",
    browserName: process.env.TEST_BROWSER || "chromium",
    channel: process.env.BROWSER_CHANNEL || undefined,
    actionTimeout: 6000,
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4189 --strictPort",
    url: "http://127.0.0.1:4189",
    reuseExistingServer: false,
  },
});
