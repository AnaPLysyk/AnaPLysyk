import { jogo, reduzido } from "./estado.js";
import { ctx } from "./interface.js";
import { desenharCenario } from "./cenario.js";
import { desenharObstaculo, succaoSobreAMascote, centroDoCorpo } from "./obstaculos.js";
import { desenharExplosao } from "./explosao.js";
import { desenharMascote, desenharSombra } from "./personagem.js";

function desenharPersonagem() {
  if (jogo.fase === "fim") return;
  if (jogo.fase !== "explodindo") {
    desenharSombra(ctx);
    const flutua = jogo.fase === "parado" && !reduzido.matches ? Math.sin(jogo.relogio * 2.2) * 3 : 0;
    const succao = succaoSobreAMascote();
    if (succao.forca > 0) { desenharSugada(succao, flutua); return; }
    desenharMascote(ctx, jogo.x, jogo.y + flutua, 1, 1);
    return;
  }
  const t = jogo.relogio - jogo.explodiuEm;
  if (jogo.engolido) { desenharEngolida(t); return; }
  if (reduzido.matches) desenharMascote(ctx, jogo.x, jogo.y, 1, Math.max(0, 1 - t / .25));
  else if (t < .12) desenharMascote(ctx, jogo.x, jogo.y, 1 + t * 1.5, 1 - t / .12);
}

// Perto de um buraco negro a mascote é esticada e arrastada na direção dele, com fios de luz sendo puxados.
function desenharSugada({ forca, dx, dy }, flutua) {
  const distancia = Math.hypot(dx, dy) || 1;
  const angulo = Math.atan2(dy, dx);
  const arrasto = Math.min(distancia * .3, forca * jogo.tam * .9);
  const x = jogo.x + (dx / distancia) * arrasto;
  const y = jogo.y + flutua + (dy / distancia) * arrasto;
  for (let i = 0; i < 9; i++) {
    const t = (jogo.relogio * 1.6 + i / 9) % 1;
    ctx.fillStyle = `rgba(255,210,160,${(forca * .8 * (1 - t)).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(x + (dx / distancia) * t * distancia * .6, y + (dy / distancia) * t * distancia * .6, 2.2, 0, 6.283); ctx.fill();
  }
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angulo); ctx.scale(1 + forca * 1.1, 1 - forca * .45); ctx.rotate(-angulo); ctx.translate(-x, -y);
  desenharMascote(ctx, x, y, 1 - forca * .15, 1);
  ctx.restore();
}

// Engolida pelo buraco negro: a mascote gira em espiral para o centro, encolhendo até sumir.
function desenharEngolida(t) {
  const { obstaculo, corpo, deX, deY } = jogo.engolido;
  const progresso = Math.min(1, t / (reduzido.matches ? .25 : .6));
  const centro = centroDoCorpo(obstaculo, corpo);
  const raio = (1 - progresso) * Math.hypot(deX - centro.x, deY - centro.y);
  const angulo = Math.atan2(deY - centro.y, deX - centro.x) + progresso * 7;
  const x = centro.x + Math.cos(angulo) * raio;
  const y = centro.y + Math.sin(angulo) * raio * .7;
  if (progresso < 1) desenharMascote(ctx, x, y, 1 - progresso * .85, 1 - progresso * .6);
}

export function desenhar() {
  ctx.clearRect(0, 0, jogo.largura, jogo.altura);
  desenharCenario(ctx, jogo.fase === "jogando" || jogo.fase === "pausado");
  jogo.obstaculos.forEach((obstaculo) => desenharObstaculo(ctx, obstaculo));
  desenharPersonagem();
  desenharExplosao(ctx);
  desenharClarao();
}

// Clarão rápido ao atravessar um buraco branco.
function desenharClarao() {
  const idade = jogo.relogio - jogo.clarao;
  if (idade > .45 || reduzido.matches) return;
  ctx.fillStyle = `rgba(235,245,255,${(.55 * (1 - idade / .45)).toFixed(2)})`;
  ctx.fillRect(0, 0, jogo.largura, jogo.altura);
}
