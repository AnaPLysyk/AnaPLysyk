// Um capítulo da central de aprendizado, com as 11 seções na mesma ordem em todos eles.
import { el, link, lista } from "../utils/elemento.js";
import { carregarCapitulo } from "../servicos/carregar-aprendizado.js";
import { foiEstudado, marcarEstudado } from "./progresso-de-estudo.js";

const REPOSITORIOS = {
  portfolio: "https://github.com/AnaPLysyk/AnaPLysyk/blob/main/",
  api: "https://github.com/AnaPLysyk/qa-api-node-playwright/blob/main/",
};
const NOME_DO_REPOSITORIO = { portfolio: "portfólio", api: "API" };

// "qa-api:estudo/x.md" e "portfolio:estudo/y.md" apontam para os guias que já existiam.
function linkDoEstudo(ref) {
  const [prefixo, caminho] = ref.split(":");
  const repo = prefixo === "qa-api" ? "api" : "portfolio";
  return link(`${NOME_DO_REPOSITORIO[repo]}: ${caminho}`, REPOSITORIOS[repo] + caminho);
}

function secao(titulo, id, filhos) {
  return el("section", { class: "capitulo-secao", "aria-labelledby": id }, [el("h2", { id, texto: titulo }), ...filhos]);
}

export async function montarCapitulo(perfil, raiz) {
  const slug = new URLSearchParams(location.search).get("c");
  const dados = slug ? await carregarCapitulo(slug) : null;
  if (!dados) {
    raiz.append(el("p", { class: "aviso-erro", role: "alert" }, ["Capítulo não encontrado. ", link("Voltar à central de aprendizado", "aprendizado.html")]));
    return;
  }
  const { capitulo: c, indice } = dados;
  document.title = `${c.titulo} · Central de aprendizado · Ana Paula Lysyk`;

  const caixa = el("input", { type: "checkbox", id: "estudado" });
  caixa.checked = foiEstudado(c.slug);
  caixa.addEventListener("change", () => marcarEstudado(c.slug, caixa.checked));

  const anterior = indice.find((i) => i.numero === c.numero - 1);
  const proximo = indice.find((i) => i.numero === c.numero + 1);

  raiz.append(
    el("nav", { "aria-label": "Você está em" }, [link("Central de aprendizado", "aprendizado.html"), ` › ${c.grupo}`]),
    el("header", { class: "bloco" }, [
      el("p", { class: "rotulo", texto: `Capítulo ${c.numero} de ${indice.length}` }),
      el("h1", { texto: c.titulo }),
      el("p", { class: "lead", texto: c.resumo }),
      el("p", {}, [caixa, " ", el("label", { for: "estudado", texto: "Marcar como estudado (fica só neste navegador)" })]),
    ]),
    secao("Conceito", "s-conceito", [el("p", { texto: c.conceito })]),
    secao("Objetivo", "s-objetivo", [el("p", { texto: c.objetivo })]),
    secao("Quando utilizar", "s-quando", [el("p", { texto: c.quandoUsar })]),
    secao("Exemplo real", "s-exemplo", [el("p", { texto: c.exemploReal })]),
    secao("Caminho dos arquivos", "s-arquivos", [el("ul", { class: "lista-arquivos" }, c.arquivos.map((a) =>
      el("li", {}, [link(`${NOME_DO_REPOSITORIO[a.repo]}: ${a.caminho}`, REPOSITORIOS[a.repo] + a.caminho), a.nota ? ` — ${a.nota}` : ""])))]),
    secao("Código explicado", "s-codigo", c.codigo.map((t) => el("figure", { class: "trecho" }, [
      el("figcaption", {}, [`${NOME_DO_REPOSITORIO[t.repo]}: ${t.arquivo}, linhas ${t.linhas[0]} a ${t.linhas[1]}`]),
      el("pre", { class: "comando", tabindex: "0" }, [el("code", { texto: t.trecho })]),
      el("p", { texto: t.explicacao }),
    ]))),
    secao("Como executar", "s-executar", [el("pre", { class: "comando", tabindex: "0" }, [el("code", { texto: c.comoExecutar.join("\n") })])]),
    secao("Resultado esperado", "s-resultado", [el("p", { texto: c.resultadoEsperado })]),
    secao("Erros comuns", "s-erros", [lista(c.errosComuns)]),
    secao("Exercício prático", "s-exercicio", [el("p", { texto: c.exercicio })]),
    secao("Perguntas de entrevista", "s-perguntas", c.perguntas.map((q) =>
      el("details", { class: "pergunta" }, [el("summary", { texto: q.pergunta }), el("p", { texto: q.resposta })]))),
  );
  if (c.referencias.length || c.estudo.length) {
    raiz.append(secao("Para aprofundar", "s-mais", [
      c.referencias.length ? lista(c.referencias) : null,
      c.estudo.length ? el("ul", {}, c.estudo.map((e) => el("li", {}, [linkDoEstudo(e)]))) : null,
    ]));
  }
  raiz.append(el("nav", { class: "navegacao-capitulos", "aria-label": "Capítulos vizinhos" }, [
    anterior ? link(`← ${anterior.numero}. ${anterior.titulo}`, `capitulo.html?c=${anterior.slug}`) : el("span"),
    proximo ? link(`${proximo.numero}. ${proximo.titulo} →`, `capitulo.html?c=${proximo.slug}`) : el("span"),
  ]));
}
