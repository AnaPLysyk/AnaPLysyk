// Céu de fundo: estrelas e linhas que reagem de leve ao ponteiro.
// Pausa quando a aba está oculta e não anima com "reduzir movimento".
(function () {
  var tela = document.getElementById("ceu");
  if (!tela || !tela.getContext) return;
  var ctx = tela.getContext("2d");
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
  var pontos = [];
  var largura = 0, altura = 0, escala = 1;
  var ponteiro = { x: -999, y: -999, ativo: false };
  var rodando = false;

  function medir() {
    escala = Math.min(window.devicePixelRatio || 1, 2);
    largura = window.innerWidth;
    altura = window.innerHeight;
    tela.width = largura * escala;
    tela.height = altura * escala;
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
    var quantidade = Math.round(Math.min(110, (largura * altura) / (largura < 720 ? 14000 : 15000)));
    pontos = [];
    for (var i = 0; i < quantidade; i++) {
      var profundidade = Math.random();
      pontos.push({
        x: Math.random() * largura, y: Math.random() * altura,
        vx: (Math.random() - .5) * .12 * (.4 + profundidade),
        vy: (Math.random() - .5) * .12 * (.4 + profundidade),
        r: .4 + profundidade * 1.3, p: profundidade,
        cor: Math.random() < .14 ? "255,122,185" : "156,196,255",
        fase: Math.random() * 6.28
      });
    }
  }

  function desenhar(t) {
    ctx.clearRect(0, 0, largura, altura);
    var i, j, a, b, dx, dy, d;
    for (i = 0; i < pontos.length; i++) {
      a = pontos[i];
      if (!reduzido.matches) {
        a.x += a.vx; a.y += a.vy;
        if (a.x < -10) a.x = largura + 10; else if (a.x > largura + 10) a.x = -10;
        if (a.y < -10) a.y = altura + 10; else if (a.y > altura + 10) a.y = -10;
      }
      var brilho = .35 + .35 * Math.sin(t / 1400 + a.fase) * a.p + a.p * .3;
      ctx.beginPath();
      ctx.fillStyle = "rgba(" + a.cor + "," + brilho.toFixed(2) + ")";
      ctx.arc(a.x, a.y, a.r, 0, 6.283);
      ctx.fill();
      for (j = i + 1; j < pontos.length; j++) {
        b = pontos[j];
        dx = a.x - b.x; dy = a.y - b.y;
        d = dx * dx + dy * dy;
        if (d < 8100) {
          ctx.strokeStyle = "rgba(110,168,255," + ((1 - d / 8100) * .13).toFixed(3) + ")";
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      if (ponteiro.ativo) {
        dx = a.x - ponteiro.x; dy = a.y - ponteiro.y;
        d = dx * dx + dy * dy;
        if (d < 24000) {
          ctx.strokeStyle = "rgba(255,122,185," + ((1 - d / 24000) * .35).toFixed(3) + ")";
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(ponteiro.x, ponteiro.y); ctx.stroke();
        }
      }
    }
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
    if (reduzido.matches) desenhar(0); else iniciar();
  }

  window.addEventListener("resize", function () { medir(); if (reduzido.matches) desenhar(0); });
  document.addEventListener("visibilitychange", function () { document.hidden ? parar() : iniciar(); });
  if (reduzido.addEventListener) reduzido.addEventListener("change", atualizar);

  // Ponteiro: guia o paralaxe (--px/--py entre -1 e 1) e as linhas do céu. Só com mouse.
  var raiz = document.documentElement;
  window.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse" || reduzido.matches) return;
    ponteiro.x = e.clientX; ponteiro.y = e.clientY; ponteiro.ativo = true;
    raiz.style.setProperty("--px", ((e.clientX / largura) * 2 - 1).toFixed(3));
    raiz.style.setProperty("--py", ((e.clientY / altura) * 2 - 1).toFixed(3));
  }, { passive: true });
  document.addEventListener("pointerleave", function () { ponteiro.ativo = false; });

  atualizar();
})();
