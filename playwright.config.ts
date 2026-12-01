import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3047";

export default defineConfig({
  testDir: "./tests/e2e",
  outputDir: ".artifacts/playwright",
  workers: 1,
  use: {
    baseURL,
    viewport: { width: 390, height: 844 },
    colorScheme: "light",
    reducedMotion: "reduce",
  },
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
  webServer: {
    command: "npm run start",
    url: baseURL,
    timeout: 120_000,
    env: { NEXT_TELEMETRY_DISABLED: "1" },
  },
});
