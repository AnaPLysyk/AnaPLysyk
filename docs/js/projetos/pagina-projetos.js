import { el } from "../utils/elemento.js";
import { cartaoDeProjeto } from "../componentes/cartao-de-projeto.js";

export function montarProjetos(perfil, raiz) {
  raiz.append(el("section", { class: "bloco", "aria-labelledby": "t-proj" }, [
    el("h1", { id: "t-proj", texto: "Projetos" }),
    el("p", { class: "lead", texto: "O código do Prumo QA e do Prumo G3 é privado. Cada um tem apresentação técnica pública. A API Node.js é o único código aberto." }),
    el("div", { class: "grade" }, perfil.projetos.map((p) => cartaoDeProjeto(p, 2))),
  ]));
}
