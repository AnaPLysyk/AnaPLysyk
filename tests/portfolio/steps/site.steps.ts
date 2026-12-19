import { readFileSync } from 'node:fs'
import type { DataTable } from 'playwright-bdd'
import AxeBuilder from '@axe-core/playwright'
import { expect } from '@playwright/test'
import { Dado, Entao, Quando } from '../fixtures/contexto.js'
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
  await expect(page.locator('#conteudo')).toContainText(texto)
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

// ---------- PDFs ----------

Dado('que o navegador não oferece compartilhamento de arquivos', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'canShare', { value: undefined }) })
})

Quando('aciona {string} do documento {string}', async ({ page, contexto }, acao: string, documento: string) => {
  const cartao = page.getByRole('article').filter({ has: page.getByRole('heading', { name: documento }) })
  const download = page.waitForEvent('download')
  await cartao.getByRole('button', { name: acao }).click()
  contexto.download = download
})

Entao('o download de {string} é iniciado', async ({ contexto }, nome: string) => {
  expect((await contexto.download!).suggestedFilename()).toBe(nome)
})

Entao('o aviso diz que o download foi iniciado', async ({ page }) => {
  await expect(page.getByRole('status').filter({ hasText: 'download foi iniciado' })).toBeVisible()
})

Entao('cada um dos {int} documentos PDF tem as ações Visualizar, Baixar e Compartilhar', async ({ page }, total: number) => {
  const cartoes = page.getByRole('article').filter({ has: page.getByRole('link', { name: /^Visualizar/ }) })
  await expect(cartoes).toHaveCount(total)
  await expect(page.getByRole('link', { name: /^Baixar/ })).toHaveCount(total)
  await expect(page.getByRole('button', { name: 'Compartilhar' })).toHaveCount(total)
})

Entao(String.raw`os {int} arquivos PDF respondem como application\/pdf`, async ({ page }, total: number) => {
  const hrefs = await page.getByRole('link', { name: /^Visualizar/ }).evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href))
  expect(hrefs).toHaveLength(total)
  for (const href of hrefs) {
    const r = await page.request.get(href)
    expect(r.status(), href).toBe(200)
    expect(r.headers()['content-type'], href).toContain('application/pdf')
    expect((await r.body()).subarray(0, 5).toString()).toBe('%PDF-')
  }
})

Entao('o link {string} aponta para um PDF existente', async ({ page }, nome: string) => {
  const href = await page.getByRole('link', { name: nome }).getAttribute('href')
  expect(href).toMatch(/\.pdf$/)
  expect((await page.request.get(new URL(href!, page.url()).href)).status()).toBe(200)
})

// ---------- Swagger ----------

const URL_DO_CONTRATO = 'https://raw.githubusercontent.com/AnaPLysyk/qa-api-node-playwright/main/docs/openapi.json'

Dado('que o contrato da API está publicado com o conteúdo de teste', async ({ page }) => {
  const corpo = readFileSync(new URL('../fixtures/openapi-api.json', import.meta.url), 'utf8')
  await page.route(URL_DO_CONTRATO, (rota) => rota.fulfill({ status: 200, contentType: 'application/json', body: corpo }))
})

Dado('que o contrato da API está indisponível', async ({ page }) => {
  await page.route(URL_DO_CONTRATO, (rota) => rota.abort('failed'))
})

Entao('o Swagger mostra as operações:', async ({ page }, tabela: DataTable) => {
  const blocos = page.locator('.opblock')
  await expect(blocos).toHaveCount(tabela.raw().length)
  for (const [metodo, caminho] of tabela.raw()) {
    // Texto do caminho inteiro, não só um pedaço: "/agendamentos" também aparece dentro de ".../cancelamento".
    const caminhoSeguro = caminho.replace(/[{}/]/g, String.raw`\$&`)
    const exato = new RegExp(String.raw`^\s*${caminhoSeguro}\s*$`)
    await expect(page.locator(`.opblock-${metodo.toLowerCase()}`).filter({ has: page.locator('.opblock-summary-path', { hasText: exato }) })).toHaveCount(1)
  }
})

Entao('o Swagger não oferece o botão {string}', async ({ page }, botao: string) => {
  await page.locator('.opblock-summary').first().click()
  await expect(page.getByRole('button', { name: botao })).toHaveCount(0)
})

Entao('o Swagger mostra pelo menos {int} operações', async ({ page }, minimo: number) => {
  await expect.poll(() => page.locator('.opblock').count()).toBeGreaterThanOrEqual(minimo)
})

Entao('aparece o alerta {string}', async ({ page }, texto: string) => {
  await expect(page.getByRole('alert').filter({ hasText: texto })).toBeVisible()
})

