import { AZUL, ROSA, VIOLETA, BRANCO, VOLTA } from "./cores.js";
import { jogo } from "./estado.js";

const ALCANCE_DO_PUXAO = 3.2;
const AEREOS = ["cometa", "satelite", "ovni", "lua", "buraco-negro", "buraco-branco", "telescopio"];
const NIVEIS_DO_VOO = [{ nome: "baixo", alcance: .12 }, { nome: "meio", alcance: .4 }, { nome: "alto", alcance: .6 }];

function novoCorpo(tipo, deslocamento, raio, altura) {
  const pontos = [];
  for (let i = 0; i < 8; i++) pontos.push(.82 + Math.random() * .3);
  return { tipo, deslocamento, raio, pontos, giro: Math.random() * 6.28, fase: Math.random() * 6.28, altura: altura === undefined ? raio * .85 : altura, voando: altura !== undefined, cor: Math.random() < .5 ? AZUL : ROSA };
}

function novoCorpoDoChao(deslocamento, raio) {
  const sorte = Math.random();
  const tipo = sorte < .6 ? "asteroide" : sorte < .82 ? "planeta" : "cristal";
  return novoCorpo(tipo, deslocamento, raio);
}

function novoCorpoVoador(deslocamento = 0, nivel = NIVEIS_DO_VOO[Math.floor(Math.random() * NIVEIS_DO_VOO.length)]) {
  const tipo = AEREOS[Math.floor(Math.random() * AEREOS.length)];
  const grande = tipo === "buraco-negro" || tipo === "buraco-branco" ? 1.35 : 1;
  const raio = jogo.altura * (.055 + Math.random() * .025) * grande;
  const altura = jogo.tam / 2 + jogo.salto * nivel.alcance;
  return novoCorpo(tipo, deslocamento, raio, altura);
}

function chanceDeVoador() {
  return Math.min(.55, .2 + .035 * (jogo.nivel - 1));
}

export function novoObstaculo() {
  const sorte = Math.random();
  const r = jogo.altura * .09;
  const chanceDeDupla = Math.min(.5, .2 + .06 * (jogo.nivel - 1));
  const chanceDeTrio = jogo.nivel >= 4 ? Math.min(.35, .05 * (jogo.nivel - 3)) : 0;
  let corpos;
  if (jogo.nivel >= 8 && Math.random() < .2) {
    corpos = [novoCorpo("asteroide", 0, r * .95), novoCorpoVoador(r * 2.3, NIVEIS_DO_VOO[0])];
  } else if (Math.random() < chanceDeVoador()) {
    corpos = [novoCorpoVoador()];
  } else if (sorte < chanceDeTrio) {
    corpos = [novoCorpoDoChao(0, r * .8), novoCorpoDoChao(r * 1.9, r * .9), novoCorpoDoChao(r * 4, r * .7)];
  } else if (sorte < chanceDeTrio + chanceDeDupla) {
    corpos = [novoCorpoDoChao(0, r * .9), novoCorpoDoChao(r * 2.1, r * .75)];
  } else if (sorte < .55) {
    corpos = [novoCorpo("asteroide", 0, r * (Math.random() < .5 ? 1 : 1.45))];
  } else if (sorte < .8) {
    corpos = [novoCorpo("planeta", 0, r * 1.15)];
  } else {
    corpos = [novoCorpo("cristal", 0, r * 1.1)];
  }
  const janelaDoSalto = jogo.velocidade * 2 * jogo.impulso / jogo.gravidade;
  const larguraDoGrupo = corpos[corpos.length - 1].deslocamento + corpos[corpos.length - 1].raio * 2;
  if (corpos.length > 1 && larguraDoGrupo > janelaDoSalto * .45) corpos = [corpos[0]];
  const ultimo = corpos[corpos.length - 1];
  return { x: jogo.largura + 40, corpos, largura: ultimo.deslocamento + ultimo.raio * 2, folga: folgaDaVez() };
}

function folgaDaVez() {
  if (jogo.nivel < 10) return Math.max(1, 1.35 - .045 * (jogo.nivel - 1));
  const piso = Math.max(.7, .85 - .015 * (jogo.nivel - 10));
  return piso + Math.random() * (1.1 - piso);
}

export function distanciaMinima(folga) {
  const tempoNoAr = 2 * jogo.impulso / jogo.gravidade;
  return jogo.velocidade * tempoNoAr * folga + jogo.tam * 2.4;
}

export function precisaDeNovoObstaculo() {
  const ultimo = jogo.obstaculos[jogo.obstaculos.length - 1];
  if (!ultimo) return true;
  return ultimo.x + ultimo.largura < jogo.largura - (distanciaMinima(ultimo.folga ?? 1) + Math.random() * jogo.velocidade * Math.max(.03, .35 - .025 * (jogo.nivel - 1)));
}

function centro(obstaculo, corpo) {
  const oscilacao = corpo.voando ? Math.sin(jogo.relogio * 2.4 + corpo.fase) * corpo.raio * .3 : 0;
  return { x: obstaculo.x + corpo.deslocamento + corpo.raio, y: jogo.chao - corpo.altura + oscilacao };
}

export function colidiu(obstaculo) {
  return obstaculo.corpos.some((corpo) => corpo.tipo !== "buraco-branco" && estaPerto(obstaculo, corpo, corpo.raio * (corpo.tipo === "buraco-negro" ? .5 : .62) + jogo.tam * .26));
}

