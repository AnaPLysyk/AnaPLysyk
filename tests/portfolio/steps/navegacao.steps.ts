import { expect } from '@playwright/test'
import { Entao, Quando } from '../fixtures/contexto.js'

Quando('a pessoa abre o portfólio', async ({ portfolio }) => {
  await portfolio.abrir()
})

Quando('escolhe o caminho {string}', async ({ portfolio }, caminho: string) => {
  await portfolio.abertura.caminho(caminho).click()
})

Quando('vai para a missão {int} pelo cabeçalho', async ({ portfolio }, numero: number) => {
  await portfolio.navegacao.linkDaMissao(numero).click()
})

Quando('recarrega a página', async ({ page }) => {
  await page.reload()
})

Entao('o título principal é {string}', async ({ portfolio }, titulo: string) => {
  await expect(portfolio.abertura.titulo).toHaveText(titulo)
})

Entao('não há erros inesperados no console', async ({ portfolio, errosDeConsole }) => {
  await portfolio.api.aguardarResultado() // o último pedido de rede da página (resumo do CI) já terminou
  expect(errosDeConsole, 'erros de console durante o carregamento').toEqual([])
})

Entao('a seção {string} aparece na tela', async ({ portfolio }, nome: string) => {
  await expect(portfolio.navegacao.regiao(nome)).toBeInViewport()
})
