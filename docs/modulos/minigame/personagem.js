import { AZUL, VOLTA } from "./cores.js";
import { jogo } from "./estado.js";

const imagem = new Image();
imagem.src = "img/mascote.webp";

export function aoCarregarMascote(funcao) {
  imagem.addEventListener("load", funcao);
}

export function desenharMascote(ctx, x, y, escala, transparencia) {
  ctx.save();
  ctx.globalAlpha = transparencia;
  ctx.translate(x, y);
  ctx.rotate(Math.max(-.3, Math.min(.3, jogo.vy / (jogo.impulso * 3))));
  const lado = jogo.tam * escala;
  if (imagem.complete && imagem.naturalWidth) {
    ctx.drawImage(imagem, -lado / 2, -lado / 2, lado, lado);
  } else {
    ctx.fillStyle = `rgba(${AZUL},.9)`;
    ctx.beginPath(); ctx.arc(0, 0, lado / 2, 0, VOLTA); ctx.fill();
  }
  ctx.restore();
}

export function desenharSombra(ctx) {
  const altitude = Math.max(0, (jogo.chao - jogo.tam / 2) - jogo.y);
  const fator = Math.max(.15, 1 - altitude / (jogo.altura * .6));
  ctx.fillStyle = `rgba(0,0,0,${(.35 * fator).toFixed(2)})`;
  ctx.beginPath(); ctx.ellipse(jogo.x, jogo.chao + 3, jogo.tam * .42 * fator, 3.5 * fator, 0, 0, VOLTA); ctx.fill();
}
