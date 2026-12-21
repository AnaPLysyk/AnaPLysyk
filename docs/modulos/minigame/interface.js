import { jogo } from "./estado.js";

export const area = document.getElementById("jogo-area");
export const tela = document.getElementById("jogo-tela");
export const ctx = tela.getContext("2d");

const placar = document.getElementById("jogo-placar");
const dica = document.getElementById("jogo-dica");
const status = document.getElementById("jogo-status");
const textoFim = document.getElementById("jogo-resultado");
export const botaoPausa = document.getElementById("jogo-pausa");
export const botaoReiniciar = document.getElementById("jogo-reiniciar");
export const painelFim = document.getElementById("jogo-fim");

export function medir() {
  const escala = Math.min(window.devicePixelRatio || 1, 2);
  jogo.largura = area.clientWidth;
  jogo.altura = area.clientHeight;
  tela.width = Math.round(jogo.largura * escala);
  tela.height = Math.round(jogo.altura * escala);
  tela.style.width = `${jogo.largura}px`;
  tela.style.height = `${jogo.altura}px`;
  ctx.setTransform(escala, 0, 0, escala, 0, 0);
  jogo.chao = jogo.altura * .74;
  jogo.tam = Math.max(34, Math.min(52, jogo.altura * .22));
  jogo.x = Math.max(80, jogo.largura * .13);
  jogo.salto = jogo.chao - jogo.tam * 1.25;
  jogo.gravidade = jogo.salto * 21;
  jogo.impulso = Math.sqrt(2 * jogo.gravidade * jogo.salto);
  if (jogo.noChao) jogo.y = jogo.chao - jogo.tam / 2;
}

export function definirFase(fase) {
  jogo.fase = fase;
  area.dataset.estado = fase;
}

export function anunciar(texto) { status.textContent = texto; }
export function mostrarDica(texto) { dica.textContent = texto; dica.hidden = !texto; }
// O recorde mostrado é sempre o maior entre o guardado e a distância desta partida.
export function mostrarDistancia() {
  const metros = Math.floor(jogo.distancia);
  const recorde = Math.max(jogo.recorde, metros);
  placar.textContent = `${recorde > 0 ? `Recorde ${recorde} m · ` : ""}Nível ${jogo.nivel} · ${metros} m`;
}

export function avisarNivel() {
  const aviso = `Nível ${jogo.nivel}`;
  mostrarDica(aviso);
  anunciar(aviso);
  setTimeout(() => { if (dica.textContent === aviso) mostrarDica(""); }, 1500);
}

export function mostrarBotaoPausa(pausado) {
  botaoPausa.hidden = false;
  botaoPausa.setAttribute("aria-label", pausado ? "Continuar" : "Pausar");
  botaoPausa.classList.toggle("pausado", pausado);
}

export function mostrarFim(texto) {
  textoFim.textContent = texto;
  painelFim.hidden = false;
  botaoReiniciar.focus({ preventScroll: true });
}

mostrarDistancia();
