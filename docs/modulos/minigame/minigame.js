import { jogo, reduzido } from "./estado.js";
import { area, medir, definirFase, mostrarDica, botaoPausa, botaoReiniciar } from "./interface.js";
import { desenhar } from "./desenho.js";
import { aoCarregarMascote } from "./personagem.js";
import { definirAtualizacao, definirVisibilidade, estaVisivel, ligarLaco } from "./laco.js";
import { atualizar, iniciar, saltar, pausar, continuar, podeReiniciar } from "./partida.js";

function acao() {
  if (jogo.fase === "parado") iniciar();
  else if (jogo.fase === "jogando") saltar();
  else if (jogo.fase === "pausado") continuar();
  else if (jogo.fase === "fim" && podeReiniciar()) iniciar();
}

function clicouEmBotao(evento) { return evento.target.closest("button"); }

area.addEventListener("pointerdown", (e) => {
  if (!clicouEmBotao(e) && e.pointerType === "mouse") acao();
});
area.addEventListener("pointerup", (e) => {
  if (!clicouEmBotao(e) && e.pointerType !== "mouse") acao();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && jogo.fase === "jogando") { pausar(); return; }
  const teclaDeSalto = e.key === " " || e.code === "Space" || e.key === "ArrowUp" || e.key === "Enter";
  if (!teclaDeSalto) return;
  const focoNaFaixa = area.contains(document.activeElement);
  const focoEmControle = document.activeElement && document.activeElement.closest("a, button, input, textarea, select, summary");
  if (jogo.fase !== "jogando" && !focoNaFaixa && (!estaVisivel() || focoEmControle)) return;
  if (focoEmControle && (jogo.fase !== "jogando" || e.key === "Enter")) return;
  e.preventDefault();
  if (!e.repeat) acao();
});

botaoPausa.addEventListener("click", () => {
  if (jogo.fase === "jogando") pausar();
  else if (jogo.fase === "pausado") continuar();
});
botaoReiniciar.addEventListener("click", iniciar);

new IntersectionObserver((itens) => {
  definirVisibilidade(itens[0].isIntersecting);
  if (!itens[0].isIntersecting) pausar();
  else ligarLaco();
}, { threshold: .35 }).observe(area);

document.addEventListener("visibilitychange", () => {
  if (document.hidden) pausar();
  ligarLaco();
});
window.addEventListener("resize", () => { medir(); desenhar(); });
reduzido.addEventListener("change", () => { desenhar(); ligarLaco(); });
aoCarregarMascote(desenhar);

definirAtualizacao(atualizar);
medir();
definirFase("parado");
jogo.y = jogo.chao - jogo.tam / 2;
mostrarDica("Toque, clique ou pressione espaço ou Enter para jogar");
desenhar();
ligarLaco();
