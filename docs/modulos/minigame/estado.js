export const jogo = {
  fase: "parado",
  largura: 0,
  altura: 0,
  chao: 0,
  tam: 40,
  x: 0,
  y: 0,
  vy: 0,
  noChao: true,
  gravidade: 0,
  impulso: 0,
  salto: 0,
  velocidade: 0,
  distancia: 0,
  nivel: 1,
  recorde: 0,
  relogio: 0,
  explodiuEm: 0,
  clarao: -10,
  engolido: null,
  terminouEm: 0,
  obstaculos: []
};

export const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
