import { el } from "../utils/elemento.js";

export function montarSobre(perfil, raiz) {
  raiz.append(
    el("section", { class: "bloco", "aria-labelledby": "t-sobre" }, [
      el("h1", { id: "t-sobre", texto: "Sobre mim" }),
      el("p", { class: "lead", texto: perfil.resumo }),
      el("p", { class: "lead" }, [el("strong", { texto: "Objetivo: " }), perfil.objetivo + "."]),
    ]),
    el("section", { class: "bloco", "aria-labelledby": "t-abord" }, [
      el("h2", { id: "t-abord", texto: "Abordagem" }),
      el("div", { class: "grade" }, perfil.abordagem.map((a) =>
        el("article", { class: "cartao" }, [el("h3", { texto: a.titulo }), el("p", { texto: a.texto })]))),
    ]),
  );
}
