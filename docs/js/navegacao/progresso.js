// Progresso das missões: o que foi concluído, a trilha do cabeçalho, as conquistas e o aviso.
// Fica só no localStorage deste navegador; nada é enviado a servidor.
import { $, $$ } from "../compartilhado/dom.js";

var CHAVE = "universo-ana-progresso";
var conquistasDasMissoes = {
  1: "Olhar de QA: requisito, limite e camada certa",
  2: "Conhece os produtos: Prumo QA e Prumo G3",
  3: "Método: do requisito à evidência",
  4: "Trajetória: competências exploradas"
};
var proximaMissao = { 1: "#missao-2", 2: "#missao-3", 3: "#missao-4", 4: "#perfil" };

function lerProgresso() {
  try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; }
}
function gravarProgresso(p) {
  try { localStorage.setItem(CHAVE, JSON.stringify(p)); } catch (e) { /* navegação privada: segue sem gravar */ }
}
var memoria = lerProgresso();

export function concluirMissao(n) {
  if (memoria[n]) return;
  memoria[n] = true;
  gravarProgresso(memoria);
  atualizarTrilhaEConquistas();
  mostrarAviso(n);
}

export function atualizarTrilhaEConquistas() {
  var total = 0;
  $$("#trilha a").forEach(function (a) {
    var feito = !!memoria[a.dataset.passo];
    if (feito) { total++; a.setAttribute("data-feito", ""); } else { a.removeAttribute("data-feito"); }
    // O nome acessível começa com o texto visível ("01 Bug"), como pede a WCAG 2.5.3.
    a.setAttribute("aria-label", "0" + a.dataset.passo + " " + a.querySelector("span").textContent + ", missão" + (feito ? " concluída" : ""));
  });
  $("#trilha").style.setProperty("--pct", total * 25);
  $("#contador").innerHTML = "<b>" + total + "</b>/4";
  $("#resumo-conquistas").textContent = total + "/4";
  var lista = $("#conquistas");
  lista.innerHTML = "";
  [1, 2, 3, 4].forEach(function (n) {
    var li = document.createElement("li");
    var ganha = !!memoria[n];
    if (ganha) li.className = "ganha";
    li.innerHTML = "<i aria-hidden=\"true\">" + (ganha ? "✓" : "0" + n) + "</i><span>" + conquistasDasMissoes[n] +
      "<small>" + (ganha ? "Conquistada" : "Missão 0" + n + " · a conquistar") + "</small></span>";
    lista.appendChild(li);
  });
}

var temporizadorAviso;
function mostrarAviso(n) {
  var aviso = $("#aviso-missao");
  var ultima = n === 4;
  aviso.innerHTML = "<small>Missão 0" + n + " concluída</small><p>" + conquistasDasMissoes[n] + "</p><div>" +
    "<a href=\"" + proximaMissao[n] + "\">" + (ultima ? "Ver perfil e contatos" : "Próxima missão") + " →</a>" +
    "<button type=\"button\">Fechar</button></div>";
  aviso.hidden = false;
  $("button", aviso).addEventListener("click", function () { aviso.hidden = true; });
  $("a", aviso).addEventListener("click", function () { aviso.hidden = true; });
  agendarFechamentoDoAviso(aviso, 12000);
}
// O aviso não some enquanto o mouse ou o foco do teclado estiverem nele.
function agendarFechamentoDoAviso(aviso, ms) {
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(function () {
    if (aviso.matches(":hover") || aviso.contains(document.activeElement)) { agendarFechamentoDoAviso(aviso, 4000); return; }
    aviso.hidden = true;
  }, ms);
}

export function missaoConcluida(n) { return !!memoria[n]; }

// Botão "Reiniciar": apaga o progresso deste navegador depois de confirmar.
export function configurarReinicio() {
  $("#reiniciar").addEventListener("click", function () {
    if (!window.confirm("Apagar o progresso das missões neste navegador?")) return;
    try { localStorage.removeItem(CHAVE); } catch (e) { /* sem armazenamento: nada a limpar */ }
    memoria = {};
    window.location.hash = "";
    window.location.reload();
  });
}
