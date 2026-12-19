import { el, link } from "../utils/elemento.js";

function itens(titulo, registros, montar, vazio) {
  const secao = el("section", { class: "bloco", "aria-label": titulo }, [el("h2", { texto: titulo })]);
  if (!registros.length) secao.append(el("p", { texto: vazio }));
  for (const r of registros) secao.append(montar(r));
  return secao;
}

export function montarFormacao(perfil, raiz) {
  const vazio = ["Detalhes no ", link("LinkedIn", perfil.contato.linkedin), "."];
  raiz.append(
    el("section", { class: "bloco" }, [el("h1", { texto: "Formação" })]),
    itens("Formação acadêmica", perfil.formacao, (f) => el("article", { class: "cartao" }, [el("h3", { texto: f.curso }), el("p", { texto: `${f.instituicao} · ${f.periodo} · ${f.situacao}` })]), "Em atualização."),
    itens("Cursos e certificações", perfil.cursos, (c) => el("article", { class: "cartao" }, [el("h3", { texto: c.nome }), el("p", { texto: `${c.instituicao} · ${c.ano}` })]), "Em atualização."),
  );
  if (!perfil.formacao.length && !perfil.cursos.length) raiz.append(el("p", {}, vazio));
}
