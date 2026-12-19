import { defineConfig } from '@playwright/test'
import { defineBddConfig } from 'playwright-bdd'

const porta = Number(process.env.PORTA_DO_PORTFOLIO ?? 4173)

const pastaGerada = defineBddConfig({
  features: 'tests/portfolio/features/*.feature',
  steps: ['tests/portfolio/steps/*.steps.ts', 'tests/portfolio/fixtures/contexto.ts'],
})

export default defineConfig({
  testDir: pastaGerada,
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,
  forbidOnly: !!process.env.CI,
  // Sem retry de propósito: teste instável é defeito a corrigir, não a esconder.
  retries: 0,
  reporter: [
    process.env.CI ? ['github'] : ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'test-results/resultado.json' }],
  ],
  use: {
    baseURL: `http://127.0.0.1:${porta}`,
    viewport: { width: 1366, height: 850 },
    trace: 'retain-on-failure',
    // Em máquinas sem o Chromium do Playwright, CHROME_PATH aponta para um Chrome instalado.
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
  webServer: {
    command: 'node scripts/servir-portfolio.mjs',
    url: `http://127.0.0.1:${porta}/`,
    reuseExistingServer: false,
    timeout: 15_000,
    env: { PORTA_DO_PORTFOLIO: String(porta) },
  },
})
