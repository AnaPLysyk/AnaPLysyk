// Missão 03: as oito etapas do método. A missão termina quando todas foram vistas.
import { $, $$, navegarComSetas } from "../compartilhado/dom.js";
import { etapas, iconesDasEtapas } from "../conteudo/etapas-do-metodo.js";
import { concluirMissao } from "../navegacao/progresso.js";

var etapasVistas = {};
var etapaAtual = -1;

export function montarFluxo() {
  var lista = $("#fluxo");
  etapas.forEach(function (e, i) {
    var li = document.createElement("li");
    li.innerHTML = "<button type=\"button\" aria-pressed=\"false\"><span class=\"no\" aria-hidden=\"true\">" +
      "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\">" + iconesDasEtapas[i] + "</svg></span>" +
      "<span class=\"nome-no\"><small aria-hidden=\"true\">0" + (i + 1) + "</small>" + e.nome + "</span></button>";
    $("button", li).addEventListener("click", function () { mostrarEtapa(i); });
    lista.appendChild(li);
  });
  navegarComSetas(lista, "button", function (_b, i) { mostrarEtapa(i); });
  window.addEventListener("resize", desenharFio);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(desenharFio);
  desenharFio();
}

function desenharFio() {
  var rota = $("#rota"), svg = $("#rota-fio");
  var nos = $$("#fluxo .no");
  if (!nos.length || getComputedStyle(svg).display === "none") return;
  var base = rota.getBoundingClientRect();
  var pts = nos.map(function (n) {
    var r = n.getBoundingClientRect();
    return { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2 };
  });
  svg.setAttribute("viewBox", "0 0 " + base.width + " " + base.height);
  var html = "";
  for (var i = 0; i < pts.length - 1; i++) {
    var a = pts[i], b = pts[i + 1], mx = (a.x + b.x) / 2;
    var d = "M" + a.x + " " + a.y + " C" + mx + " " + a.y + " " + mx + " " + b.y + " " + b.x + " " + b.y;
    html += "<path class=\"base\" d=\"" + d + "\"/><path class=\"luz" + (etapasVistas[i + 1] ? " on" : "") + "\" pathLength=\"1\" d=\"" + d + "\"/>";
  }
  svg.innerHTML = html;
}

function mostrarEtapa(i, dirDoFoco) {
  etapaAtual = i;
  etapasVistas[i] = true;
  var botoes = $$("#fluxo button");
  botoes.forEach(function (b, k) {
    b.setAttribute("aria-pressed", k === i ? "true" : "false");
    b.classList.toggle("visto", !!etapasVistas[k]);
  });
  $$("#rota-fio .luz").forEach(function (l, k) { l.classList.toggle("on", !!etapasVistas[k + 1]); });
  var e = etapas[i];
  var alvo = $("#etapa");
  alvo.innerHTML = "<div class=\"etapa-grade\"><div class=\"etapa-texto\"><h3><span>Etapa " + (i + 1) + " de 8</span>" + e.nome + "</h3><p>" + e.texto + "</p>" +
    "<div class=\"etapa-nav\"><button type=\"button\" data-dir=\"-1\"" + (i === 0 ? " disabled" : "") + ">← Anterior</button>" +
    "<button type=\"button\" data-dir=\"1\"" + (i === etapas.length - 1 ? " disabled" : "") + ">Próxima →</button></div></div>" +
    "<div class=\"exemplo\"><small>exemplo fictício</small>" + e.exemplo + "</div></div>";
  $$(".etapa-nav button", alvo).forEach(function (b) {
    b.addEventListener("click", function () { mostrarEtapa(i + +b.dataset.dir, b.dataset.dir); });
  });
  if (dirDoFoco) {
    var destino = $(".etapa-nav button[data-dir=\"" + dirDoFoco + "\"]:not(:disabled)", alvo) || $(".etapa-nav button:not(:disabled)", alvo);
    if (destino) destino.focus({ preventScroll: true });
  }
  var vistas = Object.keys(etapasVistas).length;
  $("#status-3").textContent = vistas < etapas.length ? "Etapas vistas: " + vistas + " de 8" : "Caminho completo: as 8 etapas foram vistas.";
  if (vistas === etapas.length) concluirMissao(3);
}
