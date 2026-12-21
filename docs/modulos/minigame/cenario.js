import { AZUL, VOLTA } from "./cores.js";
import { jogo } from "./estado.js";

const PASSO_DAS_MARCAS = 70;
let estrelas = [];

export function criarEstrelas() {
  estrelas = [];
  const quantidade = Math.round(jogo.largura / 45);
  for (let i = 0; i < quantidade; i++) {
    estrelas.push({ x: Math.random() * jogo.largura, y: Math.random() * jogo.chao * .9, raio: .5 + Math.random() * .8, brilho: .2 + Math.random() * .5 });
  }
}

export function moverEstrelas(dt, ritmo) {
  estrelas.forEach((estrela) => {
    estrela.x -= ritmo * estrela.brilho * .12 * dt * 6;
    if (estrela.x < -4) estrela.x = jogo.largura + 4;
  });
}

export function desenharCenario(ctx, andando) {
  estrelas.forEach((estrela) => {
    ctx.fillStyle = `rgba(190,215,255,${(.25 + estrela.brilho * .5).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(estrela.x, estrela.y, estrela.raio, 0, VOLTA); ctx.fill();
  });
  const linha = ctx.createLinearGradient(0, 0, jogo.largura, 0);
  linha.addColorStop(0, `rgba(${AZUL},0)`);
  linha.addColorStop(.5, `rgba(${AZUL},.55)`);
  linha.addColorStop(1, `rgba(${AZUL},0)`);
  ctx.strokeStyle = linha; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, jogo.chao + 3); ctx.lineTo(jogo.largura, jogo.chao + 3); ctx.stroke();
  ctx.fillStyle = `rgba(${AZUL},.28)`;
  const deslocamento = andando ? (jogo.distancia * 22) % PASSO_DAS_MARCAS : 0;
  for (let x = -PASSO_DAS_MARCAS; x < jogo.largura + PASSO_DAS_MARCAS; x += PASSO_DAS_MARCAS) ctx.fillRect(x - deslocamento, jogo.chao + 12, 18, 1.5);
}
