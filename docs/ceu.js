// Céu de fundo: poucas estrelas pequenas, cometas sutis e um brilho leve perto do mouse.
// Sem linhas ligando estrelas. Pausa com a aba oculta e fica parado com "reduzir movimento".
(function () {
  "use strict";
  var tela = document.getElementById("ceu");
  if (!tela || !tela.getContext) return;
  var ctx = tela.getContext("2d");
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
  var estrelas = [];
  var cometas = [];
  var largura = 0, altura = 0, escala = 1;
  var ponteiro = { x: -999, y: -999, ativo: false };
  var rodando = false;
  var proximoCometa = 2500;

  function medir() {
    escala = Math.min(window.devicePixelRatio || 1, 2);
    largura = window.innerWidth;
    altura = window.innerHeight;
    tela.width = largura * escala;
    tela.height = altura * escala;
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
    // poucas estrelas, bem espalhadas: uma a cada ~26 mil px², no máximo 70
    var quantidade = Math.round(Math.min(70, (largura * altura) / 26000));
    estrelas = [];
    for (var i = 0; i < quantidade; i++) {
      estrelas.push({
        x: Math.random() * largura, y: Math.random() * altura,
        r: .5 + Math.random() * .9,
        base: .25 + Math.random() * .4,
        cor: Math.random() < .12 ? "255,150,200" : "190,215,255",
        fase: Math.random() * 6.28, desloc: 0, dx: 0, dy: 0
      });
    }
  }

  function desenharEstrelas(t) {
    var animar = !reduzido.matches;
    for (var i = 0; i < estrelas.length; i++) {
      var e = estrelas[i];
      var brilho = e.base + (animar ? .12 * Math.sin(t / 1800 + e.fase) : 0);
      var x = e.x, y = e.y;
      if (animar && ponteiro.ativo) {
        // perto do mouse a estrela acende e se afasta só um pouco
        var dx = e.x - ponteiro.x, dy = e.y - ponteiro.y, d = Math.sqrt(dx * dx + dy * dy);
        var alvo = d < 140 ? 1 - d / 140 : 0;
        e.desloc += (alvo - e.desloc) * .08;
        if (d > 1) { x += (dx / d) * e.desloc * 10; y += (dy / d) * e.desloc * 10; }
        brilho += e.desloc * .45;
      } else if (e.desloc > .01) {
        e.desloc *= .9;
      }
      ctx.fillStyle = "rgba(" + e.cor + "," + Math.min(.95, brilho).toFixed(2) + ")";
      ctx.beginPath(); ctx.arc(x, y, e.r + e.desloc * .8, 0, 6.283); ctx.fill();
    }
    if (animar && ponteiro.ativo) {
      var luz = ctx.createRadialGradient(ponteiro.x, ponteiro.y, 0, ponteiro.x, ponteiro.y, 130);
      luz.addColorStop(0, "rgba(120,170,255,.07)");
      luz.addColorStop(1, "rgba(120,170,255,0)");
      ctx.fillStyle = luz;
      ctx.fillRect(ponteiro.x - 130, ponteiro.y - 130, 260, 260);
    }
  }

  // Cometa: um risco de luz com cauda longa que atravessa a tela na diagonal, devagar e fraco.
  function novoCometa() {
    var desdeEsquerda = Math.random() < .5;
    var angulo = (.3 + Math.random() * .25);
    return {
      x: desdeEsquerda ? -120 : largura + 120,
      y: Math.random() * altura * .6,
      vx: (desdeEsquerda ? 1 : -1) * (2.2 + Math.random() * 1.6),
      vy: Math.sin(angulo) * (2.2 + Math.random() * 1),
      cauda: 140 + Math.random() * 120,
      cor: Math.random() < .25 ? "255,150,200" : "170,205,255"
    };
  }

  function desenharCometas(t) {
    if (!reduzido.matches && t > proximoCometa && cometas.length < 2) {
      cometas.push(novoCometa());
      proximoCometa = t + 5000 + Math.random() * 5000;
    }
    for (var i = cometas.length - 1; i >= 0; i--) {
      var c = cometas[i];
      c.x += c.vx; c.y += c.vy;
      var norma = Math.sqrt(c.vx * c.vx + c.vy * c.vy);
      var tx = c.x - (c.vx / norma) * c.cauda, ty = c.y - (c.vy / norma) * c.cauda;
      var g = ctx.createLinearGradient(c.x, c.y, tx, ty);
      g.addColorStop(0, "rgba(" + c.cor + ",.55)");
      g.addColorStop(1, "rgba(" + c.cor + ",0)");
      ctx.strokeStyle = g; ctx.lineWidth = 1.3; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(tx, ty); ctx.stroke();
      var cabeca = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 7);
      cabeca.addColorStop(0, "rgba(235,245,255,.75)");
      cabeca.addColorStop(1, "rgba(" + c.cor + ",0)");
      ctx.fillStyle = cabeca; ctx.fillRect(c.x - 7, c.y - 7, 14, 14);
      if (c.x < -400 || c.x > largura + 400 || c.y > altura + 200) cometas.splice(i, 1);
    }
  }

  function desenhar(t) {
    ctx.clearRect(0, 0, largura, altura);
    desenharEstrelas(t);
    desenharCometas(t);
  }

  function quadro(t) {
    if (!rodando) return;
    desenhar(t);
    requestAnimationFrame(quadro);
  }
  function iniciar() {
    if (rodando || reduzido.matches || document.hidden) return;
    rodando = true;
    requestAnimationFrame(quadro);
  }
  function parar() { rodando = false; }

  function atualizar() {
    medir();
    parar();
    cometas = [];
    if (reduzido.matches) desenhar(0); else iniciar();
  }

  window.addEventListener("resize", function () { medir(); if (reduzido.matches) desenhar(0); });
  document.addEventListener("visibilitychange", function () { document.hidden ? parar() : iniciar(); });
  if (reduzido.addEventListener) reduzido.addEventListener("change", atualizar);

  // Só com mouse: o brilho segue o ponteiro; no toque não há efeito.
  window.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse" || reduzido.matches) return;
    ponteiro.x = e.clientX; ponteiro.y = e.clientY; ponteiro.ativo = true;
  }, { passive: true });
  document.addEventListener("pointerleave", function () { ponteiro.ativo = false; });

  atualizar();
})();
