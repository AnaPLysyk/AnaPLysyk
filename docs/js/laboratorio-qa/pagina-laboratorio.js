import { el, link } from "../utils/elemento.js";

// Descreve as suítes reais. Os números de testes ficam fora daqui: vêm do relatório de cada execução.
export function montarLaboratorio(perfil, raiz) {
  const suites = [
    ["API Node.js + Playwright", "Features em Gherkin, steps, API clients, fixtures e utils. Executa sem navegador, com APIRequestContext.", "https://github.com/AnaPLysyk/qa-api-node-playwright"],
    ["Este portfólio", "Features, steps, Page Objects, fixtures e utils. Playwright com BDD, acessibilidade (axe) e responsividade.", "https://github.com/AnaPLysyk/AnaPLysyk"],
  ];
  raiz.append(el("section", { class: "bloco", "aria-labelledby": "t-lab" }, [
    el("h1", { id: "t-lab", texto: "Laboratório QA" }),
    el("p", { class: "lead", texto: "Onde a engenharia de testes fica visível: código aberto, relatórios reais e decisões documentadas." }),
    el("div", { class: "grade" }, suites.map(([t, d, u]) => el("article", { class: "cartao" }, [el("h2", { class: "titulo-cartao", texto: t }), el("p", { texto: d }), link("Ver repositório", u)]))),
    el("p", {}, [link("Documentação da API — Swagger", "swagger.html"), " · ", link("Experimentar as missões", "missoes.html"), " · ", link("Ver o CI da API", "https://github.com/AnaPLysyk/qa-api-node-playwright/actions/workflows/testes.yml")]),
  ]));
}
