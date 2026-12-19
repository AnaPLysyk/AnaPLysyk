import { marcadores, negrito, paragrafo, secao, subtitulo, titulo } from '../base/estilo.mjs'

export function montarRelatorioTecnico(doc, p) {
  titulo(doc, 'Relatório técnico dos projetos')
  subtitulo(doc, `${p.nome} · atualizado em ${p.atualizadoEm}`)
  paragrafo(doc, 'O código do Prumo QA e do Prumo G3 é privado; ambos estão em desenvolvimento. A API Node.js é o único código público e serve como projeto demonstrativo de engenharia e qualidade.')
  for (const pr of p.projetos) {
    secao(doc, pr.nome)
    negrito(doc, `Situação: ${pr.situacao}`)
    paragrafo(doc, pr.resumo)
    if (pr.tecnologias.length) paragrafo(doc, `Tecnologias: ${pr.tecnologias.join(', ')}.`)
    if (pr.links.length) marcadores(doc, pr.links.map((l) => `${l.texto}: ${l.url}`))
  }
}
