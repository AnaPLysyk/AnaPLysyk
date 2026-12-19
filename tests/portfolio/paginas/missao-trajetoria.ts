import type { Locator, Page } from '@playwright/test'

// Missão 04: o visitante abre competências; com três vistas a missão termina.
export class MissaoTrajetoria {
  private readonly regiao: Locator

  constructor(page: Page) {
    this.regiao = page.getByRole('region', { name: 'Minha trajetória' })
  }

  async abrirCompetencia(nome: string) {
    await this.regiao.getByRole('button', { name: nome, exact: true }).click()
  }

  async concluir() {
    for (const nome of ['Automação E2E e de interface', 'Testes de API e contratos', 'Dados']) await this.abrirCompetencia(nome)
  }

  get status(): Locator {
    return this.regiao.getByText(/Missão concluída|Explore mais/)
  }
}
