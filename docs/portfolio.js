// Portfólio: vídeo do YouTube sob demanda, foto opcional e entrada suave das seções.
(function () {
  "use strict";
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Vídeo: mostra a miniatura oficial do YouTube; o player (youtube-nocookie) só carrega ao clicar,
  // então a página não faz requisição ao player antes de a pessoa querer assistir.
  document.querySelectorAll(".video[data-yt]").forEach(function (caixa) {
    var id = caixa.getAttribute("data-yt");
    var titulo = caixa.getAttribute("data-titulo") || "Vídeo do YouTube";
    var miniatura = caixa.querySelector("img");
    if (miniatura) {
      miniatura.addEventListener("error", function () { caixa.classList.add("sem-miniatura"); });
      if (miniatura.complete && miniatura.naturalWidth === 0) caixa.classList.add("sem-miniatura");
    }
    var botao = caixa.querySelector(".video-play");
    if (!botao) return;
    botao.addEventListener("click", function () {
      var quadro = document.createElement("iframe");
      quadro.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1&rel=0";
      quadro.title = titulo;
      quadro.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      quadro.allowFullscreen = true;
      quadro.referrerPolicy = "strict-origin-when-cross-origin";
      caixa.replaceChildren(quadro);
      quadro.focus();
    });
  });

  // Foto: #retrato fica oculto (hidden) até existir a foto. Para ativar: coloque img/ana.webp,
  // defina o src de #retrato-img como "img/ana.webp" e remova o atributo hidden de #retrato.
  // (Sem sondagem automática, para não gerar 404 no console.)

  // Detalhes recolhíveis: abertos em telas largas, fechados em telas estreitas (página mais curta no celular).
  var detalhes = document.querySelectorAll("details.recolhe");
  var larga = window.matchMedia("(min-width: 900px)");
  function ajustarDetalhes() { detalhes.forEach(function (d) { d.open = larga.matches; }); }
  ajustarDetalhes();
  if (larga.addEventListener) larga.addEventListener("change", ajustarDetalhes);

  // Entrada suave das seções
  if (!reduzido && "IntersectionObserver" in window) {
    var alvos = document.querySelectorAll(".secao-pf .cabeca, .marco, .premio-capa, .premio-corpo, .g3-ficha, .item-video, .projeto-destaque, .arena-video, .arena-texto, .docs-lista li");
    var obs = new IntersectionObserver(function (itens) {
      itens.forEach(function (i) { if (i.isIntersecting) { i.target.classList.add("visivel"); obs.unobserve(i.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    alvos.forEach(function (a) { a.classList.add("revela"); obs.observe(a); });
  }

  // Navegação por âncora: mostra a seção alvo na hora, sem esperar o IntersectionObserver.
  function revelarAlvo() {
    var id = decodeURIComponent((location.hash || "").slice(1));
    if (!id) return;
    var alvo = document.getElementById(id);
    if (!alvo) return;
    if (alvo.classList.contains("revela")) alvo.classList.add("visivel");
    alvo.querySelectorAll(".revela").forEach(function (e) { e.classList.add("visivel"); });
    var d = alvo.closest("details.recolhe");
    if (d) d.open = true;
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href").slice(1);
    var alvo = id && document.getElementById(id);
    if (!alvo) return;
    alvo.querySelectorAll(".revela").forEach(function (x) { x.classList.add("visivel"); });
    if (alvo.classList.contains("revela")) alvo.classList.add("visivel");
  });
  window.addEventListener("hashchange", revelarAlvo);
  revelarAlvo();
})();
