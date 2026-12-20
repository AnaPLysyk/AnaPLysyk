// Portfólio: vídeo do YouTube (prévia ao passar o mouse e modal ao clicar), retrato e entrada suave das seções.
(function () {
  "use strict";
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Vídeo: a página mostra a miniatura oficial do YouTube. Com mouse (e sem "reduzir movimento"), ao passar o
  // ponteiro uma prévia muda começa a rodar na própria miniatura; ao clicar, o vídeo completo abre num modal,
  // com som. O player (youtube-nocookie) só é carregado nesses dois casos, nunca antes.
  var comMouse = window.matchMedia("(hover: hover) and (pointer: fine)");
  var modal = null;
  var origemDoModal = null;

  function criarQuadro(id, titulo, previa) {
    var quadro = document.createElement("iframe");
    var parametros = "?rel=0&playsinline=1&autoplay=1";
    if (previa) parametros += "&mute=1&controls=0&disablekb=1&modestbranding=1&loop=1&playlist=" + encodeURIComponent(id);
    quadro.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + parametros;
    quadro.title = titulo;
    quadro.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    quadro.allowFullscreen = !previa;
    quadro.referrerPolicy = "strict-origin-when-cross-origin";
    return quadro;
  }

  function criarQuadroDoInstagram(codigo, titulo) {
    var quadro = document.createElement("iframe");
    quadro.src = "https://www.instagram.com/p/" + encodeURIComponent(codigo) + "/embed/";
    quadro.title = titulo;
    quadro.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    quadro.allowFullscreen = true;
    quadro.referrerPolicy = "strict-origin-when-cross-origin";
    return quadro;
  }

  function obterModal() {
    if (modal) return modal;
    modal = document.createElement("dialog");
    modal.className = "modal-video";
    modal.setAttribute("aria-labelledby", "modal-video-titulo");
    modal.innerHTML = '<div class="modal-video-cabeca"><p id="modal-video-titulo"></p>' +
      '<button type="button" class="modal-video-fechar" aria-label="Fechar vídeo">×</button></div>' +
      '<div class="modal-video-tela"></div>';
    modal.querySelector(".modal-video-fechar").addEventListener("click", function () { modal.close(); });
    // Clique no fundo escuro (o conteúdo do modal ocupa todo o dialog, então só o fundo chega aqui).
    modal.addEventListener("click", function (evento) { if (evento.target === modal) modal.close(); });
    modal.addEventListener("close", function () {
      modal.querySelector(".modal-video-tela").replaceChildren(); // remove o player e para o vídeo
      document.documentElement.classList.remove("modal-aberto");
      if (origemDoModal) origemDoModal.focus();
    });
    document.body.appendChild(modal);
    return modal;
  }

  // "vertical" deixa o modal estreito e alto, para vídeos verticais (Reels).
  function abrirModal(titulo, origem, quadro, vertical) {
    var caixaDoModal = obterModal();
    origemDoModal = origem;
    caixaDoModal.classList.toggle("modal-video-vertical", !!vertical);
    caixaDoModal.querySelector("#modal-video-titulo").textContent = titulo;
    caixaDoModal.querySelector(".modal-video-tela").replaceChildren(quadro);
    document.documentElement.classList.add("modal-aberto");
    caixaDoModal.showModal();
  }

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

    var espera = null;
    var previa = null;
    function pararPrevia() {
      clearTimeout(espera);
      if (previa) { previa.remove(); previa = null; }
      caixa.classList.remove("com-previa");
    }
    caixa.addEventListener("mouseenter", function () {
      if (!comMouse.matches || reduzido || previa || (modal && modal.open)) return;
      // Pequena espera, para o ponteiro que só passa por cima não carregar o player à toa.
      espera = setTimeout(function () {
        previa = criarQuadro(id, titulo, true);
        previa.className = "video-previa";
        previa.tabIndex = -1;
        previa.setAttribute("aria-hidden", "true");
        previa.addEventListener("load", function () { previa && previa.classList.add("pronta"); });
        caixa.insertBefore(previa, botao);
        caixa.classList.add("com-previa");
      }, 300);
    });
    caixa.addEventListener("mouseleave", pararPrevia);
    botao.addEventListener("click", function () {
      pararPrevia();
      abrirModal(titulo, botao, criarQuadro(id, titulo, false), false);
    });
  });

  // Depoimento da Testing Company (Reel do Instagram): sem prévia; o player do Instagram só carrega ao clicar.
  // Em telas de toque o player incorporado do Instagram sai espremido, então lá o clique abre o post (no celular, o app).
  document.querySelectorAll(".registro-video[data-instagram]").forEach(function (botao) {
    botao.addEventListener("click", function () {
      var codigo = botao.getAttribute("data-instagram");
      var titulo = botao.getAttribute("data-titulo");
      if (!comMouse.matches) {
        window.open("https://www.instagram.com/p/" + encodeURIComponent(codigo) + "/", "_blank", "noopener,noreferrer");
        return;
      }
      abrirModal(titulo, botao, criarQuadroDoInstagram(codigo, titulo), true);
    });
  });
  // O retrato profissional é um recurso local do portfólio (img/ana-perfil.webp).
  // A imagem é carregada sob demanda e não depende de serviços externos.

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
