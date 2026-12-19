import { defineConfig, devices } from "@playwright/test";
import os from "node:os";
import path from "node:path";

const PORTA = 8793;
const viewportPadrao = { width: 1284, height: 800 };

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.mjs",
  // relatorios e artefatos fora do repositorio, para nao sujar o git
  outputDir: process.env.RESULTADOS_PLAYWRIGHT || path.join(os.tmpdir(), "portfolio-playwright-resultados"),
  reporter: process.env.CI ? [["list"], ["html", { open: "never", outputFolder: "relatorio-html" }]] : [["list"]],
  timeout: 60_000,
  retries: 0,
  use: { baseURL: `http://127.0.0.1:${PORTA}` },
  projects: [
    // Chromium roda a suite inteira.
    { name: "chromium", use: { ...devices["Desktop Chrome"], viewport: viewportPadrao } },
    // WebKit (motor do Safari) roda so os testes marcados com @webkit: layout, menu, ancoras, imagens e interacoes.
    { name: "webkit", grep: /@webkit/, use: { ...devices["Desktop Safari"], viewport: viewportPadrao } },
  ],
  webServer: { command: "node tests/servidor.mjs", url: `http://127.0.0.1:${PORTA}/index.html`, reuseExistingServer: false, timeout: 20_000 },
});