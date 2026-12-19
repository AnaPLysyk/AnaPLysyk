import { expect, type Locator, type Page } from '@playwright/test'

// Seção da API: painel da última execução do CI, fluxo "do requisito à evidência" e simulação no navegador.
export class SecaoApi {
  private readonly regiao: Locator
  readonly painelDoCi: Locator
  readonly estadoDoCi: Locator
  readonly avisoDeResultadoAntigo: Locator
  readonly cenariosDoCi: Locator
  readonly codigoDaEtapa: Locator
  readonly saidaDaSimulacao: Locator

  constructor(page: Page) {
    this.regiao = page.getByRole('region', { name: /explore minha API/ })
    this.painelDoCi = this.regiao.getByRole('group', { name: 'Última execução no GitHub Actions' })
    this.estadoDoCi = this.painelDoCi.getByRole('status').filter({ hasNotText: 'Resultado antigo' })
    this.avisoDeResultadoAntigo = this.painelDoCi.getByRole('status').filter({ hasText: /Resultado antigo|^$/ }).first()
    this.cenariosDoCi = this.painelDoCi.getByRole('list', { name: 'Cenários da última execução' })
    this.codigoDaEtapa = this.regiao.getByLabel('Trecho de código ou resposta da etapa')
    this.saidaDaSimulacao = this.regiao.getByLabel('Passos da simulação')
  }

  // O painel começa em "Carregando"; termina quando mostra o resultado ou diz que não carregou.
  async aguardarResultado() {
    await expect(this.painelDoCi).not.toContainText('Carregando o resultado', { useInnerText: true })
  }

  linkDoCommit(): Locator {
    return this.painelDoCi.getByRole('link', { name: /^[0-9a-f]{7}$/ })
  }

  linkDaExecucao(): Locator {
    return this.painelDoCi.getByRole('link', { name: /Ver esta execução no GitHub/ })
  }

  etapa(nome: string): Locator {
    return this.regiao.getByRole('tablist', { name: 'Etapas do teste CT-002' }).getByRole('tab', { name: new RegExp(nome) })
  }

  async abrirEtapa(nome: string) {
    await this.etapa(nome).click()
  }

  async simular(cenario: string) {
    await this.regiao.getByRole('group', { name: 'Escolha um cenário para simular' }).getByRole('button', { name: new RegExp(cenario) }).click()
  }

  aviso(texto: string | RegExp): Locator {
    return this.regiao.getByText(texto)
  }
}
