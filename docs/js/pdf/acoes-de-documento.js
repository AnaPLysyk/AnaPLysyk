// Ações de cada documento PDF: visualizar (abre no leitor do navegador), baixar e compartilhar.
// Compartilhar usa o compartilhamento nativo (Web Share com arquivo) quando existe; senão, baixa o arquivo.
import { el } from "../utils/elemento.js";

async function compartilharOuBaixar(documento, avisar) {
  const url = new URL(`../../${documento.arquivo}`, import.meta.url).href;
  const nome = documento.arquivo.split("/").pop();
  try {
    const resposta = await fetch(url);
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    const arquivo = new File([await resposta.blob()], nome, { type: "application/pdf" });
    if (navigator.canShare?.({ files: [arquivo] })) {
      await navigator.share({ files: [arquivo], title: documento.titulo });
      avisar("Compartilhado.");
      return;
    }
  } catch (error_) {
    if (error_.name === "AbortError") { avisar("Compartilhamento cancelado."); return; }
  }
  // Fallback: este navegador não compartilha arquivos, então o download começa.
  const ancora = el("a", { href: url, download: nome });
  document.body.append(ancora);
  ancora.click();
  ancora.remove();
  avisar("Este navegador não compartilha arquivos; o download foi iniciado.");
}

export function cartaoDeDocumento(documento) {
  const estado = el("p", { class: "estado-acao", role: "status" });
  const compartilhar = el("button", { class: "botao-fantasma", type: "button", texto: "Compartilhar" });
  compartilhar.addEventListener("click", () => compartilharOuBaixar(documento, (m) => { estado.textContent = m; }));
  return el("article", { class: "cartao" }, [
    el("h3", { class: "titulo-cartao", texto: documento.titulo }),
    el("p", { texto: documento.descricao }),
    el("p", { class: "acoes" }, [
      el("a", { class: "botao", href: documento.arquivo, target: "_blank", rel: "noopener", texto: "Visualizar", "aria-label": `Visualizar ${documento.titulo} (PDF, abre em nova aba)` }),
      el("a", { class: "botao-fantasma", href: documento.arquivo, download: documento.arquivo.split("/").pop(), texto: "Baixar", "aria-label": `Baixar ${documento.titulo} (PDF)` }),
      compartilhar,
    ]),
    estado,
  ]);
}
