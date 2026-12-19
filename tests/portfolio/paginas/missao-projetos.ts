import type { Locator, Page } from '@playwright/test'

// Missão 02: vitrine com os projetos, as telas e os aspectos de cada um.
export class MissaoProjetos {
  private readonly regiao: Locator

  constructor(page: Page) {
    this.regiao = page.getByRole('region', { name: 'Conheça meus projetos' })
  }

  async abrirProjeto(nome: string) {
    await this.regiao.getByRole('tab', { name: new RegExp(`^${nome}`) }).click()
  }

  async abrirAspecto(nome: string) {
    await this.regiao.getByRole('tab', { name: nome, exact: true }).click()
  }

  painelDoProjeto(nome: string): Locator {
    return this.regiao.getByRole('tabpanel', { name: new RegExp(`^${nome}`) })
  }

  textoDoAspecto(nome: string): Locator {
    return this.regiao.getByRole('tabpanel', { name: nome, exact: true })
  }

  async concluir() {
    await this.abrirProjeto('Prumo QA')
    await this.abrirProjeto('Prumo G3')
  }
}
