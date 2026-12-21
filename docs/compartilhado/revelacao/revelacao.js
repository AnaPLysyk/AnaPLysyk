const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ALVOS = ".cabeca, .marco, .projeto, .contato-lista, .competencias li, .competencia-ia";

if (!reduzido) {
  const observador = new IntersectionObserver((itens) => {
    itens.forEach((item) => {
      if (!item.isIntersecting) return;
      item.target.classList.add("visivel");
      observador.unobserve(item.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(ALVOS).forEach((alvo) => {
    alvo.classList.add("revela");
    observador.observe(alvo);
  });
}

function revelar(id) {
  const alvo = id && document.getElementById(id);
  if (!alvo) return;
  if (alvo.classList.contains("revela")) alvo.classList.add("visivel");
  alvo.querySelectorAll(".revela").forEach((filho) => filho.classList.add("visivel"));
}

document.addEventListener("click", (e) => {
  const ancora = e.target.closest('a[href^="#"]');
  if (ancora) revelar(ancora.getAttribute("href").slice(1));
});
window.addEventListener("hashchange", () => revelar(decodeURIComponent(location.hash.slice(1))));
revelar(decodeURIComponent(location.hash.slice(1)));
