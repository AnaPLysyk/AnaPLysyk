// Página inicial: o essencial para quem tem 30 segundos.
import { el, link } from "../utils/elemento.js";
import { cartaoDeProjeto } from "../componentes/cartao-de-projeto.js";

export function montarVisaoGeral(perfil, raiz) {
  const c = perfil.contato;
  raiz.append(
    el("section", { class: "bloco bloco-heroi", "aria-labelledby": "t-nome" }, [
      el("p", { class: "rotulo", texto: `${perfil.titulo} · ${perfil.especialidade}` }),
      el("h1", { id: "t-nome", texto: perfil.nome }),
      el("p", { class: "lead", texto: perfil.resumo }),
      el("p", { class: "lead" }, [el("strong", { texto: "Procuro: " }), perfil.objetivo + "."]),
      el("p", { class: "acoes" }, [
        link("Ver projetos", "projetos.html", "botao"),
        link("Currículo (PDF)", perfil.documentos.find((d) => d.id === "curriculo").arquivo, "botao-fantasma"),
        link("Contato", "contato.html", "botao-fantasma"),
        link("LinkedIn", c.linkedin, "botao-fantasma"),
      ]),
    ]),
    el("section", { class: "bloco", "aria-labelledby": "t-abordagem" }, [
      el("h2", { id: "t-abordagem", texto: "Como atuo em qualidade" }),
      el("div", { class: "grade" }, perfil.abordagem.map((a) =>
        el("article", { class: "cartao" }, [el("h3", { texto: a.titulo }), el("p", { texto: a.texto })]))),
    ]),
    el("section", { class: "bloco", "aria-labelledby": "t-destaques" }, [
      el("h2", { id: "t-destaques", texto: "Projetos em destaque" }),
      el("div", { class: "grade" }, perfil.projetos.filter((p) => p.destaque).map((p) => cartaoDeProjeto(p, 3))),
      el("p", {}, [link("Todos os projetos", "projetos.html")]),
    ]),
    el("section", { class: "bloco", "aria-labelledby": "t-conhecer" }, [
      el("h2", { id: "t-conhecer", texto: "Explore" }),
      el("div", { class: "grade" }, [
        el("article", { class: "cartao" }, [el("h3", { texto: "Competências" }), el("p", { texto: "Ferramentas e técnicas, agrupadas por assunto." }), link("Ver competências", "competencias.html")]),
        el("article", { class: "cartao" }, [el("h3", { texto: "Laboratório QA" }), el("p", { texto: "Como as suítes são organizadas e o que elas provam." }), link("Abrir o laboratório", "laboratorio-qa.html")]),
        el("article", { class: "cartao" }, [el("h3", { texto: "Central de aprendizado" }), el("p", { texto: "29 capítulos de QA com exemplos reais de código." }), link("Estudar", "aprendizado.html")]),
        el("article", { class: "cartao" }, [el("h3", { texto: "Missões" }), el("p", { texto: "Quatro desafios curtos, como experiência complementar." }), link("Jogar as missões", "missoes.html")]),
      ]),
    ]),
  );
}
