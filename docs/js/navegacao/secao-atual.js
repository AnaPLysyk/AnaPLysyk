// Destaca na trilha a missão que está na tela e faz os blocos aparecerem ao rolar.
// `aoEntrarNaSecao(id)` é chamado quando uma seção passa pelo meio da tela, para que
// este módulo não precise conhecer as missões.
import { $$ } from "../compartilhado/dom.js";

export function observarPagina(aoEntrarNaSecao) {
  var passos = {};
  $$("#trilha a").forEach(function (a) { passos[a.getAttribute("href").slice(1)] = a; });
  if (!("IntersectionObserver" in window)) { $$(".revela").forEach(function (e) { e.classList.add("visivel"); }); return; }
  var secoes = new IntersectionObserver(function (itens) {
    itens.forEach(function (it) {
      var link = passos[it.target.id];
      if (it.isIntersecting) {
        $$("#trilha a").forEach(function (a) { a.removeAttribute("data-atual"); a.removeAttribute("aria-current"); });
        if (link) { link.setAttribute("data-atual", ""); link.setAttribute("aria-current", "true"); }
        aoEntrarNaSecao(it.target.id);
      }
    });
  }, { rootMargin: "-45% 0px -45% 0px" });
  $$(".missao").forEach(function (s) { secoes.observe(s); });
  var revelar = new IntersectionObserver(function (itens) {
    itens.forEach(function (it) { if (it.isIntersecting) { it.target.classList.add("visivel"); revelar.unobserve(it.target); } });
  }, { rootMargin: "0px 0px -8% 0px" });
  $$(".cabeca, .vitrine, .rota, .trajetoria, .perfil-corpo, .conquistas-bloco").forEach(function (e) {
    e.classList.add("revela"); revelar.observe(e);
  });
}
