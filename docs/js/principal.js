// Ponto de entrada do portfólio. Só monta cada parte, na ordem; a lógica fica nos módulos.
import { montarParticulasDaOrbe } from "./apresentacao/orbe.js";
import { atualizarTrilhaEConquistas, configurarReinicio } from "./navegacao/progresso.js";
import { observarPagina } from "./navegacao/secao-atual.js";
import { montarRodadas } from "./missoes/missao-1-bug.js";
import { marcarProjetoDaTelaComoVisto, montarProjetos } from "./missoes/missao-2-projetos.js";
import { montarFluxo } from "./missoes/missao-3-metodo.js";
import { montarCompetencias } from "./missoes/missao-4-trajetoria.js";

montarParticulasDaOrbe();
montarRodadas();
montarProjetos();
montarFluxo();
montarCompetencias();
atualizarTrilhaEConquistas();
configurarReinicio();
observarPagina(function (idDaSecao) {
  if (idDaSecao === "missao-2") marcarProjetoDaTelaComoVisto();
});
