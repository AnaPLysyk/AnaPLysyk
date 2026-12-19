// Ajudantes de DOM usados por todas as missões. Sem estado próprio.
export const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function $(seletor, raiz) { return (raiz || document).querySelector(seletor); }
export function $$(seletor, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(seletor)); }

/* ---------- Setas do teclado em abas e listas ---------- */
export function navegarComSetas(container, seletor, ativar) {
  container.addEventListener("keydown", function (e) {
    var itens = $$(seletor, container);
    var i = itens.indexOf(document.activeElement);
    if (i < 0) return;
    var novo = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") novo = (i + 1) % itens.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") novo = (i - 1 + itens.length) % itens.length;
    else if (e.key === "Home") novo = 0;
    else if (e.key === "End") novo = itens.length - 1;
    if (novo < 0) return;
    e.preventDefault();
    itens[novo].focus();
    ativar(itens[novo], novo);
  });
}
export function marcarAba(botoes, ativo) {
  botoes.forEach(function (b) {
    var sel = b === ativo;
    b.setAttribute("aria-selected", sel ? "true" : "false");
    b.tabIndex = sel ? 0 : -1;
  });
}
