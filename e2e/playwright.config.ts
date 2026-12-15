import { defineConfig, devices } from "@playwright/test";

// Three engines: Chromium (also covers Edge — same Blink engine),
// Firefox (Gecko), WebKit (Safari's engine). Real Edge is not installed
// on this Linux VM; see README.md.
export default defineConfig({
  testDir: "./tests",
  outputDir: "./test-results",
  timeout: 30_000,
  fullyParallel: true,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:4329",
    viewport: { width: 1280, height: 800 },
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
    { name: "firefox", use: { ...devices["Desktop Firefox"], viewport: { width: 1280, height: 800 } } },
    { name: "webkit", use: { ...devices["Desktop Safari"], viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    // Rebuild dist/ (the component imports normalizeColor from the
    // package root, i.e. dist/) and the harness site, then serve it.
    command: "npm run build && npx astro build --root e2e && node e2e/serve.mjs",
    cwd: "..",
    url: "http://127.0.0.1:4329/c/full-top-bar/",
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
