import { marcadores, negrito, paragrafo, secao, subtitulo, titulo } from '../base/estilo.mjs'

// Currículo: seções em ordem convencional (resumo, competências, experiência, formação, projetos).
// Seção sem dados é omitida; nada é inventado para preencher.
export function montarCurriculo(doc, p) {
  titulo(doc, p.nome)
  subtitulo(doc, `${p.titulo} · ${p.especialidade}`)
  paragrafo(doc, `E-mail: ${p.contato.email}   LinkedIn: ${p.contato.linkedin}   GitHub: ${p.contato.github}`)
  secao(doc, 'Resumo profissional')
  paragrafo(doc, p.resumo)
  paragrafo(doc, `Objetivo: ${p.objetivo}.`)
  secao(doc, 'Competências')
  for (const g of p.competencias) { negrito(doc, g.grupo); paragrafo(doc, `${g.itens.join(', ')}. ${g.descricao}`) }
  if (p.experiencia.length) {
    secao(doc, 'Experiência profissional')
    for (const e of p.experiencia) { negrito(doc, `${e.cargo} - ${e.empresa} (${e.periodo})`); marcadores(doc, e.responsabilidades) }
  }
  if (p.formacao.length) {
    secao(doc, 'Formação acadêmica')
    for (const f of p.formacao) paragrafo(doc, `${f.curso} - ${f.instituicao} (${f.periodo}, ${f.situacao})`)
  }
  if (p.cursos.length) {
    secao(doc, 'Cursos e certificações')
    for (const c of p.cursos) paragrafo(doc, `${c.nome} - ${c.instituicao} (${c.ano})`)
  }
  secao(doc, 'Projetos')
  for (const pr of p.projetos) { negrito(doc, `${pr.nome} (${pr.situacao})`); const tecnologias = pr.tecnologias.length ? ' Tecnologias: ' + pr.tecnologias.join(', ') + '.' : ''; paragrafo(doc, pr.resumo + tecnologias) }
}
