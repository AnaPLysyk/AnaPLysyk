import type { Locator, Page } from '@playwright/test'

// Primeira tela: título, os dois caminhos de visita e o link de pular para o perfil.
export class Abertura {
  readonly titulo: Locator
  readonly linkParaPular: Locator
  private readonly caminhos: Locator

  constructor(page: Page) {
    this.titulo = page.getByRole('heading', { level: 1 })
    this.caminhos = page.getByRole('navigation', { name: 'Escolha como quer conhecer meu trabalho' })
    this.linkParaPular = page.getByRole('link', { name: 'Pular para o perfil técnico' })
  }

  caminho(nome: string): Locator {
    return this.caminhos.getByRole('link', { name: new RegExp(nome) })
  }
}
