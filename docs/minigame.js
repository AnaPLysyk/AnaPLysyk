// Minigame espacial opcional: o mascote do Prumo corre pelo horizonte e salta asteroides e mini planetas.
// Inspirado nos jogos de "runner" minimalistas. JavaScript puro, sem dependências e sem guardar nada.
(function () {
  "use strict";
  var area = document.getElementById("jogo-area");
  var tela = document.getElementById("jogo-tela");
  if (!area || !tela || !tela.getContext) return;

  var ctx = tela.getContext("2d");
  var placar = document.getElementById("jogo-placar");
  var dica = document.getElementById("jogo-dica");
  var botaoPausa = document.getElementById("jogo-pausa");
  var painelFim = document.getElementById("jogo-fim");
  var textoFim = document.getElementById("jogo-resultado");
  var botaoReiniciar = document.getElementById("jogo-reiniciar");
  var status = document.getElementById("jogo-status");
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)");

  var AZUL = "140,196,255", ROSA = "255,122,185", VIOLETA = "138,77,255";
  var mascote = new Image();
  mascote.src = "img/mascote.webp";

  var estado = "parado"; // parado | jogando | pausado | explodindo | fim
  var largura = 0, altura = 0, escala = 1;
  var chao = 0, tam = 40, x = 0;
  var y = 0, vy = 0, noChao = true;
  var velocidade = 0, distancia = 0, recorde = 0;
  var gravidade = 0, impulso = 0;
  var obstaculos = [], estrelas = [], particulas = [], aneis = [];
  var ultimoQuadro = 0, relogio = 0, visivel = false, fimEm = 0, fimTempo = 0, quadroPedido = 0;

  function medir() {
    escala = Math.min(window.devicePixelRatio || 1, 2);
    largura = area.clientWidth;
    altura = area.clientHeight;
    tela.width = Math.round(largura * escala);
    tela.height = Math.round(altura * escala);
    tela.style.width = largura + "px";
    tela.style.height = altura + "px";
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
    chao = altura * .78;
    tam = Math.max(34, Math.min(52, altura * .27));
    x = Math.max(44, largura * .13);
    gravidade = altura * 14;
    impulso = Math.sqrt(2 * gravidade * altura * .5); // o salto sobe metade da altura da faixa
    if (noChao) y = chao - tam / 2;
    estrelas = [];
    for (var i = 0; i < Math.round(largura / 45); i++) {
      estrelas.push({ x: Math.random() * largura, y: Math.random() * chao * .9, r: .5 + Math.random() * .8, p: .2 + Math.random() * .5 });
    }
  }

  /* ---------- Obstáculos ---------- */
  function novoCirculo(tipo, dx, r) {
    var pontos = [], n = 8;
    for (var i = 0; i < n; i++) pontos.push(.82 + Math.random() * .3);
    return { tipo: tipo, dx: dx, r: r, pontos: pontos, giro: Math.random() * 6.28, cor: Math.random() < .5 ? AZUL : ROSA };
  }
  function novoObstaculo() {
    var sorte = Math.random(), r = altura * .09, circulos;
    if (sorte < .35) circulos = [novoCirculo("asteroide", 0, r)];
    else if (sorte < .6) circulos = [novoCirculo("asteroide", 0, r * 1.45)];
    else if (sorte < .8) circulos = [novoCirculo("planeta", 0, r * 1.15)];
    else circulos = [novoCirculo("asteroide", 0, r * .9), novoCirculo("asteroide", r * 2.1, r * .75)];
    var ultimo = circulos[circulos.length - 1];
    return { x: largura + 40, circulos: circulos, largura: ultimo.dx + ultimo.r * 2 };
  }
  function distanciaMinima() { return velocidade * (2 * impulso / gravidade) * 1.35 + tam * 2.4; }

  /* ---------- Controle do jogo ---------- */
  // data-estado ajuda o estilo e os testes a saberem em que fase o jogo está
  function definir(novo) { estado = novo; area.dataset.estado = novo; }
  function anunciar(texto) { status.textContent = texto; }
  function mostrarDica(texto) { dica.textContent = texto; dica.hidden = !texto; }

  function iniciar() {
    obstaculos = []; particulas = []; aneis = [];
    velocidade = Math.max(240, largura * .3); distancia = 0;
    y = chao - tam / 2; vy = 0; noChao = true;
    painelFim.hidden = true; botaoPausa.hidden = false;
    botaoPausa.setAttribute("aria-label", "Pausar");
    mostrarDica("");
    definir("jogando");
    anunciar("Jogo iniciado.");
    saltar();
    ligarLaco();
  }
  function saltar() {
    if (!noChao) return;
    vy = -impulso; noChao = false;
  }
  function pausar(motivo) {
    if (estado !== "jogando") return;
    definir("pausado");
    botaoPausa.setAttribute("aria-label", "Continuar");
    botaoPausa.classList.add("pausado");
    mostrarDica(motivo || "Pausado. Toque ou pressione espaço para continuar.");
    desenhar();
  }
  function continuar() {
    definir("jogando");
    botaoPausa.setAttribute("aria-label", "Pausar");
    botaoPausa.classList.remove("pausado");
    mostrarDica("");
    ultimoQuadro = 0;
    ligarLaco();
  }
  function explodir() {
    definir("explodindo"); fimEm = relogio;
    botaoPausa.hidden = true;
    var n = reduzido.matches ? 0 : 38;
    for (var i = 0; i < n; i++) {
      var ang = Math.random() * 6.283, v = 60 + Math.random() * 220;
      var cores = [AZUL, ROSA, VIOLETA, "235,245,255"];
      particulas.push({ x: x + (Math.random() - .5) * tam * .5, y: y + (Math.random() - .5) * tam * .5,
        vx: Math.cos(ang) * v - velocidade * .2, vy: Math.sin(ang) * v - 40, r: 1.2 + Math.random() * 2.6,
        cor: cores[i % cores.length], vida: 1 });
    }
    if (!reduzido.matches) { aneis.push({ r: tam * .3, vida: 1, cor: ROSA }, { r: tam * .1, vida: 1, cor: AZUL }); }
  }
  function terminar() {
    definir("fim"); fimTempo = performance.now();
    var metros = Math.floor(distancia);
    var novoRecorde = metros > recorde;
    if (novoRecorde) recorde = metros;
    textoFim.textContent = metros + " m" + (novoRecorde && metros > 0 ? " · novo recorde" : "");
    painelFim.hidden = false;
    anunciar("Fim de jogo. Distância: " + metros + " metros.");
    botaoReiniciar.focus({ preventScroll: true });
    desenhar();
  }

  /* ---------- Atualização e desenho ---------- */
  function atualizar(dt) {
    relogio += dt;
    if (estado === "jogando") {
      velocidade = Math.min(velocidade + dt * 9, largura * .75 + 120);
      distancia += velocidade * dt / 22;
      placar.textContent = Math.floor(distancia) + " m";
      vy += gravidade * dt; y += vy * dt;
      if (y >= chao - tam / 2) { y = chao - tam / 2; vy = 0; noChao = true; }
      var ultimo = obstaculos[obstaculos.length - 1];
      if (!ultimo || ultimo.x + ultimo.largura < largura - (distanciaMinima() + Math.random() * velocidade * .35)) obstaculos.push(novoObstaculo());
      for (var i = obstaculos.length - 1; i >= 0; i--) {
        var o = obstaculos[i]; o.x -= velocidade * dt;
        if (o.x + o.largura < -20) { obstaculos.splice(i, 1); continue; }
        for (var k = 0; k < o.circulos.length; k++) {
          var c = o.circulos[k], cx = o.x + c.dx + c.r, cy = chao - c.r * .85;
          var ddx = cx - x, ddy = cy - y, raios = c.r * .8 + tam * .36;
          if (ddx * ddx + ddy * ddy < raios * raios) { explodir(); break; }
        }
        if (estado !== "jogando") break;
      }
    }
    if (!reduzido.matches || estado === "jogando") {
      var ritmo = estado === "jogando" ? velocidade : 28;
      for (var s = 0; s < estrelas.length; s++) { estrelas[s].x -= ritmo * estrelas[s].p * .12 * dt * 6; if (estrelas[s].x < -4) estrelas[s].x = largura + 4; }
    }
    for (var p = particulas.length - 1; p >= 0; p--) {
      var q = particulas[p]; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += gravidade * .25 * dt; q.vida -= dt * 1.1;
      if (q.vida <= 0) particulas.splice(p, 1);
    }
    for (var a = aneis.length - 1; a >= 0; a--) { aneis[a].r += 170 * dt; aneis[a].vida -= dt * 1.6; if (aneis[a].vida <= 0) aneis.splice(a, 1); }
    if (estado === "explodindo" && relogio - fimEm > (reduzido.matches ? .25 : .9)) terminar();
  }

  function poligono(c, cx, cy) {
    ctx.beginPath();
    for (var i = 0; i < c.pontos.length; i++) {
      var ang = c.giro + (i / c.pontos.length) * 6.283, rr = c.r * c.pontos[i];
      var px = cx + Math.cos(ang) * rr, py = cy + Math.sin(ang) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
  function desenharObstaculo(o) {
    for (var k = 0; k < o.circulos.length; k++) {
      var c = o.circulos[k], cx = o.x + c.dx + c.r, cy = chao - c.r * .85;
      if (c.tipo === "planeta") {
        var g = ctx.createRadialGradient(cx - c.r * .3, cy - c.r * .3, c.r * .1, cx, cy, c.r);
        g.addColorStop(0, "rgba(" + c.cor + ",.95)"); g.addColorStop(1, "rgba(" + VIOLETA + ",.85)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, c.r, 0, 6.283); ctx.fill();
        ctx.strokeStyle = "rgba(235,245,255,.55)"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(cx, cy, c.r * 1.55, c.r * .38, -.35, 0, 6.283); ctx.stroke();
      } else {
        poligono(c, cx, cy);
        var gr = ctx.createLinearGradient(cx - c.r, cy - c.r, cx + c.r, cy + c.r);
        gr.addColorStop(0, "#39405f"); gr.addColorStop(1, "#161b2e");
        ctx.fillStyle = gr; ctx.fill();
        ctx.strokeStyle = "rgba(" + AZUL + ",.45)"; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = "rgba(10,14,26,.45)";
        ctx.beginPath(); ctx.arc(cx - c.r * .25, cy - c.r * .1, c.r * .2, 0, 6.283); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + c.r * .3, cy + c.r * .3, c.r * .13, 0, 6.283); ctx.fill();
      }
    }
  }
  function desenharMascote(px, py, escalaMascote, alfa) {
    ctx.save();
    ctx.globalAlpha = alfa;
    ctx.translate(px, py);
    ctx.rotate(Math.max(-.3, Math.min(.3, vy / (impulso * 3))));
    var d = tam * escalaMascote;
    if (mascote.complete && mascote.naturalWidth) ctx.drawImage(mascote, -d / 2, -d / 2, d, d);
    else { ctx.fillStyle = "rgba(" + AZUL + ",.9)"; ctx.beginPath(); ctx.arc(0, 0, d / 2, 0, 6.283); ctx.fill(); }
    ctx.restore();
  }
  function desenhar() {
    ctx.clearRect(0, 0, largura, altura);
    for (var s = 0; s < estrelas.length; s++) {
      ctx.fillStyle = "rgba(190,215,255," + (.25 + estrelas[s].p * .5).toFixed(2) + ")";
      ctx.beginPath(); ctx.arc(estrelas[s].x, estrelas[s].y, estrelas[s].r, 0, 6.283); ctx.fill();
    }
    var linha = ctx.createLinearGradient(0, 0, largura, 0);
    linha.addColorStop(0, "rgba(" + AZUL + ",0)"); linha.addColorStop(.5, "rgba(" + AZUL + ",.55)"); linha.addColorStop(1, "rgba(" + AZUL + ",0)");
    ctx.strokeStyle = linha; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, chao + 3); ctx.lineTo(largura, chao + 3); ctx.stroke();
    // marcas no chão que passam, para dar a sensação de velocidade
    ctx.fillStyle = "rgba(" + AZUL + ",.28)";
    var passo = 70, deslocamento = (estado === "jogando" || estado === "pausado") ? (distancia * 22) % passo : 0;
    for (var m = -passo; m < largura + passo; m += passo) ctx.fillRect(m - deslocamento, chao + 12, 18, 1.5);
    for (var i = 0; i < obstaculos.length; i++) desenharObstaculo(obstaculos[i]);
    if (estado !== "explodindo" && estado !== "fim") {
      var altitude = Math.max(0, (chao - tam / 2) - y);
      var sombra = Math.max(.15, 1 - altitude / (altura * .6));
      ctx.fillStyle = "rgba(0,0,0," + (.35 * sombra).toFixed(2) + ")";
      ctx.beginPath(); ctx.ellipse(x, chao + 3, tam * .42 * sombra, 3.5 * sombra, 0, 0, 6.283); ctx.fill();
      var flutua = (estado === "parado" && !reduzido.matches) ? Math.sin(relogio * 2.2) * 3 : 0;
      desenharMascote(x, y + flutua, 1, 1);
    } else if (estado === "explodindo") {
      var t = relogio - fimEm;
      if (t < .12 && !reduzido.matches) desenharMascote(x, y, 1 + t * 1.5, 1 - t / .12);
      else if (reduzido.matches) desenharMascote(x, y, 1, Math.max(0, 1 - t / .25));
    }
    for (var a = 0; a < aneis.length; a++) {
      ctx.strokeStyle = "rgba(" + aneis[a].cor + "," + Math.max(0, aneis[a].vida * .6).toFixed(2) + ")"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x, y, aneis[a].r, 0, 6.283); ctx.stroke();
    }
    for (var p = 0; p < particulas.length; p++) {
      var q = particulas[p];
      ctx.fillStyle = "rgba(" + q.cor + "," + Math.max(0, q.vida).toFixed(2) + ")";
      ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.283); ctx.fill();
    }
  }

  /* ---------- Laço de animação: só roda quando há o que animar e a faixa está à vista ---------- */
  function precisaAnimar() {
    if (!visivel || document.hidden) return false;
    if (estado === "jogando" || estado === "explodindo") return true;
    return estado === "parado" && !reduzido.matches;
  }
  function quadro(agora) {
    quadroPedido = 0;
    var dt = ultimoQuadro ? Math.min(.032, (agora - ultimoQuadro) / 1000) : 0;
    ultimoQuadro = agora;
    atualizar(dt);
    desenhar();
    if (precisaAnimar()) quadroPedido = requestAnimationFrame(quadro); else ultimoQuadro = 0;
  }
  function ligarLaco() { if (!quadroPedido && precisaAnimar()) quadroPedido = requestAnimationFrame(quadro); }

  /* ---------- Entradas: clique, toque e teclado ---------- */
  function acao() {
    if (estado === "parado") iniciar();
    else if (estado === "jogando") saltar();
    else if (estado === "pausado") continuar();
    else if (estado === "fim" && performance.now() - fimTempo > 800) iniciar();
  }
  // Mouse reage ao apertar; toque reage ao soltar, para a faixa não atrapalhar a rolagem da página.
  area.addEventListener("pointerdown", function (e) {
    if (e.target.closest("button")) return;
    if (e.pointerType === "mouse") acao();
  });
  area.addEventListener("pointerup", function (e) {
    if (e.target.closest("button")) return;
    if (e.pointerType !== "mouse") acao();
  });
  document.addEventListener("keydown", function (e) {
    var teclaDeSalto = e.key === " " || e.code === "Space" || e.key === "ArrowUp";
    var focoNaFaixa = area.contains(document.activeElement);
    if (e.key === "Escape" && estado === "jogando") { pausar(); return; }
    if (!teclaDeSalto || e.repeat) return;
    // fora da faixa e sem jogo em andamento, a barra de espaço continua rolando a página
    if (estado !== "jogando" && !focoNaFaixa) return;
    if (document.activeElement && document.activeElement.closest && document.activeElement.closest("button") && estado !== "jogando") return;
    e.preventDefault();
    acao();
  });
  botaoPausa.addEventListener("click", function () { if (estado === "jogando") pausar(); else if (estado === "pausado") continuar(); });
  botaoReiniciar.addEventListener("click", function () { iniciar(); });

  /* ---------- Integração com a página ---------- */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (itens) {
      visivel = itens[0].isIntersecting;
      if (!visivel && estado === "jogando") pausar("Pausado. Toque ou pressione espaço para continuar.");
      if (visivel) ligarLaco();
    }, { threshold: .35 }).observe(area);
  } else { visivel = true; }
  document.addEventListener("visibilitychange", function () { if (document.hidden && estado === "jogando") pausar(); else ligarLaco(); });
  window.addEventListener("resize", function () { medir(); desenhar(); });
  if (reduzido.addEventListener) reduzido.addEventListener("change", function () { desenhar(); ligarLaco(); });
  mascote.addEventListener("load", desenhar);

  medir();
  area.dataset.estado = estado;
  y = chao - tam / 2;
  mostrarDica("Toque, clique ou pressione espaço para jogar");
  desenhar();
  ligarLaco();
})();
