// Missão 01: o visitante lê o requisito e aponta a evidência que contradiz a regra.
import { $, $$, navegarComSetas, marcarAba } from "../compartilhado/dom.js";
import { rodadas } from "../conteudo/casos-de-bug.js";
import { concluirMissao, missaoConcluida } from "../navegacao/progresso.js";

var respondidas = {};
var casoAtual = 0;

export function montarRodadas() {
  var abas = $("#casos"), area = $("#rodadas");
  rodadas.forEach(function (r, i) {
    var aba = document.createElement("button");
    aba.type = "button"; aba.setAttribute("role", "tab");
    aba.id = "caso-aba-" + i; aba.setAttribute("aria-controls", "caso-" + i);
    aba.textContent = "Caso 0" + (i + 1) + " · " + r.titulo;
    abas.appendChild(aba);

    var sec = document.createElement("div");
    sec.className = "rodada"; sec.id = "caso-" + i;
    sec.setAttribute("role", "tabpanel"); sec.setAttribute("aria-labelledby", aba.id);
    var cartoes = r.evidencias.map(function (ev, k) {
      return "<button type=\"button\" class=\"evidencia\" data-i=\"" + k + "\">" +
        "<span class=\"ev-barra\" aria-hidden=\"true\"><i></i><i></i><i></i><span>" + ev.barra + "</span></span>" +
        "<span class=\"ev-corpo\">" + ev.corpo + "</span>" +
        "<span class=\"ev-legenda\"><span class=\"ev-acao\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M5 21V4m0 0h11l-2 4 2 4H5\"/></svg>Marcar como defeito</span></span></button>";
    }).join("");
    sec.innerHTML = "<div class=\"pasta\"><small><b>1</b> Leia o requisito · dados fictícios</small><p>" + r.requisito + "</p></div>" +
      "<p class=\"passo-dica\"><b>2</b> Qual evidência contradiz o requisito? Toque nela.</p>" +
      "<div class=\"evidencias\">" + cartoes + "</div><div class=\"resposta\" aria-live=\"polite\"></div>";
    area.appendChild(sec);
    $$(".evidencia", sec).forEach(function (b) {
      b.addEventListener("click", function () { responder(i, +b.dataset.i); });
    });
  });
  var botoes = $$("button", abas);
  botoes.forEach(function (b, i) { b.addEventListener("click", function () { mostrarCaso(i); }); });
  navegarComSetas(abas, "button", function (_b, i) { mostrarCaso(i); });
  mostrarCaso(0);
  if (missaoConcluida(1)) $$("#casos button").forEach(function (b) { b.setAttribute("data-feito", ""); });
}

function mostrarCaso(i) {
  casoAtual = i;
  var botoes = $$("#casos button");
  marcarAba(botoes, botoes[i]);
  $$(".rodada").forEach(function (s, k) { s.hidden = k !== i; });
}

function responder(i, escolha) {
  if (respondidas[i] !== undefined) return;
  respondidas[i] = escolha;
  var r = rodadas[i], sec = $("#caso-" + i);
  var acertou = escolha === r.defeito;
  $$(".evidencia", sec).forEach(function (b, k) {
    b.disabled = true;
    if (k === r.defeito) b.classList.add("defeito");
    if (k === escolha) b.classList.add("escolhida");
  });
  var camadas = ["Interface", "API", "Banco"].map(function (c) {
    return "<li" + (r.camadas.indexOf(c) >= 0 ? " class=\"on\"" : "") + ">" + c + "</li>";
  }).join("");
  $(".resposta", sec).innerHTML = "<div class=\"laudo\">" +
    "<div class=\"laudo-topo\"><h3>Resultado</h3><span class=\"selo " + (acertou ? "certo" : "outro") + "\">" +
    (acertou ? "Você encontrou" : "O defeito estava em outra evidência") + "</span><span class=\"rf\">" + r.rf + "</span></div>" +
    "<div class=\"vs\"><div class=\"esp\"><b>Esperado</b>" + r.esperado + "</div><div class=\"obs\"><b>Observado</b>" + r.observado + "</div></div>" +
    "<div class=\"bloco\"><h4>Hipótese a confirmar</h4><p>" + r.causa + "</p></div>" +
    "<div class=\"bloco\"><h4>Como eu investigaria</h4><p>" + r.investigacao + "</p></div>" +
    "<div class=\"bloco\"><h4>Onde testar</h4><ul class=\"camadas-ch\">" + camadas + "</ul></div>" +
    "<div class=\"bloco largo\"><h4>Regressão a acrescentar</h4><ul class=\"regressao\">" +
    r.regressao.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul></div></div>";
  var laudo = $(".resposta", sec);
  laudo.setAttribute("tabindex", "-1");
  laudo.focus({ preventScroll: true });
  $("#casos button:nth-child(" + (i + 1) + ")").setAttribute("data-feito", "");
  if (Object.keys(respondidas).length === rodadas.length) concluirMissao(1);
}
// (missões concluídas em visitas anteriores aparecem marcadas nos casos)
