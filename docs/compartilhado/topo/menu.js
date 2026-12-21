const botao = document.getElementById("menu-botao");
const painel = document.getElementById("menu-secoes");

function alternar(abrir) {
  botao.setAttribute("aria-expanded", String(abrir));
  painel.classList.toggle("aberto", abrir);
}

botao.addEventListener("click", () => alternar(botao.getAttribute("aria-expanded") !== "true"));
painel.addEventListener("click", (e) => { if (e.target.closest("a")) alternar(false); });
document.addEventListener("click", (e) => { if (!e.target.closest(".topo")) alternar(false); });
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !painel.classList.contains("aberto")) return;
  alternar(false);
  botao.focus();
});
window.matchMedia("(min-width: 900px)").addEventListener("change", () => alternar(false));
