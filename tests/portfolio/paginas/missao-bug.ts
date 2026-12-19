import type { Locator, Page } from '@playwright/test'

// Missão 01: o visitante lê o requisito e aponta qual evidência contradiz a regra.
export class MissaoBug {
  private readonly regiao: Locator
  // O marcador de concluído é o atributo data-feito (não há texto visível para consultar).
  readonly casosConcluidos: Locator

  constructor(private readonly page: Page) {
    this.regiao = page.getByRole('region', { name: 'Encontre o bug' })
    this.casosConcluidos = this.regiao.getByRole('tab').and(page.locator('[data-feito]'))
  }

  async abrirCaso(numero: number) {
    await this.regiao.getByRole('tab', { name: new RegExp(`Caso 0${numero}`) }).click()
  }

  // posicao começa em 1, na ordem em que as evidências aparecem na tela
  async marcarComoDefeito(numeroDoCaso: number, posicao: number) {
    await this.abrirCaso(numeroDoCaso)
    const painel = this.regiao.getByRole('tabpanel', { name: new RegExp(`Caso 0${numeroDoCaso}`) })
    await painel.getByRole('button', { name: /Marcar como defeito/ }).nth(posicao - 1).click()
  }

  laudo(numeroDoCaso: number): Locator {
    return this.regiao.getByRole('tabpanel', { name: new RegExp(`Caso 0${numeroDoCaso}`) })
  }

  // Os dois defeitos de verdade estão na segunda evidência de cada caso.
  async concluir() {
    await this.marcarComoDefeito(1, 2)
    await this.marcarComoDefeito(2, 2)
  }
}
