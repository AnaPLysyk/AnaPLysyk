// Acesso aos dados da central de aprendizado (docs/aprendizado/). Os capítulos são arquivos JSON, um por capítulo.
const base = new URL("../../aprendizado/", import.meta.url);

async function buscarJson(caminho) {
  const resposta = await fetch(new URL(caminho, base));
  if (!resposta.ok) throw new Error(`Não foi possível carregar ${caminho} (HTTP ${resposta.status})`);
  return resposta.json();
}

export const carregarIndice = () => buscarJson("indice.json");
export async function carregarCapitulo(slug) {
  const indice = await carregarIndice();
  const item = indice.find((c) => c.slug === slug);
  if (!item) return null;
  return { capitulo: await buscarJson(`capitulos/${String(item.numero).padStart(2, "0")}-${item.slug}.json`), indice };
}
