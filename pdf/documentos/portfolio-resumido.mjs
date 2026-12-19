import { marcadores, negrito, paragrafo, secao, subtitulo, titulo } from '../base/estilo.mjs'

export function montarPortfolioResumido(doc, p) {
  titulo(doc, `${p.nome} - Portfólio resumido`)
  subtitulo(doc, `${p.titulo} · ${p.especialidade}`)
  paragrafo(doc, p.resumo)
  secao(doc, 'Como atuo em qualidade')
  for (const a of p.abordagem) { negrito(doc, a.titulo); paragrafo(doc, a.texto) }
  secao(doc, 'Projetos em destaque')
  for (const pr of p.projetos.filter((x) => x.destaque)) {
    negrito(doc, `${pr.nome} (${pr.situacao})`); paragrafo(doc, pr.resumo)
    if (pr.links.length) marcadores(doc, pr.links.map((l) => `${l.texto}: ${l.url}`))
  }
  secao(doc, 'Contato')
  paragrafo(doc, `${p.contato.email} · ${p.contato.linkedin} · ${p.contato.github}`)
}
