import { reduzido, tela, ponteiro } from "./estado.js";

const RAIO_DO_BRILHO = 140;
let estrelas = [];

export function criarEstrelas() {
  const quantidade = Math.round(Math.min(70, (tela.largura * tela.altura) / 26000));
  estrelas = [];
  for (let i = 0; i < quantidade; i++) {
    estrelas.push({
      x: Math.random() * tela.largura,
      y: Math.random() * tela.altura,
      raio: .5 + Math.random() * .9,
      base: .25 + Math.random() * .4,
      cor: Math.random() < .12 ? "255,150,200" : "190,215,255",
      fase: Math.random() * 6.28,
      aproximacao: 0
    });
  }
}

function reagirAoPonteiro(estrela) {
  const dx = estrela.x - ponteiro.x;
  const dy = estrela.y - ponteiro.y;
  const distancia = Math.sqrt(dx * dx + dy * dy);
  const alvo = distancia < RAIO_DO_BRILHO ? 1 - distancia / RAIO_DO_BRILHO : 0;
  estrela.aproximacao += (alvo - estrela.aproximacao) * .08;
  if (distancia <= 1) return { x: estrela.x, y: estrela.y };
  return {
    x: estrela.x + (dx / distancia) * estrela.aproximacao * 10,
    y: estrela.y + (dy / distancia) * estrela.aproximacao * 10
  };
}

export function desenharEstrelas(ctx, t) {
  const animar = !reduzido.matches;
  estrelas.forEach((estrela) => {
    let brilho = estrela.base + (animar ? .12 * Math.sin(t / 1800 + estrela.fase) : 0);
    let posicao = { x: estrela.x, y: estrela.y };
    if (animar && ponteiro.ativo) {
      posicao = reagirAoPonteiro(estrela);
      brilho += estrela.aproximacao * .45;
    } else if (estrela.aproximacao > .01) {
      estrela.aproximacao *= .9;
    }
    ctx.fillStyle = `rgba(${estrela.cor},${Math.min(.95, brilho).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(posicao.x, posicao.y, estrela.raio + estrela.aproximacao * .8, 0, 6.283);
    ctx.fill();
  });
  if (animar && ponteiro.ativo) desenharLuzDoPonteiro(ctx);
}

function desenharLuzDoPonteiro(ctx) {
  const luz = ctx.createRadialGradient(ponteiro.x, ponteiro.y, 0, ponteiro.x, ponteiro.y, 130);
  luz.addColorStop(0, "rgba(120,170,255,.07)");
  luz.addColorStop(1, "rgba(120,170,255,0)");
  ctx.fillStyle = luz;
  ctx.fillRect(ponteiro.x - 130, ponteiro.y - 130, 260, 260);
}
