// Índice da central de aprendizado: capítulos agrupados por assunto.
import { el, link } from "../utils/elemento.js";
import { carregarIndice } from "../servicos/carregar-aprendizado.js";
import { foiEstudado } from "./progresso-de-estudo.js";

export async function montarAprendizado(perfil, raiz) {
  const indice = await carregarIndice();
  const estudados = indice.filter((c) => foiEstudado(c.slug)).length;
  const grupos = [...new Set(indice.map((c) => c.grupo))];
  raiz.append(el("section", { class: "bloco", "aria-labelledby": "t-ap" }, [
    el("h1", { id: "t-ap", texto: "Central de aprendizado QA" }),
    el("p", { class: "lead", texto: "29 capítulos com exemplos reais dos dois repositórios: cada um tem conceito, objetivo, quando usar, exemplo real, arquivos, código explicado, como executar, resultado esperado, erros comuns, exercício e perguntas de entrevista." }),
    el("p", { role: "status", class: "estado-acao", texto: `Estudados neste navegador: ${estudados} de ${indice.length}.` }),
  ]));
  for (const grupo of grupos) {
    raiz.append(el("section", { class: "bloco", "aria-label": grupo }, [
      el("h2", { texto: grupo }),
      el("ol", { class: "lista-capitulos" }, indice.filter((c) => c.grupo === grupo).map((c) =>
        el("li", { value: c.numero }, [
          link(`${c.numero}. ${c.titulo}`, `capitulo.html?c=${c.slug}`),
          foiEstudado(c.slug) ? el("span", { class: "selo", texto: "estudado" }) : null,
          el("p", { texto: c.resumo }),
        ]))),
    ]));
  }
}
