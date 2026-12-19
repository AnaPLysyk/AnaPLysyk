import { defineConfig, devices } from "@playwright/test";
import os from "node:os";
import path from "node:path";

const PORTA = 8793;
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.mjs",
  // relatórios e artefatos fora do repositório, para não sujar o git
  outputDir: process.env.RESULTADOS_PLAYWRIGHT || path.join(os.tmpdir(), "portfolio-playwright-resultados"),
  reporter: process.env.CI ? [["list"], ["html", { open: "never", outputFolder: "relatorio-html" }]] : [["list"]],
  timeout: 60_000,
  retries: 0,
  use: { baseURL: `http://127.0.0.1:${PORTA}`, ...devices["Desktop Chrome"], viewport: { width: 1284, height: 800 } },
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
  webServer: { command: "node tests/servidor.mjs", url: `http://127.0.0.1:${PORTA}/index.html`, reuseExistingServer: false, timeout: 20_000 },
});
