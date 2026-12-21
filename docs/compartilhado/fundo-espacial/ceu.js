import { reduzido, tela, ponteiro } from "./estado.js";
import { criarEstrelas, desenharEstrelas } from "./estrelas.js";
import { desenharCometas, limparCometas } from "./cometas.js";

const canvas = document.getElementById("ceu");
const ctx = canvas.getContext("2d");
let rodando = false;

function medir() {
  const escala = Math.min(window.devicePixelRatio || 1, 2);
  tela.largura = window.innerWidth;
  tela.altura = window.innerHeight;
  canvas.width = tela.largura * escala;
  canvas.height = tela.altura * escala;
  ctx.setTransform(escala, 0, 0, escala, 0, 0);
  criarEstrelas();
}

function desenhar(t) {
  ctx.clearRect(0, 0, tela.largura, tela.altura);
  desenharEstrelas(ctx, t);
  desenharCometas(ctx, t);
}

function quadro(t) {
  if (!rodando) return;
  desenhar(t);
  requestAnimationFrame(quadro);
}

function iniciar() {
  if (rodando || reduzido.matches || document.hidden) return;
  rodando = true;
  requestAnimationFrame(quadro);
}

function recomecar() {
  medir();
  rodando = false;
  limparCometas();
  if (reduzido.matches) desenhar(0);
  else iniciar();
}

window.addEventListener("resize", () => { medir(); if (reduzido.matches) desenhar(0); });
document.addEventListener("visibilitychange", () => { if (document.hidden) rodando = false; else iniciar(); });
reduzido.addEventListener("change", recomecar);
window.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse" || reduzido.matches) return;
  ponteiro.x = e.clientX;
  ponteiro.y = e.clientY;
  ponteiro.ativo = true;
}, { passive: true });
document.addEventListener("pointerleave", () => { ponteiro.ativo = false; });

recomecar();
