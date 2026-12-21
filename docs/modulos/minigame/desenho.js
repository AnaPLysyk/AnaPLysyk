import { jogo, reduzido } from "./estado.js";
import { ctx } from "./interface.js";
import { desenharCenario } from "./cenario.js";
import { desenharObstaculo } from "./obstaculos.js";
import { desenharExplosao } from "./explosao.js";
import { desenharMascote, desenharSombra } from "./personagem.js";

function desenharPersonagem() {
  if (jogo.fase === "fim") return;
  if (jogo.fase !== "explodindo") {
    desenharSombra(ctx);
    const flutua = jogo.fase === "parado" && !reduzido.matches ? Math.sin(jogo.relogio * 2.2) * 3 : 0;
    desenharMascote(ctx, jogo.x, jogo.y + flutua, 1, 1);
    return;
  }
  const t = jogo.relogio - jogo.explodiuEm;
  if (reduzido.matches) desenharMascote(ctx, jogo.x, jogo.y, 1, Math.max(0, 1 - t / .25));
  else if (t < .12) desenharMascote(ctx, jogo.x, jogo.y, 1 + t * 1.5, 1 - t / .12);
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
