import { el, lista } from "../utils/elemento.js";

export function montarCompetencias(perfil, raiz) {
  raiz.append(el("section", { class: "bloco", "aria-labelledby": "t-comp" }, [
    el("h1", { id: "t-comp", texto: "Competências" }),
    el("div", { class: "grade" }, perfil.competencias.map((g) =>
      el("article", { class: "cartao" }, [el("h2", { class: "titulo-cartao", texto: g.grupo }), el("p", { texto: g.descricao }), lista(g.itens, "etiquetas")]))),
  ]));
}
