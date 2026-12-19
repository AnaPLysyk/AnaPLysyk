// Cabeçalho com menu. No celular o menu vira um painel aberto por botão (aria-expanded),
// fecha com Esc e ao tocar em um link.
import { el } from "../utils/elemento.js";
import { paginasDoSite } from "./paginas-do-site.js";

export function montarCabecalho(paginaAtual) {
  const botao = el("button", { class: "menu-botao", type: "button", "aria-expanded": "false", "aria-controls": "menu-principal", "aria-label": "Abrir menu" }, [
    el("span", { class: "menu-icone", "aria-hidden": "true" }),
  ]);
  const itens = paginasDoSite.map((p) =>
    el("li", {}, [el("a", { href: p.arquivo, texto: p.rotulo, "aria-current": p.id === paginaAtual ? "page" : false })]));
  const menu = el("nav", { id: "menu-principal", class: "menu-principal", "aria-label": "Principal" }, [el("ul", {}, itens)]);

  const alternar = (aberto) => {
    botao.setAttribute("aria-expanded", String(aberto));
    botao.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
    menu.classList.toggle("aberto", aberto);
  };
  botao.addEventListener("click", () => alternar(botao.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) alternar(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("aberto")) { alternar(false); botao.focus(); }
  });

  const marca = el("a", { class: "marca", href: "index.html", "aria-label": "Ana Lysyk, visão geral" }, [
    el("img", { class: "marca-esfera", src: "img/mascote-64.png", alt: "", width: "29", height: "29" }),
    el("span", { texto: "Ana Lysyk" }),
  ]);
  const pular = el("a", { class: "pular", href: "#conteudo", texto: "Pular para o conteúdo" });
  return el("header", { class: "topo topo-site" }, [pular, marca, botao, menu]);
}

export function montarRodape(perfil) {
  const c = perfil.contato;
  return el("footer", { class: "rodape" }, [
    el("p", {}, [el("span", { texto: `© ${perfil.nome}` }), el("span", { texto: "Exemplos fictícios" })]),
    el("p", { class: "rodape-links" }, [
      el("a", { href: `mailto:${c.email}`, texto: "E-mail" }),
      el("a", { href: c.linkedin, texto: "LinkedIn", rel: "noopener" }),
      el("a", { href: c.github, texto: "GitHub", rel: "noopener" }),
      el("a", { href: "missoes.html", texto: "Missões" }),
    ]),
  ]);
}
