import AxeBuilder from '@axe-core/playwright'
import { expect } from '@playwright/test'
import { Entao, Quando } from '../fixtures/contexto.js'
import { PaginaDoSite } from '../paginas/site.js'

Quando('a pessoa abre a página {string} do site', async ({ page }, arquivo: string) => {
  await new PaginaDoSite(page).abrir(arquivo)
})

Quando('abre o menu pelo botão', async ({ page }) => {
  await new PaginaDoSite(page).botaoMenu.click()
})

Quando('pressiona Esc no menu', async ({ page }) => {
  await page.keyboard.press('Escape')
})

Quando('escolhe {string} no menu', async ({ page }, nome: string) => {
  await new PaginaDoSite(page).linkDoMenu(nome).click()
})

Entao('o título da página é {string}', async ({ page }, titulo: string) => {
  await expect(new PaginaDoSite(page).titulo).toHaveText(titulo)
})

Entao('a página mostra {string}', async ({ page }, texto: string) => {
  await expect(page.locator('main')).toContainText(texto)
})

Entao('o menu está {word}', async ({ page }, estado: string) => {
  const botao = new PaginaDoSite(page).botaoMenu
  await expect(botao).toHaveAttribute('aria-expanded', estado === 'aberto' ? 'true' : 'false')
})

Entao('o menu mostra os {int} itens de navegação', async ({ page }, total: number) => {
  await expect(new PaginaDoSite(page).menu.getByRole('link')).toHaveCount(total)
})

Entao('o site não tem rolagem horizontal', async ({ page }) => {
  const m = await page.evaluate(() => ({ conteudo: document.documentElement.scrollWidth, janela: window.innerWidth }))
  expect(m.conteudo).toBeLessThanOrEqual(m.janela)
})

Entao('o axe não encontra violações no site', async ({ page }) => {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' ; ')}`)).toEqual([])
})
