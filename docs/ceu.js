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
    var quantidade = Math.round(Math.min(190, (largura * altura) / (largura < 720 ? 9000 : 9500)));
    pontos = [];
    for (var i = 0; i < quantidade; i++) {
      var profundidade = Math.random();
      pontos.push({
        x: Math.random() * largura, y: Math.random() * altura,
        vx: (Math.random() - .5) * .12 * (.4 + profundidade),
        vy: (Math.random() - .5) * .12 * (.4 + profundidade),
        r: .45 + profundidade * 1.5, p: profundidade,
        cor: Math.random() < .14 ? "255,122,185" : "175,210,255",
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
      var brilho = .5 + .35 * Math.sin(t / 1400 + a.fase) * a.p + a.p * .3;
      ctx.beginPath();
      ctx.fillStyle = "rgba(" + a.cor + "," + brilho.toFixed(2) + ")";
      ctx.arc(a.x, a.y, a.r, 0, 6.283);
      ctx.fill();
      if (a.p > .88) { // estrelas maiores ganham um halo suave
        var brilhoSuave = ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, a.r * 6);
        brilhoSuave.addColorStop(0, "rgba(" + a.cor + "," + (brilho * .35).toFixed(3) + ")");
        brilhoSuave.addColorStop(1, "rgba(" + a.cor + ",0)");
        ctx.fillStyle = brilhoSuave;
        ctx.fillRect(a.x - a.r * 6, a.y - a.r * 6, a.r * 12, a.r * 12);
      }
      for (j = i + 1; j < pontos.length; j++) {
        b = pontos[j];
        dx = a.x - b.x; dy = a.y - b.y;
        d = dx * dx + dy * dy;
        if (d < 11000) {
          ctx.strokeStyle = "rgba(110,168,255," + ((1 - d / 11000) * .16).toFixed(3) + ")";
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

  // Estrela cadente rara: uma a cada ~9 s, só com movimento permitido.
  var cadente = null, proximaCadente = 4000;
  function desenharCadente(t) {
    if (!cadente && t > proximaCadente) {
      cadente = { x: Math.random() * largura * .8, y: Math.random() * altura * .4, vida: 0 };
      proximaCadente = t + 8000 + Math.random() * 6000;
    }
    if (!cadente) return;
    cadente.vida += 1; cadente.x += 7; cadente.y += 3.2;
    var alfa = Math.max(0, 1 - cadente.vida / 46);
    var g = ctx.createLinearGradient(cadente.x, cadente.y, cadente.x - 90, cadente.y - 42);
    g.addColorStop(0, "rgba(220,235,255," + (alfa * .9).toFixed(2) + ")");
    g.addColorStop(1, "rgba(120,170,255,0)");
    ctx.strokeStyle = g; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cadente.x, cadente.y); ctx.lineTo(cadente.x - 90, cadente.y - 42); ctx.stroke();
    if (cadente.vida >= 46) cadente = null;
  }

  function quadro(t) {
    if (!rodando) return;
    desenhar(t);
    desenharCadente(t);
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
