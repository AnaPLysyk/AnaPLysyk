import { AZUL, ROSA, VIOLETA, VOLTA } from "./cores.js";
import { jogo } from "./estado.js";

const AEREOS = ["cometa", "satelite", "ovni", "lua"];
const NIVEIS_DO_VOO = [{ nome: "meio", alcance: .6 }, { nome: "alto", alcance: 1 }];

function novoCorpo(tipo, deslocamento, raio, altura) {
  const pontos = [];
  for (let i = 0; i < 8; i++) pontos.push(.82 + Math.random() * .3);
  return { tipo, deslocamento, raio, pontos, giro: Math.random() * 6.28, fase: Math.random() * 6.28, altura: altura === undefined ? raio * .85 : altura, voando: altura !== undefined, cor: Math.random() < .5 ? AZUL : ROSA };
}

function novoCorpoVoador() {
  const nivel = NIVEIS_DO_VOO[Math.random() < .5 ? 0 : 1];
  const tipo = AEREOS[Math.floor(Math.random() * AEREOS.length)];
  const raio = jogo.altura * (.055 + Math.random() * .025);
  const altura = jogo.tam / 2 + jogo.altura * .4 * nivel.alcance;
  return novoCorpo(tipo, 0, raio, altura);
}

function chanceDeVoador() {
  return Math.min(.4, .18 + .03 * (jogo.nivel - 1));
}

export function novoObstaculo() {
  const sorte = Math.random();
  const r = jogo.altura * .09;
  const chanceDeDupla = Math.min(.5, .2 + .06 * (jogo.nivel - 1));
  const chanceDeTrio = jogo.nivel >= 4 ? Math.min(.2, .05 * (jogo.nivel - 3)) : 0;
  let corpos;
  if (Math.random() < chanceDeVoador()) {
    corpos = [novoCorpoVoador()];
  } else if (sorte < chanceDeTrio) {
    corpos = [novoCorpo("asteroide", 0, r * .8), novoCorpo("asteroide", r * 1.9, r * .9), novoCorpo("asteroide", r * 4, r * .7)];
  } else if (sorte < chanceDeTrio + chanceDeDupla) {
    corpos = [novoCorpo("asteroide", 0, r * .9), novoCorpo("asteroide", r * 2.1, r * .75)];
  } else if (sorte < .55) {
    corpos = [novoCorpo("asteroide", 0, r * (Math.random() < .5 ? 1 : 1.45))];
  } else if (sorte < .8) {
    corpos = [novoCorpo("planeta", 0, r * 1.15)];
  } else {
    corpos = [novoCorpo("cristal", 0, r * 1.1)];
  }
  const ultimo = corpos[corpos.length - 1];
  return { x: jogo.largura + 40, corpos, largura: ultimo.deslocamento + ultimo.raio * 2 };
}

export function distanciaMinima() {
  const tempoNoAr = 2 * jogo.impulso / jogo.gravidade;
  const folga = Math.max(1.05, 1.35 - .04 * (jogo.nivel - 1));
  return jogo.velocidade * tempoNoAr * folga + jogo.tam * 2.4;
}

export function precisaDeNovoObstaculo() {
  const ultimo = jogo.obstaculos[jogo.obstaculos.length - 1];
  if (!ultimo) return true;
  return ultimo.x + ultimo.largura < jogo.largura - (distanciaMinima() + Math.random() * jogo.velocidade * Math.max(.1, .35 - .02 * (jogo.nivel - 1)));
}

