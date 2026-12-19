import { defineConfig, devices } from '@playwright/test'
import { defineBddConfig } from 'playwright-bdd'

// Cenários do site profissional (PF-060 em diante) e da central de aprendizado.
const SO_SITE = /@PF-(0[6-9]\d|1\d\d)/
const porta = Number(process.env.PORTA_DO_PORTFOLIO ?? 4173)

const pastaGerada = defineBddConfig({
  features: 'tests/portfolio/features/*.feature',
  steps: ['tests/portfolio/steps/*.steps.ts', 'tests/portfolio/fixtures/contexto.ts'],
})

export default defineConfig({
  testDir: pastaGerada,
  // Desktop: a suíte inteira nos três motores. Celular e tablet: EMULAÇÃO (viewport, user agent e toque do Playwright),
  // só com as páginas do site profissional (@PF-06x em diante). Emulação não é aparelho físico.
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 850 } } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1366, height: 850 } } },
    { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: { width: 1366, height: 850 } } },
    { name: 'android-chrome-emulado', grep: SO_SITE, use: { ...devices['Pixel 7'] } },
    { name: 'iphone-safari-emulado', grep: SO_SITE, use: { ...devices['iPhone 14'] } },
    { name: 'tablet-emulado', grep: SO_SITE, use: { ...devices['iPad (gen 7)'] } },
  ],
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
    trace: 'retain-on-failure',
    // Diagnóstico: PF_MOVIMENTO_REDUZIDO=1 emula prefers-reduced-motion (desliga o céu animado e transições).
    ...(process.env.PF_MOVIMENTO_REDUZIDO ? { contextOptions: { reducedMotion: 'reduce' as const } } : {}),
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
