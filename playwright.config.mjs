import { defineConfig, devices } from "@playwright/test";
import os from "node:os";
import path from "node:path";

const PORTA = 8793;
const viewportPadrao = { width: 1284, height: 800 };

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.mjs",
  outputDir: process.env.RESULTADOS_PLAYWRIGHT || path.join(os.tmpdir(), "portfolio-playwright-resultados"),
  reporter: process.env.CI ? [["list"], ["html", { open: "never", outputFolder: "relatorio-html" }]] : [["list"]],
  timeout: 60_000,
  retries: 0,
  use: { baseURL: `http://127.0.0.1:${PORTA}` },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"], viewport: viewportPadrao } },
    { name: "webkit", grep: /@webkit/, use: { ...devices["Desktop Safari"], viewport: viewportPadrao } },
  ],
  webServer: { command: "node tests/suporte/servidor.mjs", url: `http://127.0.0.1:${PORTA}/index.html`, reuseExistingServer: false, timeout: 20_000 },
});