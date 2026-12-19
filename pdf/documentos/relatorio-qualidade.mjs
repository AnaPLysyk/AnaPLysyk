import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { marcadores, negrito, paragrafo, secao, subtitulo, titulo } from '../base/estilo.mjs'

// Conta os cenários @PF-NNN de cada .feature do repositório. É contagem do código, não resultado de execução.
export function contarCenarios(pastaFeatures) {
  return readdirSync(pastaFeatures).filter((n) => n.endsWith('.feature')).sort().map((nome) => {
    const ids = new Set(readFileSync(join(pastaFeatures, nome), 'utf8').match(/@PF-\d+/g) ?? [])
    return { arquivo: nome, cenarios: ids.size }
  })
}

export function montarRelatorioQualidade(doc, p, pastaFeatures) {
  const features = contarCenarios(pastaFeatures)
  titulo(doc, 'Relatório de qualidade e testes')
  subtitulo(doc, `Portfólio de ${p.nome} · atualizado em ${p.atualizadoEm}`)
  secao(doc, 'Estratégia')
  marcadores(doc, [
    'Playwright + Gherkin (BDD) + Page Object Model, com cenários independentes e dados controlados.',
    'Sem retry e sem espera fixa: teste instável é defeito a corrigir.',
    'Acessibilidade automática com axe (WCAG 2.2 AA); não substitui avaliação manual.',
    'Responsividade validada por emulação de viewport, não por aparelho físico.',
  ])
  secao(doc, 'Cenários por arquivo de feature')
  paragrafo(doc, 'Contagem de identificadores @PF-NNN no repositório na data de geração. Não é o resultado de uma execução: os resultados reais estão no relatório do GitHub Actions.')
  marcadores(doc, features.map((f) => `${f.arquivo}: ${f.cenarios} identificadores`))
  negrito(doc, `Total: ${features.reduce((s, f) => s + f.cenarios, 0)} identificadores (um identificador pode gerar vários testes por tabela de exemplos).`)
  secao(doc, 'Limitações conhecidas')
  marcadores(doc, ['Navegadores além do Chromium e aparelhos físicos ainda não foram validados.', 'Conformidade integral com normas (ISO, WCAG) não é declarada.'])
}