function centro(obstaculo, corpo) {
  const oscilacao = corpo.voando ? Math.sin(jogo.relogio * 2.4 + corpo.fase) * corpo.raio * .3 : 0;
  return { x: obstaculo.x + corpo.deslocamento + corpo.raio, y: jogo.chao - corpo.altura + oscilacao };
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

function desenharCristal(ctx, corpo, cx, cy) {
  const r = corpo.raio;
  const g = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  g.addColorStop(0, `rgba(${corpo.cor},.95)`);
  g.addColorStop(1, `rgba(${VIOLETA},.9)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 1.15); ctx.lineTo(cx + r * .6, cy - r * .1); ctx.lineTo(cx + r * .35, cy + r * .85);
  ctx.lineTo(cx - r * .35, cy + r * .85); ctx.lineTo(cx - r * .6, cy - r * .1);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(235,245,255,.6)"; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(cx, cy - r * 1.15); ctx.lineTo(cx, cy + r * .85); ctx.stroke();
}

function desenharCometa(ctx, corpo, cx, cy) {
  const r = corpo.raio;
  const cauda = ctx.createLinearGradient(cx, cy, cx + r * 5, cy);
  cauda.addColorStop(0, `rgba(${corpo.cor},.85)`);
  cauda.addColorStop(1, `rgba(${corpo.cor},0)`);
  ctx.fillStyle = cauda;
  ctx.beginPath(); ctx.moveTo(cx, cy - r * .85); ctx.lineTo(cx + r * 5, cy); ctx.lineTo(cx, cy + r * .85); ctx.fill();
  const g = ctx.createRadialGradient(cx - r * .25, cy - r * .25, r * .1, cx, cy, r);
  g.addColorStop(0, "#ffffff"); g.addColorStop(1, `rgba(${corpo.cor},1)`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, VOLTA); ctx.fill();
}

function desenharSatelite(ctx, corpo, cx, cy) {
  const r = corpo.raio;
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(Math.sin(jogo.relogio + corpo.fase) * .25);
  ctx.fillStyle = "#2a3150";
  ctx.fillRect(-r * .45, -r * .45, r * .9, r * .9);
  ctx.fillStyle = `rgba(${AZUL},.75)`;
  ctx.fillRect(-r * 1.75, -r * .3, r * 1.1, r * .6);
  ctx.fillRect(r * .65, -r * .3, r * 1.1, r * .6);
  ctx.strokeStyle = "rgba(235,245,255,.6)"; ctx.lineWidth = 1.2;
  ctx.strokeRect(-r * .45, -r * .45, r * .9, r * .9);
  ctx.beginPath(); ctx.moveTo(0, -r * .45); ctx.lineTo(0, -r * .95); ctx.stroke();
  ctx.restore();
}

function desenharOvni(ctx, corpo, cx, cy) {
  const r = corpo.raio;
  ctx.fillStyle = `rgba(${AZUL},.55)`;
  ctx.beginPath(); ctx.ellipse(cx, cy - r * .2, r * .6, r * .55, 0, Math.PI, 0); ctx.fill();
  const g = ctx.createLinearGradient(cx, cy - r * .3, cx, cy + r * .4);
  g.addColorStop(0, "#5b6590"); g.addColorStop(1, "#1d2340");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.4, r * .42, 0, 0, VOLTA); ctx.fill();
  ctx.fillStyle = `rgba(${corpo.cor},1)`;
  [-.8, 0, .8].forEach((d) => { ctx.beginPath(); ctx.arc(cx + d * r, cy + r * .05, r * .09, 0, VOLTA); ctx.fill(); });
}

function desenharLua(ctx, corpo, cx, cy) {
  const r = corpo.raio;
  const g = ctx.createRadialGradient(cx - r * .3, cy - r * .3, r * .1, cx, cy, r);
  g.addColorStop(0, "#e8edf8"); g.addColorStop(1, "#8b94b3");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, VOLTA); ctx.fill();
  ctx.fillStyle = "rgba(60,68,96,.45)";
  ctx.beginPath(); ctx.arc(cx - r * .3, cy - r * .15, r * .24, 0, VOLTA); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + r * .35, cy + r * .3, r * .15, 0, VOLTA); ctx.fill();
}

const FORMAS = { planeta: desenharPlaneta, asteroide: desenharAsteroide, cristal: desenharCristal, cometa: desenharCometa, satelite: desenharSatelite, ovni: desenharOvni, lua: desenharLua };

function desenharSombra(ctx, corpo, cx) {
  const distancia = corpo.voando ? Math.min(1, corpo.altura / (jogo.altura * .6)) : 0;
  ctx.fillStyle = `rgba(0,0,0,${(.35 - .2 * distancia).toFixed(2)})`;
  ctx.beginPath(); ctx.ellipse(cx, jogo.chao + 4, corpo.raio * (.95 - .35 * distancia), corpo.raio * .16, 0, 0, VOLTA); ctx.fill();
}

export function desenharObstaculo(ctx, obstaculo) {
  obstaculo.corpos.forEach((corpo) => {
    const c = centro(obstaculo, corpo);
    desenharSombra(ctx, corpo, c.x);
    FORMAS[corpo.tipo](ctx, corpo, c.x, c.y);
  });
}
