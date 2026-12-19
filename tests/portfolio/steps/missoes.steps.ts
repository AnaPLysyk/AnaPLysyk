import { expect } from '@playwright/test'
import { Entao, Quando } from '../fixtures/contexto.js'

Quando('conclui a missão {int}', async ({ portfolio }, numero: number) => {
  await portfolio.concluirMissao(numero)
})

Quando('reinicia as missões confirmando a pergunta', async ({ page, portfolio }) => {
  page.once('dialog', (dialogo) => dialogo.accept())
  await portfolio.navegacao.botaoReiniciar.click()
})

Quando('marca a evidência {int} do caso {int} como defeito', async ({ portfolio }, posicao: number, caso: number) => {
  await portfolio.bug.marcarComoDefeito(caso, posicao)
})

Entao('o contador de missões mostra {string}', async ({ portfolio }, valor: string) => {
  await expect(portfolio.navegacao.contador(valor)).toBeVisible()
})

Entao('o aviso informa que a missão {int} foi concluída', async ({ portfolio }, numero: number) => {
  await expect(portfolio.navegacao.aviso).toContainText(`Missão 0${numero} concluída`)
})

Entao('as conquistas mostram {string}', async ({ portfolio }, valor: string) => {
  await expect(portfolio.navegacao.conquistas).toContainText(valor)
})

Entao('o laudo do caso {int} diz {string}', async ({ portfolio }, caso: number, texto: string) => {
  await expect(portfolio.bug.laudo(caso)).toContainText(texto)
})

Entao('os {int} casos da missão 1 aparecem como concluídos', async ({ portfolio }, quantidade: number) => {
  await expect(portfolio.bug.casosConcluidos).toHaveCount(quantidade)
})
