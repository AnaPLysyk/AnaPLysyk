// Portfólio: entrada suave das seções e abertura da seção alvo ao navegar por âncora. JavaScript puro.
(function () {
  "use strict";
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Entrada suave das seções (desligada com "reduzir movimento")
  if (!reduzido && "IntersectionObserver" in window) {
    var alvos = document.querySelectorAll(".cabeca, .marco, .projeto, .contato-lista, .competencias li");
    var obs = new IntersectionObserver(function (itens) {
      itens.forEach(function (i) { if (i.isIntersecting) { i.target.classList.add("visivel"); obs.unobserve(i.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    alvos.forEach(function (a) { a.classList.add("revela"); obs.observe(a); });
  }

  // Navegação por âncora: mostra a seção alvo na hora, sem esperar o IntersectionObserver.
  function revelarAlvo(id) {
    var alvo = id && document.getElementById(id);
    if (!alvo) return;
    if (alvo.classList.contains("revela")) alvo.classList.add("visivel");
    alvo.querySelectorAll(".revela").forEach(function (e) { e.classList.add("visivel"); });
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) revelarAlvo(a.getAttribute("href").slice(1));
  });
  window.addEventListener("hashchange", function () { revelarAlvo(decodeURIComponent(location.hash.slice(1))); });
  revelarAlvo(decodeURIComponent(location.hash.slice(1)));
})();
