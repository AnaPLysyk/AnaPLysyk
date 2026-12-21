import { AZUL, ROSA, VIOLETA, BRANCO, VOLTA } from "./cores.js";
import { jogo, reduzido } from "./estado.js";

const particulas = [];
const aneis = [];

export function limparExplosao() {
  particulas.length = 0;
  aneis.length = 0;
}

export function criarExplosao() {
  if (reduzido.matches) return;
  const cores = [AZUL, ROSA, VIOLETA, BRANCO];
  for (let i = 0; i < 38; i++) {
    const angulo = Math.random() * VOLTA;
    const forca = 60 + Math.random() * 220;
    particulas.push({
      x: jogo.x + (Math.random() - .5) * jogo.tam * .5,
      y: jogo.y + (Math.random() - .5) * jogo.tam * .5,
      vx: Math.cos(angulo) * forca - jogo.velocidade * .2,
      vy: Math.sin(angulo) * forca - 40,
      raio: 1.2 + Math.random() * 2.6,
      cor: cores[i % cores.length],
      vida: 1
    });
  }
  aneis.push({ raio: jogo.tam * .3, vida: 1, cor: ROSA }, { raio: jogo.tam * .1, vida: 1, cor: AZUL });
}

export function atualizarExplosao(dt) {
  for (let i = particulas.length - 1; i >= 0; i--) {
    const p = particulas[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += jogo.gravidade * .25 * dt;
    p.vida -= dt * 1.1;
    if (p.vida <= 0) particulas.splice(i, 1);
  }
  for (let i = aneis.length - 1; i >= 0; i--) {
    aneis[i].raio += 170 * dt;
    aneis[i].vida -= dt * 1.6;
    if (aneis[i].vida <= 0) aneis.splice(i, 1);
  }
}

export function desenharExplosao(ctx) {
  aneis.forEach((anel) => {
    ctx.strokeStyle = `rgba(${anel.cor},${Math.max(0, anel.vida * .6).toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(jogo.x, jogo.y, anel.raio, 0, VOLTA); ctx.stroke();
  });
  particulas.forEach((p) => {
    ctx.fillStyle = `rgba(${p.cor},${Math.max(0, p.vida).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.raio, 0, VOLTA); ctx.fill();
  });
}
