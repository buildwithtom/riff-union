import { defineConfig, devices } from "@playwright/test";
const baseURL = "http://127.0.0.1:4173";

export default defineConfig({
  testDir: "./tests/e2e",
  forbidOnly: !!process.env.CI,
  workers: 2,
  use: { baseURL, trace: "retain-on-failure" },
  webServer: {
    command: "next start -H 127.0.0.1 -p 4173",
    url: baseURL,
    reuseExistingServer: false,
    stderr: "ignore",
  },
  projects: [
    {
      name: "mobile-320",
      use: {
        ...devices["Pixel 7"],
        viewport: { width: 320, height: 740 },
        browserName: "chromium",
      },
    },
    {
      name: "android-chrome",
      use: { ...devices["Pixel 7"], browserName: "chromium" },
    },
    {
      name: "iphone-safari",
      use: { ...devices["iPhone 15"], browserName: "webkit" },
    },
    {
      name: "iphone-landscape",
      use: { ...devices["iPhone 15 landscape"], browserName: "webkit" },
    },
    {
      name: "tablet",
      use: { ...devices["iPad (gen 7)"], browserName: "webkit" },
    },
    {
      name: "tablet-landscape",
      use: { ...devices["iPad (gen 7) landscape"], browserName: "webkit" },
    },
    {
      name: "desktop",
      testIgnore: "**/touch.spec.ts",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
      },
    },
  ],
});
