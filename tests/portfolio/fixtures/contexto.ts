import { createBdd, test as base } from 'playwright-bdd'
import { PortfolioPage } from '../paginas/portfolio.js'
import { criarResumoCi, URL_DO_RESUMO } from '../utils/resumo-ci.js'

// O que o "resumo do CI" devolve neste cenário: um objeto (válido ou não) ou indisponibilidade.
export type FonteDoResumo = { tipo: 'conteudo'; corpo: unknown } | { tipo: 'indisponivel' }

// "Memória" de um cenário. Cada cenário recebe a sua, nova, então nada vaza de um para outro.
export type Contexto = {
  fonteDoResumo: FonteDoResumo
  requisicoes: string[]
  download?: Promise<import('@playwright/test').Download>
}

type Fixtures = {
  contexto: Contexto
  portfolio: PortfolioPage
  errosDeConsole: string[]
  resumoSimulado: void
  registroDeRequisicoes: void
}

export const test = base.extend<Fixtures>({
  contexto: async ({}, use) => {
    await use({ fonteDoResumo: { tipo: 'conteudo', corpo: criarResumoCi() }, requisicoes: [] })
  },

  portfolio: async ({ page }, use) => { await use(new PortfolioPage(page)) },

  // auto: precisa escutar desde a abertura da página, não só quando um passo pedir.
  errosDeConsole: [async ({ page }, use) => {
    const erros: string[] = []
    page.on('console', (mensagem) => { if (mensagem.type() === 'error') erros.push(mensagem.text()) })
    page.on('pageerror', (erro) => erros.push(erro.message))
    await use(erros)
  }, { auto: true }],

  registroDeRequisicoes: [async ({ page, contexto }, use) => {
    page.on('request', (requisicao) => contexto.requisicoes.push(requisicao.url()))
    await use()
  }, { auto: true }],

  // Teste com mock: o resumo do CI vem do contexto, nunca da rede. Os testes marcados com
  // @integracao-real NÃO passam por aqui: leem o arquivo de verdade publicado no GitHub.
  resumoSimulado: [async ({ page, contexto }, use, testInfo) => {
    if (!testInfo.tags.includes('@integracao-real')) {
      await page.route(URL_DO_RESUMO, async (rota) => {
        const fonte = contexto.fonteDoResumo
        if (fonte.tipo === 'indisponivel') { await rota.abort('failed'); return }
        await rota.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fonte.corpo) })
      })
    }
    await use()
  }, { auto: true }],
})

export const { Given: Dado, When: Quando, Then: Entao } = createBdd(test)
