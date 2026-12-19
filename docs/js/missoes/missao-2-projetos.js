// Missão 02: vitrine com os projetos. A missão termina quando o visitante vê os dois.
import { $, $$, navegarComSetas, marcarAba, reduzido } from "../compartilhado/dom.js";
import { projetos } from "../conteudo/projetos.js";
import { concluirMissao } from "../navegacao/progresso.js";

var projetoAtual = "qa", facetaAtual = "desafio", imagemAtual = 0;
var projetosVistos = {};

export function montarProjetos() {
  var abas = $$("#projetos button");
  abas.forEach(function (b) {
    b.addEventListener("click", function () { escolherProjeto(b.dataset.projeto, true); });
  });
  navegarComSetas($("#projetos"), "button", function (b) { escolherProjeto(b.dataset.projeto, true); });
  var facetas = $$("#facetas button");
  facetas.forEach(function (b) {
    b.addEventListener("click", function () { escolherFaceta(b.dataset.faceta); });
  });
  navegarComSetas($("#facetas"), "button", function (b) { escolherFaceta(b.dataset.faceta); });
  $$("[data-ir-projeto]").forEach(function (a) {
    a.addEventListener("click", function () { escolherProjeto(a.dataset.irProjeto, true); });
  });
  escolherProjeto("qa", false);
}

function escolherProjeto(id, marcarVisto) {
  var abas = $$("#projetos button");
  if (marcarVisto) marcarProjetoVisto(projetoAtual); // o projeto que estava na tela até aqui também foi visto
  var ativo = abas.filter(function (b) { return b.dataset.projeto === id; })[0];
  marcarAba(abas, ativo);
  $("#painel-info").setAttribute("aria-labelledby", ativo.id);
  projetoAtual = id; imagemAtual = 0;
  var p = projetos[id];
  $("#resumo").textContent = p.resumo;
  $("#moldura-titulo").textContent = p.moldura;
  $("#moldura").setAttribute("data-tipo", "app");
  $("#links-projeto").innerHTML = p.links.map(function (l) { return "<a href=\"" + l[1] + "\">" + l[0] + "</a>"; }).join("");
  var mini = $("#miniaturas");
  mini.innerHTML = "";
  p.imagens.forEach(function (im, k) {
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", "Ver tela: " + im.titulo);
    b.innerHTML = "<img src=\"img/" + im.id + ".webp\" alt=\"\" loading=\"lazy\" width=\"90\" height=\"56\">";
    b.addEventListener("click", function () { mostrarImagem(k); });
    mini.appendChild(b);
  });
  mini.hidden = p.imagens.length === 0;
  mostrarImagem(0);
  escolherFaceta(facetaAtual);
  if (marcarVisto) marcarProjetoVisto(id);
}

function mostrarImagem(k) {
  var p = projetos[projetoAtual], im = p.imagens[k];
  if (!im) return;
  imagemAtual = k;
  var el = $("#vitrine-img");
  $$("#miniaturas button").forEach(function (b, n) {
    if (n === k) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
  });
  $("#moldura-titulo").textContent = p.moldura + " · " + im.titulo;
  var novo = "img/" + im.id + ".webp";
  if (el.getAttribute("src") === novo) return;
  if (reduzido || !el.getAttribute("src")) { el.src = novo; el.alt = im.titulo + ", " + p.moldura; return; }
  el.classList.add("troca");
  setTimeout(function () {
    el.src = novo; el.alt = im.titulo + ", " + p.moldura;
    el.onload = function () { el.classList.remove("troca"); };
    setTimeout(function () { el.classList.remove("troca"); }, 600);
  }, 220);
}

function escolherFaceta(f) {
  facetaAtual = f;
  marcarAba($$("#facetas button"), $$("#facetas button").filter(function (b) { return b.dataset.faceta === f; })[0]);
  var conteudo = projetos[projetoAtual].facetas[f];
  var alvo = $("#faceta-texto");
  alvo.setAttribute("aria-labelledby", "faceta-" + f);
  if (Array.isArray(conteudo)) {
    alvo.innerHTML = "<ul class=\"tec\">" + conteudo.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>";
  } else alvo.innerHTML = conteudo;
}

function marcarProjetoVisto(id) {
  projetosVistos[id] = true;
  if (projetosVistos.qa && projetosVistos.g3) concluirMissao(2);
}
// O projeto que está na tela conta como visto quando a seção entra na tela.
export function marcarProjetoDaTelaComoVisto() { marcarProjetoVisto(projetoAtual); }
