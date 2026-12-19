// Cria elementos DOM sem innerHTML: todo texto entra por textContent, então nada é interpretado como HTML.
export function el(tag, atributos = {}, filhos = []) {
  const no = document.createElement(tag);
  for (const [chave, valor] of Object.entries(atributos)) {
    if (valor === false || valor == null) continue;
    if (chave === "texto") no.textContent = valor;
    else no.setAttribute(chave, valor === true ? "" : valor);
  }
  for (const filho of [].concat(filhos)) {
    if (filho == null) continue;
    no.append(filho);
  }
  return no;
}

export function lista(itens, classe) {
  return el("ul", { class: classe }, itens.map((i) => el("li", { texto: i })));
}

export function link(texto, url, classe) {
  const externo = /^https?:/.test(url);
  return el("a", { href: url, class: classe, texto, rel: externo ? "noopener" : false });
}
