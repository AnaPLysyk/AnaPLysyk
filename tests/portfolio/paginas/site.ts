import type { Locator, Page } from '@playwright/test'

// Páginas profissionais do site (visão geral, sobre, experiência...). Só encapsula a interface.
export class PaginaDoSite {
  readonly titulo: Locator
  readonly botaoMenu: Locator
  readonly menu: Locator

  constructor(private readonly page: Page) {
    this.titulo = page.getByRole('heading', { level: 1 })
    this.botaoMenu = page.getByRole('button', { name: /menu/i })
    this.menu = page.getByRole('navigation', { name: 'Principal' })
  }

  async abrir(arquivo: string) {
    await this.page.goto(`/${arquivo}`)
    await this.page.locator('body[data-pronto="true"]').waitFor() // o conteúdo é montado a partir do JSON
  }

  linkDoMenu(nome: string): Locator {
    return this.menu.getByRole('link', { name: nome, exact: true })
  }
}
