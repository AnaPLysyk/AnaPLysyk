import { el, link } from "../utils/elemento.js";

export function montarContato(perfil, raiz) {
  const c = perfil.contato;
  raiz.append(el("section", { class: "bloco", "aria-labelledby": "t-cont" }, [
    el("h1", { id: "t-cont", texto: "Contato" }),
    el("p", { class: "lead", texto: `Procuro ${perfil.objetivo}.` }),
    el("ul", { class: "lista-contato" }, [
      el("li", {}, ["E-mail: ", link(c.email, `mailto:${c.email}`)]),
      el("li", {}, ["LinkedIn: ", link(c.linkedin.replace("https://www.", ""), c.linkedin)]),
      el("li", {}, ["GitHub: ", link(c.github.replace("https://", ""), c.github)]),
    ]),
  ]));
}
