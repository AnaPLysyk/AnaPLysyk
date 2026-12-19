import { montarCabecalho } from "../componentes/cabecalho.js";

// Monta o Swagger UI com o contrato publicado no repositório da API (a fonte da verdade).
// supportedSubmitMethods vazio: o "Try it out" fica desligado, então nada aqui é uma requisição real.
const URL_DO_CONTRATO = "https://raw.githubusercontent.com/AnaPLysyk/qa-api-node-playwright/main/docs/openapi.json";

function mostrarErro(raiz, mensagem) {
  const p = document.createElement("p");
  p.className = "aviso-erro";
  p.setAttribute("role", "alert");
  p.textContent = mensagem;
  raiz.replaceChildren(p);
}

document.body.prepend(montarCabecalho("documentacao"));
const raiz = document.getElementById("swagger-ui");
try {
  const resposta = await fetch(URL_DO_CONTRATO);
  if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
  const contrato = await resposta.json();
  raiz.replaceChildren();
  window.SwaggerUIBundle({
    spec: contrato,
    dom_id: "#swagger-ui",
    docExpansion: "list",
    defaultModelsExpandDepth: 1,
    supportedSubmitMethods: [],
    deepLinking: false,
  });
} catch (error_) {
  mostrarErro(raiz, "Não foi possível carregar o contrato agora. Abra o openapi.json pelo link acima ou rode a API localmente.");
  console.error(error_);
}
document.body.dataset.pronto = "true"; // a página terminou de montar (com sucesso ou com aviso de erro)
