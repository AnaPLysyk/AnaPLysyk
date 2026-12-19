import AxeBuilder from '@axe-core/playwright'
import { expect } from '@playwright/test'
import { Dado, Entao, Quando } from '../fixtures/contexto.js'

Dado('que a tela é {word} com {int} por {int} pixels', async ({ page }, _nome: string, largura: number, altura: number) => {
  await page.setViewportSize({ width: largura, height: altura })
})

// ---------- Teclado ----------

Quando('(a pessoa )pressiona {word}', async ({ page }, tecla: string) => {
  await page.keyboard.press(tecla)
})

Quando('(a pessoa )pressiona a seta para a direita {int} vezes', async ({ page }, vezes: number) => {
  for (let i = 0; i < vezes; i++) await page.keyboard.press('ArrowRight')
})

Quando('(a pessoa )pressiona Tab até focar {string}', async ({ page, portfolio }, nome: string) => {
  const alvo = portfolio.abertura.caminho(nome)
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press('Tab')
    if (await alvo.evaluate((elemento) => elemento === document.activeElement)) return
  }
  await expect(alvo, 'o elemento deveria receber foco em até 20 Tabs').toBeFocused()
})

Quando('foca a etapa {string}', async ({ portfolio }, etapa: string) => {
  await portfolio.api.etapa(etapa).focus()
})

Entao('o elemento focado tem indicador de foco visível', async ({ page }) => {
  const contorno = await page.locator(':focus').evaluate((elemento) => {
    const estilo = getComputedStyle(elemento)
    return { estilo: estilo.outlineStyle, largura: Number.parseFloat(estilo.outlineWidth) }
  })
  expect(contorno.estilo).not.toBe('none')
  expect(contorno.largura).toBeGreaterThan(0)
})

Entao('o elemento focado é o link {string}', async ({ page }, nome: string) => {
  await expect(page.getByRole('link', { name: nome })).toBeFocused()
})

Entao('a etapa {string} está selecionada', async ({ portfolio }, etapa: string) => {
  await expect(portfolio.api.etapa(etapa)).toHaveAttribute('aria-selected', 'true')
})

// ---------- Acessibilidade e layout ----------

Entao('o axe não encontra violações das regras WCAG A, AA e boas práticas', async ({ page, portfolio }, ) => {
  await portfolio.api.aguardarResultado() // página estável antes de analisar
  // Os blocos entram com animação de opacidade; no meio dela o axe mede contraste errado.
  // Com movimento reduzido (preferência real de quem usa o site) o conteúdo já aparece opaco.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const resultado = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze()
  const resumo = resultado.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(' ; ')}`)
  expect(resumo, 'violações encontradas pelo axe').toEqual([])
})

Entao('a página não tem rolagem horizontal', async ({ page, portfolio }) => {
  await portfolio.api.aguardarResultado()
  const medidas = await page.evaluate(() => ({ conteudo: document.documentElement.scrollWidth, janela: window.innerWidth }))
  expect(medidas.conteudo).toBeLessThanOrEqual(medidas.janela)
})
