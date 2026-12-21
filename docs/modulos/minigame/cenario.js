import { AZUL } from "./cores.js";
import { jogo } from "./estado.js";

const FAIXAS = [
  { profundidade: 0, escala: .6, transparencia: .5 },
  { profundidade: .42, escala: .95, transparencia: .3 },
  { profundidade: .85, escala: 1.4, transparencia: .18 }
];

function desenharFaixa(ctx, faixa, andando) {
  const area = jogo.altura - jogo.chao - 8;
  const y = jogo.chao + 3 + area * faixa.profundidade;
  const linha = ctx.createLinearGradient(0, 0, jogo.largura, 0);
  linha.addColorStop(0, `rgba(${AZUL},0)`);
  linha.addColorStop(.5, `rgba(${AZUL},${faixa.transparencia})`);
  linha.addColorStop(1, `rgba(${AZUL},0)`);
  ctx.strokeStyle = linha;
  ctx.lineWidth = 1.5 * faixa.escala;
  ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(jogo.largura, y); ctx.stroke();

  const passo = 70 * faixa.escala;
  const deslocamento = andando ? (jogo.distancia * 22 * faixa.escala) % passo : 0;
  ctx.fillStyle = `rgba(${AZUL},${faixa.transparencia * .6})`;
  for (let x = -passo; x < jogo.largura + passo; x += passo) {
    ctx.fillRect(x - deslocamento, y + 7 * faixa.escala, 18 * faixa.escala, 1.5 * faixa.escala);
  }
}

export function desenharCenario(ctx, andando) {
  FAIXAS.forEach((faixa) => desenharFaixa(ctx, faixa, andando));
}
