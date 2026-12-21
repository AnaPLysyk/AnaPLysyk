import { reduzido, tela } from "./estado.js";

let cometas = [];
let proximoCometa = 2500;

export function limparCometas() { cometas = []; }

function novoCometa() {
  const desdeEsquerda = Math.random() < .5;
  const angulo = .3 + Math.random() * .25;
  return {
    x: desdeEsquerda ? -120 : tela.largura + 120,
    y: Math.random() * tela.altura * .6,
    vx: (desdeEsquerda ? 1 : -1) * (2.2 + Math.random() * 1.6),
    vy: Math.sin(angulo) * (2.2 + Math.random()),
    cauda: 140 + Math.random() * 120,
    cor: Math.random() < .25 ? "255,150,200" : "170,205,255"
  };
}

function desenharCometa(ctx, c) {
  const norma = Math.sqrt(c.vx * c.vx + c.vy * c.vy);
  const caudaX = c.x - (c.vx / norma) * c.cauda;
  const caudaY = c.y - (c.vy / norma) * c.cauda;
  const rastro = ctx.createLinearGradient(c.x, c.y, caudaX, caudaY);
  rastro.addColorStop(0, `rgba(${c.cor},.55)`);
  rastro.addColorStop(1, `rgba(${c.cor},0)`);
  ctx.strokeStyle = rastro; ctx.lineWidth = 1.3; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(caudaX, caudaY); ctx.stroke();
  const cabeca = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 7);
  cabeca.addColorStop(0, "rgba(235,245,255,.75)");
  cabeca.addColorStop(1, `rgba(${c.cor},0)`);
  ctx.fillStyle = cabeca;
  ctx.fillRect(c.x - 7, c.y - 7, 14, 14);
}

export function desenharCometas(ctx, t) {
  if (!reduzido.matches && t > proximoCometa && cometas.length < 2) {
    cometas.push(novoCometa());
    proximoCometa = t + 5000 + Math.random() * 5000;
  }
  for (let i = cometas.length - 1; i >= 0; i--) {
    const c = cometas[i];
    c.x += c.vx;
    c.y += c.vy;
    desenharCometa(ctx, c);
    if (c.x < -400 || c.x > tela.largura + 400 || c.y > tela.altura + 200) cometas.splice(i, 1);
  }
}
