import { jogo, reduzido } from "./estado.js";
import { desenhar } from "./desenho.js";

let atualizar = () => {};
let visivel = false;
let ultimoQuadro = 0;
let quadroPedido = 0;

export function definirAtualizacao(funcao) { atualizar = funcao; }
export function definirVisibilidade(valor) { visivel = valor; }
export function estaVisivel() { return visivel; }
export function esquecerQuadro() { ultimoQuadro = 0; }

function precisaAnimar() {
  if (!visivel || document.hidden) return false;
  if (jogo.fase === "jogando" || jogo.fase === "explodindo") return true;
  return jogo.fase === "parado" && !reduzido.matches;
}

function quadro(agora) {
  quadroPedido = 0;
  const dt = ultimoQuadro ? Math.min(.032, (agora - ultimoQuadro) / 1000) : 0;
  ultimoQuadro = agora;
  atualizar(dt);
  desenhar();
  if (precisaAnimar()) quadroPedido = requestAnimationFrame(quadro);
  else ultimoQuadro = 0;
}

export function ligarLaco() {
  if (!quadroPedido && precisaAnimar()) quadroPedido = requestAnimationFrame(quadro);
}
