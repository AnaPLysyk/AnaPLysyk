// "Estudado" fica só neste navegador (localStorage); nada é enviado a lugar nenhum.
const CHAVE = "aprendizado-estudados";

function ler() {
  try { return new Set(JSON.parse(localStorage.getItem(CHAVE) ?? "[]")); } catch { return new Set(); }
}
export const foiEstudado = (slug) => ler().has(slug);
export function marcarEstudado(slug, estudado) {
  const conjunto = ler();
  if (estudado) conjunto.add(slug); else conjunto.delete(slug);
  try { localStorage.setItem(CHAVE, JSON.stringify([...conjunto])); } catch { /* armazenamento indisponível: segue sem salvar */ }
}
