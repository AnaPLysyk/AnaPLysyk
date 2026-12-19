// Única porta de entrada para os dados do perfil. O mesmo arquivo (dados/perfil.json)
// alimenta o site e, mais adiante, os PDFs, para que nunca divirjam.
let promessa;
export function carregarPerfil() {
  promessa ??= fetch(new URL("../../dados/perfil.json", import.meta.url)).then((r) => {
    if (!r.ok) throw new Error(`Não foi possível carregar o perfil (HTTP ${r.status})`);
    return r.json();
  });
  return promessa;
}
