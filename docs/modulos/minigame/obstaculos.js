import { AZUL, ROSA, VIOLETA, VOLTA } from "./cores.js";
import { jogo } from "./estado.js";

function novoCorpo(tipo, deslocamento, raio) {
  const pontos = [];
  for (let i = 0; i < 8; i++) pontos.push(.82 + Math.random() * .3);
  return { tipo, deslocamento, raio, pontos, giro: Math.random() * 6.28, cor: Math.random() < .5 ? AZUL : ROSA };
}

export function novoObstaculo() {
  const sorte = Math.random();
  const r = jogo.altura * .09;
  let corpos;
  if (sorte < .35) corpos = [novoCorpo("asteroide", 0, r)];
  else if (sorte < .6) corpos = [novoCorpo("asteroide", 0, r * 1.45)];
  else if (sorte < .8) corpos = [novoCorpo("planeta", 0, r * 1.15)];
  else corpos = [novoCorpo("asteroide", 0, r * .9), novoCorpo("asteroide", r * 2.1, r * .75)];
  const ultimo = corpos[corpos.length - 1];
  return { x: jogo.largura + 40, corpos, largura: ultimo.deslocamento + ultimo.raio * 2 };
}

export function distanciaMinima() {
  const tempoNoAr = 2 * jogo.impulso / jogo.gravidade;
  return jogo.velocidade * tempoNoAr * 1.35 + jogo.tam * 2.4;
}

export function precisaDeNovoObstaculo() {
  const ultimo = jogo.obstaculos[jogo.obstaculos.length - 1];
  if (!ultimo) return true;
  return ultimo.x + ultimo.largura < jogo.largura - (distanciaMinima() + Math.random() * jogo.velocidade * .35);
}

function centro(obstaculo, corpo) {
  return { x: obstaculo.x + corpo.deslocamento + corpo.raio, y: jogo.chao - corpo.raio * .85 };
}

export function colidiu(obstaculo) {
  return obstaculo.corpos.some((corpo) => {
    const c = centro(obstaculo, corpo);
    const dx = c.x - jogo.x;
    const dy = c.y - jogo.y;
    const alcance = corpo.raio * .8 + jogo.tam * .36;
    return dx * dx + dy * dy < alcance * alcance;
  });
}

function tracarAsteroide(ctx, corpo, cx, cy) {
  ctx.beginPath();
  corpo.pontos.forEach((ponto, i) => {
    const angulo = corpo.giro + (i / corpo.pontos.length) * VOLTA;
    const px = cx + Math.cos(angulo) * corpo.raio * ponto;
    const py = cy + Math.sin(angulo) * corpo.raio * ponto;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.closePath();
}

function desenharPlaneta(ctx, corpo, cx, cy) {
  const r = corpo.raio;
  const g = ctx.createRadialGradient(cx - r * .3, cy - r * .3, r * .1, cx, cy, r);
  g.addColorStop(0, `rgba(${corpo.cor},.95)`);
  g.addColorStop(1, `rgba(${VIOLETA},.85)`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, VOLTA); ctx.fill();
  ctx.strokeStyle = "rgba(235,245,255,.55)"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.55, r * .38, -.35, 0, VOLTA); ctx.stroke();
}

function desenharAsteroide(ctx, corpo, cx, cy) {
  const r = corpo.raio;
  tracarAsteroide(ctx, corpo, cx, cy);
  const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  g.addColorStop(0, "#39405f");
  g.addColorStop(1, "#161b2e");
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = `rgba(${AZUL},.45)`; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = "rgba(10,14,26,.45)";
  ctx.beginPath(); ctx.arc(cx - r * .25, cy - r * .1, r * .2, 0, VOLTA); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + r * .3, cy + r * .3, r * .13, 0, VOLTA); ctx.fill();
}

export function desenharObstaculo(ctx, obstaculo) {
  obstaculo.corpos.forEach((corpo) => {
    const c = centro(obstaculo, corpo);
    if (corpo.tipo === "planeta") desenharPlaneta(ctx, corpo, c.x, c.y);
    else desenharAsteroide(ctx, corpo, c.x, c.y);
  });
}
