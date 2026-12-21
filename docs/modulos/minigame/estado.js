const CHAVE_DO_RECORDE = "jogo-recorde";

function lerRecorde() {
  try { return Number(localStorage.getItem(CHAVE_DO_RECORDE)) || 0; } catch { return 0; }
}

export function guardarRecorde(metros) {
  try { localStorage.setItem(CHAVE_DO_RECORDE, String(metros)); } catch { /* sem armazenamento: o recorde vale só até fechar a página */ }
}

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
  recorde: lerRecorde(),
  relogio: 0,
  explodiuEm: 0,
  clarao: -10,
  engolido: null,
  terminouEm: 0,
  obstaculos: []
};

export const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
