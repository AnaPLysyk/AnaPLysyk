import type { Page } from '@playwright/test'
import { Abertura } from './abertura.js'
import { MissaoBug } from './missao-bug.js'
import { MissaoMetodo } from './missao-metodo.js'
import { MissaoProjetos } from './missao-projetos.js'
import { MissaoTrajetoria } from './missao-trajetoria.js'
import { Navegacao } from './navegacao.js'
import { SecaoApi } from './secao-api.js'

// Ponto de entrada dos testes: reúne as partes da página. Cada parte conhece só os seus elementos.
export class PortfolioPage {
  readonly abertura: Abertura
  readonly navegacao: Navegacao
  readonly bug: MissaoBug
  readonly projetos: MissaoProjetos
  readonly metodo: MissaoMetodo
  readonly trajetoria: MissaoTrajetoria
  readonly api: SecaoApi

  constructor(readonly page: Page) {
    this.abertura = new Abertura(page)
    this.navegacao = new Navegacao(page)
    this.bug = new MissaoBug(page)
    this.projetos = new MissaoProjetos(page)
    this.metodo = new MissaoMetodo(page)
    this.trajetoria = new MissaoTrajetoria(page)
    this.api = new SecaoApi(page)
  }

  async abrir() {
    await this.page.goto('/missoes.html')
  }

  async concluirMissao(numero: number) {
    const missoes = [this.bug, this.projetos, this.metodo, this.trajetoria]
    await missoes[numero - 1].concluir()
  }
}