function estaPerto(obstaculo, corpo, alcance) {
  const c = centro(obstaculo, corpo);
  const dx = c.x - jogo.x;
  const dy = c.y - jogo.y;
  return dx * dx + dy * dy < alcance * alcance;
}

// O buraco negro puxa a mascote para ele: quanto mais perto, mais forte a sucção.
export function puxaoDoBuracoNegro(obstaculo) {
  let puxao = 0;
  obstaculo.corpos.forEach((corpo) => {
    if (corpo.tipo !== "buraco-negro") return;
    const c = centro(obstaculo, corpo);
    const dx = c.x - jogo.x;
    const dy = c.y - jogo.y;
    const alcance = corpo.raio * ALCANCE_DO_PUXAO;
    const distancia = Math.hypot(dx, dy);
    if (distancia >= alcance) return;
    puxao += Math.sign(dy) * jogo.gravidade * .3 * (1 - distancia / alcance);
  });
  return puxao;
}

// O buraco branco é a saída: quem o atravessa reaparece mais adiante, sem obstáculos pela frente.
export function atravessouBuracoBranco(obstaculo) {
  return obstaculo.corpos.some((corpo) => corpo.tipo === "buraco-branco" && estaPerto(obstaculo, corpo, corpo.raio * .8 + jogo.tam * .3));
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

function desenharBuracoNegro(ctx, corpo, cx, cy) {
  const r = corpo.raio;
  const halo = ctx.createRadialGradient(cx, cy, r * .8, cx, cy, r * 3);
  halo.addColorStop(0, `rgba(${VIOLETA},.45)`); halo.addColorStop(1, `rgba(${VIOLETA},0)`);
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(cx, cy, r * 3, 0, VOLTA); ctx.fill();
  // pontos que giram em espiral para dentro, como matéria sendo sugada
  for (let i = 0; i < 14; i++) {
    const t = (jogo.relogio * .55 + i / 14) % 1;
    const angulo = corpo.fase + i * 2.4 + t * 5;
    const distancia = r * (3 - 2.1 * t);
    ctx.fillStyle = `rgba(${i % 2 ? AZUL : ROSA},${(.9 * (1 - t * .5)).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(cx + Math.cos(angulo) * distancia, cy + Math.sin(angulo) * distancia * .55, 1.4 + (1 - t) * 1.8, 0, VOLTA); ctx.fill();
  }
  ctx.fillStyle = "#02030a";
  ctx.beginPath(); ctx.arc(cx, cy, r * .85, 0, VOLTA); ctx.fill();
  ctx.strokeStyle = "rgba(255,190,130,.95)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, r * .85, 0, VOLTA); ctx.stroke();
}

function desenharBuracoBranco(ctx, corpo, cx, cy) {
  const r = corpo.raio;
  // anéis que se expandem para fora, como luz saindo pela passagem
  for (let i = 0; i < 3; i++) {
    const t = (jogo.relogio * .6 + i / 3) % 1;
    ctx.strokeStyle = `rgba(${BRANCO},${(.7 * (1 - t)).toFixed(2)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, r * (.9 + 1.8 * t), 0, VOLTA); ctx.stroke();
  }
  const g = ctx.createRadialGradient(cx, cy, r * .1, cx, cy, r * 1.1);
  g.addColorStop(0, "#ffffff"); g.addColorStop(.6, `rgba(${AZUL},.95)`); g.addColorStop(1, `rgba(${AZUL},0)`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(cx, cy, r * 1.1, 0, VOLTA); ctx.fill();
}

function desenharTelescopio(ctx, corpo, cx, cy) {
  const r = corpo.raio;
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(1.6, 1.6);
  // escudo solar em camadas, embaixo do espelho
  for (let i = 2; i >= 0; i--) {
    const y = r * (.55 + i * .22);
    ctx.fillStyle = `rgba(${i === 0 ? "170,180,230" : "120,130,190"},.9)`;
    ctx.strokeStyle = "rgba(235,245,255,.7)"; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-r * 1.7, y); ctx.lineTo(0, y - r * .3); ctx.lineTo(r * 1.7, y); ctx.lineTo(0, y + r * .3);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // espelho dourado de hexágonos
  const ouro = ctx.createLinearGradient(0, -r * 1.1, 0, r * .5);
  ouro.addColorStop(0, "#ffe9a8"); ouro.addColorStop(1, "#d9a63a");
  ctx.fillStyle = ouro; ctx.strokeStyle = "#fff3cf"; ctx.lineWidth = 1;
  const lado = r * .36;
  [[0, 0], ...Array.from({ length: 6 }, (_, i) => [Math.cos(i * VOLTA / 6) * lado * 1.75, Math.sin(i * VOLTA / 6) * lado * 1.75])].forEach(([dx, dy]) => {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * VOLTA;
      const px = dx + Math.cos(ang) * lado;
      const py = dy - r * .3 + Math.sin(ang) * lado;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  });
  ctx.restore();
}

const FORMAS = { planeta: desenharPlaneta, asteroide: desenharAsteroide, cristal: desenharCristal, cometa: desenharCometa, satelite: desenharSatelite, ovni: desenharOvni, lua: desenharLua, "buraco-negro": desenharBuracoNegro, "buraco-branco": desenharBuracoBranco, telescopio: desenharTelescopio };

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
