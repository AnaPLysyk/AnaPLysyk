import { el, link, lista } from "../utils/elemento.js";

export function montarExperiencia(perfil, raiz) {
  const secao = el("section", { class: "bloco", "aria-labelledby": "t-exp" }, [el("h1", { id: "t-exp", texto: "Experiência profissional" })]);
  if (!perfil.experiencia.length) {
    secao.append(el("p", { class: "lead" }, ["O histórico completo de empresas, cargos e períodos está no ", link("LinkedIn", perfil.contato.linkedin), "."]));
  }
  for (const e of perfil.experiencia) {
    secao.append(el("article", { class: "cartao linha-do-tempo" }, [
      el("h2", { texto: `${e.cargo} · ${e.empresa}` }),
      el("p", { class: "periodo", texto: e.periodo }),
      lista(e.responsabilidades, "pontos"),
    ]));
  }
  raiz.append(secao);
}
