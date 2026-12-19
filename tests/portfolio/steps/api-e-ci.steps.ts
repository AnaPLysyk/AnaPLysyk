import { expect } from '@playwright/test'
import { Dado, Entao, Quando } from '../fixtures/contexto.js'
import { criarResumoCi, REPOSITORIO_DA_API } from '../utils/resumo-ci.js'

// ---------- Dado: o que o CI "publicou" (só nos cenários com mock) ----------

Dado('que o resumo do CI informa uma execução que passou', async ({ contexto }) => {
  contexto.fonteDoResumo = { tipo: 'conteudo', corpo: criarResumoCi() }
})

Dado('que o resumo do CI informa uma execução com {int} teste reprovado', async ({ contexto }, reprovados: number) => {
  contexto.fonteDoResumo = { tipo: 'conteudo', corpo: criarResumoCi({ reprovados }) }
})

Dado('que o resumo do CI informa uma execução de {int} dias atrás', async ({ contexto }, dias: number) => {
  contexto.fonteDoResumo = { tipo: 'conteudo', corpo: criarResumoCi({ diasAtras: dias }) }
})

Dado('que o resumo do CI está indisponível', async ({ contexto }) => {
  contexto.fonteDoResumo = { tipo: 'indisponivel' }
})

Dado('que o resumo do CI aponta a execução para {string}', async ({ contexto }, endereco: string) => {
  contexto.fonteDoResumo = { tipo: 'conteudo', corpo: { ...criarResumoCi(), execucao: endereco } }
})

// ---------- Quando ----------

Quando('(a pessoa )abre a etapa {string}', async ({ portfolio }, etapa: string) => {
  await portfolio.api.abrirEtapa(etapa)
})

Quando('executa a simulação {string}', async ({ portfolio }, cenario: string) => {
  await portfolio.api.aguardarResultado()
  await portfolio.api.simular(cenario)
})

// ---------- Então: painel da última execução ----------

Entao('o painel da última execução mostra o resultado {string}', async ({ portfolio }, resultado: string) => {
  await expect(portfolio.api.painelDoCi).toContainText(resultado)
})

Entao('o painel mostra {string}', async ({ portfolio }, texto: string) => {
  await expect(portfolio.api.painelDoCi).toContainText(texto)
})

Entao('o painel mostra o commit completo como link do repositório da API', async ({ portfolio }) => {
  await expect(portfolio.api.linkDoCommit()).toHaveAttribute('href', new RegExp(`^${REPOSITORIO_DA_API}/commit/[0-9a-f]{40}$`))
})

Entao('o painel mostra a data da execução no horário de Brasília', async ({ portfolio }) => {
  await expect(portfolio.api.painelDoCi).toContainText(/\d{2}\/\d{2}\/\d{4}.*\(Brasília\)/)
})

Entao('o painel lista {int} cenários aprovados', async ({ portfolio }, quantidade: number) => {
  await expect(portfolio.api.cenariosDoCi.getByRole('listitem').filter({ hasText: '✓' })).toHaveCount(quantidade)
})

Entao('o painel lista {int} cenário reprovado', async ({ portfolio }, quantidade: number) => {
  await expect(portfolio.api.cenariosDoCi.getByRole('listitem').filter({ hasText: '✗' })).toHaveCount(quantidade)
})

Entao('o painel informa que não foi possível carregar a última execução', async ({ portfolio }) => {
  await expect(portfolio.api.estadoDoCi).toContainText('Não foi possível carregar')
})

Entao('o painel não mostra nenhum resultado', async ({ portfolio }) => {
  await expect(portfolio.api.painelDoCi.getByText(/✓ Passou|✗ Falhou/)).toHaveCount(0)
  await expect(portfolio.api.linkDoCommit()).toHaveCount(0)
})

Entao('o painel mostra um resultado real do CI, aprovado ou reprovado', async ({ portfolio }) => {
  await expect(portfolio.api.painelDoCi).toContainText(/✓ Passou|✗ Falhou/)
})

// ---------- Então: fluxo do requisito à evidência ----------

Entao('a etapa {string} avisa que a execução não carregou', async ({ portfolio }, etapa: string) => {
  await portfolio.api.abrirEtapa(etapa)
  await expect(portfolio.api.aviso(/A última execução não carregou agora/)).toBeVisible()
  await expect(portfolio.api.codigoDaEtapa).toBeHidden()
})

Entao('o trecho da etapa mostra {string}', async ({ portfolio }, trecho: string) => {
  await expect(portfolio.api.codigoDaEtapa).toContainText(trecho)
})

// ---------- Então: simulação ----------

Entao('a simulação termina com {string}', async ({ portfolio }, texto: string) => {
  await expect(portfolio.api.saidaDaSimulacao).toContainText(texto, { timeout: 15_000 })
})

Entao('a saída da simulação afirma que não é o resultado do Playwright', async ({ portfolio }) => {
  await expect(portfolio.api.saidaDaSimulacao).toContainText('SIMULAÇÃO NO NAVEGADOR')
  await expect(portfolio.api.saidaDaSimulacao).toContainText('Não é o resultado do Playwright')
})

Entao('nenhuma chamada foi feita à API de agendamentos', async ({ contexto }) => {
  expect(contexto.requisicoes.filter((url) => url.includes('/api/v1/'))).toEqual([])
})

Entao('o painel avisa que o resultado é antigo e não atual', async ({ portfolio }) => {
  await expect(portfolio.api.avisoDeResultadoAntigo).toContainText('Resultado antigo')
  await expect(portfolio.api.avisoDeResultadoAntigo).toContainText('não um resultado atual')
})

Entao('o painel não mostra aviso de resultado antigo', async ({ portfolio }) => {
  await expect(portfolio.api.avisoDeResultadoAntigo).toBeHidden()
})
