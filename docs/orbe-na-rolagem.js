// O mascote com as três órbitas fica fixo atrás da página. Ao rolar, as órbitas giram em
// velocidades e sentidos diferentes e a esfera passeia pela tela (mesmo conceito do logo do Prumo G3).
// Com "reduzir movimento" ele só fica no lugar do herói e esmaece; nada gira nem se desloca.
(function () {
  var palco = document.querySelector(".palco-orbe");
  if (!palco) return;
  var aneis = [
    { no: document.getElementById("anel-azul"), base: -6, velocidade: 0.09 },
    { no: document.getElementById("anel-branco"), base: -59, velocidade: -0.06 },
    { no: document.getElementById("anel-vermelho"), base: 47, velocidade: 0.07 }
  ];
  var mascote = document.getElementById("mascote-orbe");
  var topo = document.querySelector(".topo");
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
  var agendado = false;

  function entre(valor, minimo, maximo) { return Math.min(maximo, Math.max(minimo, valor)); }
  function misturar(a, b, t) { return a + (b - a) * t; }

  function atualizar() {
    agendado = false;
    var largura = window.innerWidth, altura = window.innerHeight, rolagem = window.scrollY;
    var larguraOrbe = palco.offsetWidth, alturaOrbe = palco.offsetHeight;
    var estreita = largura <= 1100;
    var movimento = reduzido.matches ? 0 : 1;

    // 0 no herói, 1 depois de rolar quase uma tela: o orbe sai do lugar do herói e passa a passear.
    var t = entre(rolagem / (altura * 0.85), 0, 1);
    var suave = t * t * (3 - 2 * t);

    var heroiX = estreita ? largura / 2 : largura * 0.73;
    var heroiY = estreita ? (topo ? topo.getBoundingClientRect().bottom : 72) + 14 + alturaOrbe / 2 : (altura + 64) / 2;
    var passeioX = largura * (0.5 + (estreita ? 0.2 : 0.26) * Math.sin(rolagem / 1100));
    var passeioY = altura * (0.52 + 0.05 * Math.cos(rolagem / 800));

    var x = misturar(heroiX, passeioX, suave * movimento);
    var y = misturar(heroiY, passeioY, suave * movimento);
    var escala = misturar(1, 0.85, suave);
    var opacidade = misturar(estreita ? 0.9 : 1, 0.22, suave);

    palco.style.setProperty("--orbe-x", (x - larguraOrbe / 2).toFixed(1) + "px");
    palco.style.setProperty("--orbe-y", (y - alturaOrbe / 2).toFixed(1) + "px");
    palco.style.setProperty("--orbe-esc", escala.toFixed(3));
    palco.style.setProperty("--orbe-op", opacidade.toFixed(3));

    aneis.forEach(function (anel) {
      if (anel.no) anel.no.setAttribute("transform", "rotate(" + (anel.base + rolagem * anel.velocidade * movimento).toFixed(2) + ")");
    });
    if (mascote) mascote.setAttribute("transform", "rotate(" + (Math.sin(rolagem / 500) * 7 * movimento).toFixed(2) + " 300 235)");
  }

  function agendar() {
    if (agendado) return;
    agendado = true;
    window.requestAnimationFrame(atualizar);
  }

  window.addEventListener("scroll", agendar, { passive: true });
  window.addEventListener("resize", agendar);
  if (reduzido.addEventListener) reduzido.addEventListener("change", agendar);
  atualizar();
})();
