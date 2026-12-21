import { jogo, reduzido, guardarRecorde } from "./estado.js";
import { novoObstaculo, precisaDeNovoObstaculo, colidiu, corpoQueColidiu, puxaoDoBuracoNegro, atravessouBuracoBranco } from "./obstaculos.js";
import { limparExplosao, criarExplosao, atualizarExplosao } from "./explosao.js";
import { desenhar } from "./desenho.js";
import { ligarLaco, esquecerQuadro } from "./laco.js";
import { definirFase, avisarNivel, anunciar, mostrarDica, mostrarDistancia, mostrarBotaoPausa, mostrarFim, botaoPausa, painelFim } from "./interface.js";

const AVISO_DE_PAUSA = "Pausado. Toque ou pressione espaço ou Enter para continuar.";
const ESPERA_PARA_REINICIAR = 800;
const METROS_POR_NIVEL = 60;
const METROS_DO_ATALHO = 30;

export function saltar() {
  if (!jogo.noChao) return;
  jogo.vy = -jogo.impulso;
  jogo.noChao = false;
}

export function iniciar() {
  jogo.obstaculos = [];
  jogo.engolido = null;
  limparExplosao();
  jogo.velocidade = Math.max(240, jogo.largura * .3);
  jogo.distancia = 0;
  jogo.nivel = 1;
  jogo.y = jogo.chao - jogo.tam / 2;
  jogo.vy = 0;
  jogo.noChao = true;
  painelFim.hidden = true;
  mostrarBotaoPausa(false);
  mostrarDica("");
  definirFase("jogando");
  anunciar("Jogo iniciado.");
  saltar();
  ligarLaco();
}

export function pausar() {
  if (jogo.fase !== "jogando") return;
  definirFase("pausado");
  mostrarBotaoPausa(true);
  mostrarDica(AVISO_DE_PAUSA);
  desenhar();
}

export function continuar() {
  definirFase("jogando");
  mostrarBotaoPausa(false);
  mostrarDica("");
  esquecerQuadro();
  ligarLaco();
}

function explodir(obstaculo) {
  const corpo = corpoQueColidiu(obstaculo);
  jogo.engolido = corpo && corpo.tipo === "buraco-negro" ? { obstaculo, corpo, deX: jogo.x, deY: jogo.y } : null;
  definirFase("explodindo");
  jogo.explodiuEm = jogo.relogio;
  botaoPausa.hidden = true;
  if (!jogo.engolido) criarExplosao();
}

function terminar() {
  definirFase("fim");
  jogo.terminouEm = performance.now();
  const metros = Math.floor(jogo.distancia);
  const novoRecorde = metros > jogo.recorde;
  if (novoRecorde) { jogo.recorde = metros; guardarRecorde(metros); }
  mostrarFim(`Nível ${jogo.nivel} · ${metros} m${novoRecorde && metros > 0 ? " · novo recorde" : ""}`);
  anunciar(`Fim de jogo. Nível ${jogo.nivel}, distância: ${metros} metros.`);
  desenhar();
}

export function podeReiniciar() {
  return performance.now() - jogo.terminouEm > ESPERA_PARA_REINICIAR;
}

function atualizarJogador(dt) {
  const velocidadeBase = Math.max(240, jogo.largura * .3);
  const alvo = velocidadeBase * (1 + .14 * (jogo.nivel - 1) + .12 * Math.max(0, jogo.nivel - 9));
  jogo.velocidade += (alvo - jogo.velocidade) * Math.min(1, dt * 1.5);
  jogo.distancia += jogo.velocidade * dt / 22;
  const nivel = Math.min(20, 1 + Math.floor(jogo.distancia / METROS_POR_NIVEL));
  if (nivel !== jogo.nivel) {
    jogo.nivel = nivel;
    avisarNivel();
  }
  mostrarDistancia();
  jogo.vy += jogo.gravidade * dt;
  jogo.y += jogo.vy * dt;
  const alturaDoChao = jogo.chao - jogo.tam / 2;
  if (jogo.y >= alturaDoChao) {
    jogo.y = alturaDoChao;
    jogo.vy = 0;
    jogo.noChao = true;
  }
}

function atualizarObstaculos(dt) {
  if (precisaDeNovoObstaculo()) jogo.obstaculos.push(novoObstaculo());
  for (let i = jogo.obstaculos.length - 1; i >= 0; i--) {
    const obstaculo = jogo.obstaculos[i];
    obstaculo.x -= jogo.velocidade * dt;
    if (obstaculo.x + obstaculo.largura < -20) { jogo.obstaculos.splice(i, 1); continue; }
    if (colidiu(obstaculo)) { explodir(obstaculo); return; }
    if (atravessouBuracoBranco(obstaculo)) { atravessar(i); return; }
    jogo.vy += puxaoDoBuracoNegro(obstaculo) * dt;
  }
}

// Atravessar o buraco branco leva a mascote adiante: ganha distância e o caminho à frente fica livre.
function atravessar(posicao) {
  jogo.obstaculos.splice(posicao, 1);
  jogo.obstaculos = jogo.obstaculos.filter((obstaculo) => obstaculo.x + obstaculo.largura < jogo.x);
  jogo.distancia += METROS_DO_ATALHO;
  jogo.clarao = jogo.relogio;
  anunciar(`Buraco branco: você atravessou e avançou ${METROS_DO_ATALHO} metros.`);
}

export function atualizar(dt) {
  jogo.relogio += dt;
  if (jogo.fase === "jogando") {
    atualizarJogador(dt);
    atualizarObstaculos(dt);
  }
  atualizarExplosao(dt);
  if (jogo.fase === "explodindo" && jogo.relogio - jogo.explodiuEm > (reduzido.matches ? .25 : .9)) terminar();
}
