import type { Locator, Page } from '@playwright/test'

const ETAPAS = ['Requisito', 'Análise de risco', 'Cenários', 'Automação', 'Execução', 'Evidências', 'Defeitos', 'Validação']

// Missão 03: oito etapas do método de trabalho, uma de cada vez.
export class MissaoMetodo {
  private readonly regiao: Locator

  constructor(page: Page) {
    this.regiao = page.getByRole('region', { name: 'Como eu trabalho' })
  }

  async abrirEtapa(nome: string) {
    await this.regiao.getByRole('listitem').getByRole('button', { name: nome, exact: true }).click()
  }

  async concluir() {
    for (const etapa of ETAPAS) await this.abrirEtapa(etapa)
  }

  get status(): Locator {
    return this.regiao.getByText(/Etapas vistas|Caminho completo/)
  }
}
