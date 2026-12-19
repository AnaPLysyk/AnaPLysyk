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

  // Foto: aparece só se o arquivo existir (img/ana.webp), sem imagem quebrada.
  var figura = document.getElementById("retrato");
  var foto = document.getElementById("retrato-img");
  if (figura && foto) {
    var teste = new Image();
    teste.onload = function () { foto.src = teste.src; figura.hidden = false; };
    teste.src = "img/ana.webp";
  }

  // Entrada suave das seções
  if (!reduzido && "IntersectionObserver" in window) {
    var alvos = document.querySelectorAll(".secao-pf .cabeca, .marco, .premio-capa, .premio-corpo, .g3-ficha, .item-video, .projeto-destaque, .arena-video, .arena-texto, .docs-lista li");
    var obs = new IntersectionObserver(function (itens) {
      itens.forEach(function (i) { if (i.isIntersecting) { i.target.classList.add("visivel"); obs.unobserve(i.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    alvos.forEach(function (a) { a.classList.add("revela"); obs.observe(a); });
  }
})();
