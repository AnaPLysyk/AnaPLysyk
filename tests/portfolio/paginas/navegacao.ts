import type { Locator, Page } from '@playwright/test'

// Cabeçalho com a trilha das quatro missões, o aviso de missão concluída e a área de conquistas.
export class Navegacao {
  private readonly trilha: Locator
  readonly aviso: Locator
  readonly conquistas: Locator
  readonly botaoReiniciar: Locator

  constructor(private readonly page: Page) {
    this.trilha = page.getByRole('navigation', { name: 'Missões e progresso' })
    this.aviso = page.getByRole('status').filter({ hasText: 'concluída' })
    this.conquistas = page.getByRole('heading', { name: /Conquistas/ })
    this.botaoReiniciar = page.getByRole('button', { name: 'Reiniciar missões' })
  }

  linkDaMissao(numero: number): Locator {
    return this.trilha.getByRole('link', { name: new RegExp(`^0${numero} `) })
  }

  contador(valor: string): Locator {
    return this.trilha.getByText(valor, { exact: true })
  }

  regiao(nome: string): Locator {
    return this.page.getByRole('region', { name: nome })
  }
}
