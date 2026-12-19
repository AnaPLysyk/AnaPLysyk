import { el, link } from "../utils/elemento.js";
import { cartaoDeDocumento } from "../pdf/acoes-de-documento.js";

export function montarDocumentacao(perfil, raiz) {
  const docs = [
    ["Central de aprendizado QA", "29 capítulos de estudo com exemplos reais de código, exercícios e perguntas de entrevista.", "aprendizado.html"],
    ["Documentação da API — Swagger", "Swagger UI do contrato OpenAPI: endpoints, parâmetros, schemas, exemplos, respostas e erros. Como testar de verdade, localmente.", "swagger.html"],
    ["Design System", "Tokens, componentes, variantes, estados e regras de acessibilidade.", "design-system.html"],
    ["Contrato OpenAPI da API", "Contrato que a API publica e que o CI confere contra a implementação.", "https://github.com/AnaPLysyk/qa-api-node-playwright/blob/main/docs/openapi.json"],
    ["Estratégia de qualidade da API", "Técnicas de teste, riscos e rastreabilidade.", "https://github.com/AnaPLysyk/qa-api-node-playwright/blob/main/docs/estrategia-de-qualidade.md"],
    ["Guia de estudo da API", "Do servidor Node ao Playwright, em capítulos.", "https://github.com/AnaPLysyk/qa-api-node-playwright/blob/main/APRENDENDO-API-E-TESTES.md"],
    ["Guia de estudo do frontend e dos testes", "Organização do frontend, POM e CI.", "https://github.com/AnaPLysyk/AnaPLysyk/blob/main/ESTUDO-FRONTEND-E-TESTES.md"],
  ];
  raiz.append(el("section", { class: "bloco", "aria-labelledby": "t-doc" }, [
    el("h1", { id: "t-doc", texto: "Documentação" }),
    el("div", { class: "grade" }, docs.map(([t, d, u]) => el("article", { class: "cartao" }, [el("h2", { class: "titulo-cartao", texto: t }), el("p", { texto: d }), link("Abrir", u)]))),
  ]),
  el("section", { class: "bloco", "aria-labelledby": "t-pdf" }, [
    el("h2", { id: "t-pdf", texto: "Documentos em PDF" }),
    el("div", { class: "grade" }, perfil.documentos.map(cartaoDeDocumento)),
  ]));
}