// ---------- Central de aprendizado ----------

const SECOES_DO_CAPITULO = ['Conceito', 'Objetivo', 'Quando utilizar', 'Exemplo real', 'Caminho dos arquivos', 'Código explicado', 'Como executar', 'Resultado esperado', 'Erros comuns', 'Exercício prático', 'Perguntas de entrevista']

Entao('a lista mostra {int} capítulos', async ({ page }, total: number) => {
  await expect(page.locator('.lista-capitulos > li')).toHaveCount(total)
})

Entao('o capítulo tem as seções obrigatórias na ordem', async ({ page }) => {
  const titulos = await page.locator('#conteudo h2').allTextContents()
  expect(titulos.slice(0, SECOES_DO_CAPITULO.length)).toEqual(SECOES_DO_CAPITULO)
  await expect(page.locator('figure.trecho pre').first()).not.toBeEmpty()
})

Quando('marca o capítulo como estudado', async ({ page }) => {
  await page.getByLabel(/Marcar como estudado/).check()
})

Entao('o capítulo continua marcado como estudado', async ({ page }) => {
  await expect(page.getByLabel(/Marcar como estudado/)).toBeChecked()
})

// ---------- Toque, orientação e áreas seguras ----------

Entao('o botão do menu e os links do menu têm pelo menos {int} pixels de altura', async ({ page }, minimo: number) => {
  const pagina = new PaginaDoSite(page)
  const alturas = [await pagina.botaoMenu.boundingBox(), ...(await Promise.all((await pagina.menu.getByRole('link').all()).map((l) => l.boundingBox())))]
  for (const caixa of alturas) {
    expect(caixa, 'controle visível').not.toBeNull()
    // Tolerância de meio pixel: o Firefox mede 2,75rem como 43,99999 (arredondamento de ponto flutuante).
    expect(caixa!.height).toBeGreaterThanOrEqual(minimo - 0.5)
  }
  expect((await pagina.botaoMenu.boundingBox())!.width).toBeGreaterThanOrEqual(minimo - 0.5)
})

Quando('gira o aparelho para a horizontal', async ({ page }) => {
  const { width, height } = page.viewportSize()!
  await page.setViewportSize({ width: height, height: width })
})

Entao('o viewport da página declara viewport-fit=cover', async ({ page }) => {
  await expect(page.locator('meta[name="viewport"]')).toHaveAttribute('content', /viewport-fit=cover/)
})

// ---------- Favicon ----------

Entao('a página declara os ícones ico, svg, apple-touch-icon e manifest', async ({ page }) => {
  await expect(page.locator('link[rel="icon"][href="favicon.ico"]')).toHaveCount(1)
  await expect(page.locator('link[rel="icon"][type="image/svg+xml"][href="favicon.svg"]')).toHaveCount(1)
  await expect(page.locator('link[rel="apple-touch-icon"][href="apple-touch-icon.png"]')).toHaveCount(1)
  await expect(page.locator('link[rel="manifest"][href="site.webmanifest"]')).toHaveCount(1)
})

Entao('os ícones carregam como imagem nos tamanhos esperados', async ({ page }) => {
  const tamanhos = await page.evaluate(async (arquivos) => Promise.all(arquivos.map((a) => new Promise<[string, number]>((ok, erro) => {
    const img = new Image()
    img.onload = () => ok([a, img.naturalWidth])
    img.onerror = () => erro(new Error(`não carregou: ${a}`))
    img.src = a
  }))), ['favicon.png', 'favicon.svg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'])
  expect(Object.fromEntries(tamanhos)).toMatchObject({ 'favicon.png': 48, 'apple-touch-icon.png': 180, 'icon-192.png': 192, 'icon-512.png': 512, 'icon-maskable-512.png': 512 })
  expect(Object.fromEntries(tamanhos)['favicon.svg']).toBeGreaterThan(0)
})

Entao('o favicon SVG só anima quando o movimento não está reduzido', async ({ page }) => {
  const svg = await (await page.request.get('/favicon.svg')).text()
  expect(svg).toMatch(/@media \(prefers-reduced-motion:no-preference\)\{\.robo\{animation:/)
  expect(svg.replace(/@media \(prefers-reduced-motion:no-preference\)\{[^}]*\}\}/, '')).not.toMatch(/animation:/)
})

Entao('o manifest lista ícones existentes', async ({ page }) => {
  const resposta = await page.request.get('/site.webmanifest')
  expect(resposta.headers()['content-type']).toContain('manifest+json')
  const manifest = await resposta.json()
  expect(manifest.icons.length).toBeGreaterThanOrEqual(3)
  for (const icone of manifest.icons) expect((await page.request.get(`/${icone.src}`)).status(), icone.src).toBe(200)
})
