// Missão 04: competências. A missão termina quando o visitante abre três.
import { $, $$ } from "../compartilhado/dom.js";
import { competencias } from "../conteudo/competencias.js";
import { concluirMissao } from "../navegacao/progresso.js";

var competenciasVistas = {};

export function montarCompetencias() {
  var botoes = $$(".comp");
  botoes.forEach(function (b) {
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", function () { abrirCompetencia(+b.dataset.comp); });
  });
}
function abrirCompetencia(i) {
  competenciasVistas[i] = true;
  $$(".comp").forEach(function (b) {
    b.setAttribute("aria-pressed", +b.dataset.comp === i ? "true" : "false");
    if (competenciasVistas[+b.dataset.comp]) b.setAttribute("data-visto", "");
  });
  var c = competencias[i];
  $("#leitura").innerHTML = "<b>" + c.nome + "</b>" + c.texto;
  var n = Object.keys(competenciasVistas).length;
  var faltam = Math.max(0, 3 - n);
  $("#status-4").innerHTML = "<span class=\"medidor\" aria-hidden=\"true\">" +
    [0, 1, 2].map(function (k) { return "<i" + (k < n ? " class=\"on\"" : "") + "></i>"; }).join("") + "</span>" +
    (faltam ? "Explore mais " + faltam + " para concluir" : "Missão concluída") + " · " + n + " de " + competencias.length + " vistas";
  if (n >= 3) concluirMissao(4);
}
