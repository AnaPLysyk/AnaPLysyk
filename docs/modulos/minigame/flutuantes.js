import { AZUL, ROSA, VIOLETA, BRANCO, VOLTA } from "./cores.js";
import { jogo, reduzido } from "./estado.js";

const CAMADAS = [
  { nome: "alta", topo: .04, base: .26, vento: .07, tamanho: .04, transparencia: .6, por: 170 },
  { nome: "media", topo: .3, base: .56, vento: .16, tamanho: .055, transparencia: .5, por: 230 },
  { nome: "chao", topo: 0, base: 1, vento: .34, tamanho: .08, transparencia: .4, por: 300 }
];
const TIPOS = ["estrela", "lua", "planeta", "satelite", "cometa", "cristal"];
const VELOCIDADE_PARADO = 60;
let flutuantes = [];
let medidoPara = 0;

function alturaSorteada(camada) {
  if (camada.nome === "chao") return jogo.chao + 14 + Math.random() * Math.max(10, jogo.altura - jogo.chao - 36);
  return jogo.altura * (camada.topo + Math.random() * (camada.base - camada.topo));
}

function novoFlutuante(camada, x) {
  const tipo = TIPOS[Math.floor(Math.random() * TIPOS.length)];
  const tamanho = jogo.altura * camada.tamanho * (.7 + Math.random() * .7);
  return { camada, tipo, x, y: alturaSorteada(camada), tamanho, giro: Math.random() * 6.28, cor: [AZUL, ROSA, VIOLETA, BRANCO][Math.floor(Math.random() * 4)] };
}

function povoar() {
  flutuantes = [];
  CAMADAS.forEach((camada) => {
    const quantidade = Math.max(2, Math.round(jogo.largura / camada.por));
    for (let i = 0; i < quantidade; i++) flutuantes.push(novoFlutuante(camada, Math.random() * jogo.largura));
  });
  medidoPara = jogo.largura * 1000 + jogo.altura;
}

export function atualizarFlutuantes(dt) {
  if (!jogo.largura) return;
  if (medidoPara !== jogo.largura * 1000 + jogo.altura) povoar();
  if (reduzido.matches) return;
  const base = jogo.fase === "jogando" ? jogo.velocidade : VELOCIDADE_PARADO;
  flutuantes.forEach((coisa, i) => {
    coisa.x -= base * coisa.camada.vento * dt;
    coisa.giro += dt * .4;
    if (coisa.x < -coisa.tamanho * 4) flutuantes[i] = novoFlutuante(coisa.camada, jogo.largura + coisa.tamanho * 2);
  });
}

function brilho(ctx, r) {
  ctx.beginPath();
  ctx.moveTo(0, -r); ctx.quadraticCurveTo(0, 0, r, 0); ctx.quadraticCurveTo(0, 0, 0, r);
  ctx.quadraticCurveTo(0, 0, -r, 0); ctx.quadraticCurveTo(0, 0, 0, -r);
  ctx.fill();
}

function lua(ctx, r) {
  ctx.beginPath(); ctx.arc(0, 0, r, 0, VOLTA); ctx.fill();
  ctx.fillStyle = "rgba(5,8,20,.55)";
  ctx.beginPath(); ctx.arc(-r * .3, -r * .2, r * .25, 0, VOLTA); ctx.fill();
  ctx.beginPath(); ctx.arc(r * .35, r * .3, r * .17, 0, VOLTA); ctx.fill();
}

function planeta(ctx, r, cor) {
  ctx.beginPath(); ctx.arc(0, 0, r, 0, VOLTA); ctx.fill();
  ctx.strokeStyle = `rgba(${cor},.9)`; ctx.lineWidth = Math.max(1, r * .12);
  ctx.beginPath(); ctx.ellipse(0, 0, r * 1.7, r * .4, -.35, 0, VOLTA); ctx.stroke();
}

function satelite(ctx, r) {
  ctx.fillRect(-r * .35, -r * .35, r * .7, r * .7);
  ctx.fillRect(-r * 1.5, -r * .18, r * .95, r * .36);
  ctx.fillRect(r * .55, -r * .18, r * .95, r * .36);
}

function cometa(ctx, r, cor) {
  const cauda = ctx.createLinearGradient(0, 0, r * 6, 0);
  cauda.addColorStop(0, `rgba(${cor},.8)`);
  cauda.addColorStop(1, `rgba(${cor},0)`);
  ctx.fillStyle = cauda;
  ctx.beginPath(); ctx.moveTo(0, -r * .6); ctx.lineTo(r * 6, 0); ctx.lineTo(0, r * .6); ctx.fill();
  ctx.fillStyle = `rgba(${cor},1)`;
  ctx.beginPath(); ctx.arc(0, 0, r * .6, 0, VOLTA); ctx.fill();
}

function cristal(ctx, r) {
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.2); ctx.lineTo(r * .7, 0); ctx.lineTo(0, r * 1.2); ctx.lineTo(-r * .7, 0);
  ctx.closePath(); ctx.fill();
}

function desenharUm(ctx, coisa) {
  const r = coisa.tamanho;
  ctx.save();
  ctx.translate(coisa.x, coisa.y);
  ctx.globalAlpha = coisa.camada.transparencia;
  ctx.fillStyle = `rgba(${coisa.cor},1)`;
  if (coisa.tipo === "estrela") brilho(ctx, r);
  else if (coisa.tipo === "lua") { ctx.rotate(coisa.giro * .3); lua(ctx, r); }
  else if (coisa.tipo === "planeta") planeta(ctx, r, coisa.cor);
  else if (coisa.tipo === "satelite") { ctx.rotate(coisa.giro * .5); satelite(ctx, r); }
  else if (coisa.tipo === "cometa") { ctx.rotate(-.25); cometa(ctx, r, coisa.cor); }
  else { ctx.rotate(coisa.giro); cristal(ctx, r); }
  ctx.restore();
}

export function desenharFlutuantes(ctx) {
  if (jogo.largura && medidoPara !== jogo.largura * 1000 + jogo.altura) povoar();
  flutuantes.forEach((coisa) => desenharUm(ctx, coisa));
}
