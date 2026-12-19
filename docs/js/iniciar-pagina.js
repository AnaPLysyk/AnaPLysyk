// Ponto de entrada das páginas do site: carrega o perfil, monta cabeçalho, rodapé e o módulo da página.
import { carregarPerfil } from "./servicos/carregar-perfil.js";
import { montarCabecalho, montarRodape } from "./componentes/cabecalho.js";
import { montarVisaoGeral } from "./perfil/visao-geral.js";
import { montarSobre } from "./perfil/sobre.js";
import { montarContato } from "./perfil/contato.js";
import { montarExperiencia } from "./experiencia/pagina-experiencia.js";
import { montarFormacao } from "./formacao/pagina-formacao.js";
import { montarCompetencias } from "./competencias/pagina-competencias.js";
import { montarProjetos } from "./projetos/pagina-projetos.js";
import { montarLaboratorio } from "./laboratorio-qa/pagina-laboratorio.js";
import { montarDocumentacao } from "./documentacao/pagina-documentacao.js";
import { montarAprendizado } from "./aprendizado/pagina-aprendizado.js";
import { montarCapitulo } from "./aprendizado/pagina-capitulo.js";
import { el } from "./utils/elemento.js";

const modulos = {
  "visao-geral": montarVisaoGeral, sobre: montarSobre, experiencia: montarExperiencia, formacao: montarFormacao,
  competencias: montarCompetencias, projetos: montarProjetos, "laboratorio-qa": montarLaboratorio,
  documentacao: montarDocumentacao, contato: montarContato, aprendizado: montarAprendizado, capitulo: montarCapitulo,
};

const pagina = document.body.dataset.pagina;
const principal = document.getElementById("conteudo");
document.body.prepend(montarCabecalho(pagina));
try {
  const perfil = await carregarPerfil();
  await modulos[pagina](perfil, principal);
  principal.after(montarRodape(perfil));
  document.body.dataset.pronto = "true";
} catch (error_) {
  principal.append(el("p", { class: "erro", role: "alert", texto: "Não foi possível carregar esta página. Tente recarregar." }));
  console.error(error_);
}
