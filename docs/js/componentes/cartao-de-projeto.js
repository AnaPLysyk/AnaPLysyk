import { el, link, lista } from "../utils/elemento.js";

// Cartão de projeto reutilizado na visão geral e na página de projetos.
// "nivel" é o nível do título: 3 quando o cartão está sob um h2 (visão geral), 2 na página de projetos.
export function cartaoDeProjeto(p, nivel = 3) {
  const emDesenvolvimento = p.situacao === "Em desenvolvimento";
  return el("article", { class: "cartao" }, [
    el("p", { class: `selo${emDesenvolvimento ? " selo-dev" : ""}`, texto: p.situacao }),
    el(`h${nivel}`, { texto: p.nome }),
    el("p", { texto: p.resumo }),
    p.tecnologias.length ? lista(p.tecnologias, "etiquetas") : null,
    p.links.length ? el("p", { class: "cartao-links" }, p.links.map((l) => link(l.texto, l.url))) : null,
  ]);
}
