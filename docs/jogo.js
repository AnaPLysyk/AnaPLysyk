// Experiência estática: sem backend, sem rastreamento. O progresso fica só no navegador de quem visita.
const CHAVE = "universo-ana-progresso";
const conquistasDasMissoes = {
  1: "Olhar de QA: requisito, limite e camada certa",
  2: "Conhece os produtos: Prumo QA e Prumo G3",
  3: "Método: do requisito à evidência",
  4: "Trajetória: competências exploradas",
};

function lerProgresso() {
  try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { return {}; }
}
function gravarProgresso(p) {
  try { localStorage.setItem(CHAVE, JSON.stringify(p)); } catch { /* navegação privada: segue sem salvar */ }
}
let progresso = lerProgresso();

function concluirMissao(numero) {
  progresso[numero] = true;
  gravarProgresso(progresso);
  atualizarTrilhaEConquistas();
  const aviso = document.getElementById("status-" + numero);
  if (aviso) aviso.textContent = "Missão concluída — conquista: " + conquistasDasMissoes[numero];
}

function atualizarTrilhaEConquistas() {
  document.querySelectorAll("#trilha a").forEach((a) => {
    if (progresso[a.dataset.passo]) a.dataset.feito = "sim"; else delete a.dataset.feito;
    a.setAttribute("aria-label", a.textContent.trim() + (progresso[a.dataset.passo] ? " (concluída)" : ""));
  });
  const lista = document.getElementById("conquistas");
  const ganhas = Object.keys(conquistasDasMissoes).filter((n) => progresso[n]);
  lista.innerHTML = "";
  if (!ganhas.length) {
    const vazio = document.createElement("li");
    vazio.className = "vazio";
    vazio.textContent = "Nenhuma ainda. As missões acima rendem uma conquista cada.";
    lista.append(vazio);
  }
  ganhas.forEach((n) => {
    const li = document.createElement("li");
    li.textContent = conquistasDasMissoes[n];
    lista.append(li);
  });
}

// ---------- Missão 01: encontre o bug ----------
const rodadas = [
  {
    titulo: "Rodada 1 — Cupom de desconto",
    requisito: "RF-07: o cupom BEMVINDO dá 10% de desconto em pedidos acima de R$ 100,00.",
    opcoes: [
      "Pedido de R$ 150,00 recebe R$ 15,00 de desconto.",
      "Pedido de R$ 100,00 recebe R$ 10,00 de desconto.",
      "Pedido de R$ 99,99 não recebe desconto.",
    ],
    defeito: 1,
    explicacao: "“Acima de R$ 100,00” exclui os R$ 100,00 exatos. O sistema aplicou o desconto no valor-limite, provavelmente com >= no lugar de >.",
    investigacao: "Eu testaria os valores em volta do limite (99,99, 100,00 e 100,01) e confirmaria com quem definiu o requisito se “acima de” é estrito. Depois olharia a comparação no código ou na API para registrar o defeito com a causa provável, e deixaria esses três valores na regressão.",
  },
  {
    titulo: "Rodada 2 — Cupom de uso único",
    requisito: "RF-08: cada cliente pode usar o cupom BEMVINDO uma única vez.",
    opcoes: [
      "Depois do primeiro uso, o botão “Aplicar cupom” fica desabilitado na tela.",
      "Uma chamada direta à API, com o mesmo cupom e o mesmo cliente, retorna 200 e aplica o desconto de novo.",
      "Na tela, uma segunda tentativa mostra “Cupom já utilizado”.",
    ],
    defeito: 1,
    explicacao: "A tela respeita a regra, mas a API não. A regra de negócio está só na interface, então qualquer cliente que chame a API diretamente, ou um segundo aplicativo, contorna o limite.",
    investigacao: "Eu reproduziria sem a interface, com a requisição mínima que repete o problema, e comprovaria no banco que o uso foi registrado duas vezes. A correção e o teste ficam na API, e a interface continua só com o fluxo da pessoa: regra de negócio se valida na camada certa.",
  },
];

function montarRodadas() {
  const alvo = document.getElementById("rodadas");
  let feitas = 0;
  rodadas.forEach((r, i) => {
    const bloco = document.createElement("div");
    bloco.className = "rodada";
    const idTitulo = "rodada-" + i;
    bloco.setAttribute("role", "group");
    bloco.setAttribute("aria-labelledby", idTitulo);
    bloco.innerHTML = `<h3 id="${idTitulo}"></h3><p class="requisito"></p><p>Qual comportamento é um defeito?</p><ul class="opcoes"></ul><div class="resposta" aria-live="polite"></div>`;
    bloco.querySelector("h3").textContent = r.titulo;
    bloco.querySelector(".requisito").textContent = r.requisito;
    const lista = bloco.querySelector(".opcoes");
    const botoes = r.opcoes.map((texto, n) => {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      b.className = "opcao";
      b.textContent = texto;
      b.addEventListener("click", () => responder(n));
      li.append(b);
      lista.append(li);
      return b;
    });
    function responder(escolha) {
      botoes.forEach((b, n) => {
        b.disabled = true;
        if (n === r.defeito) b.classList.add("defeito");
        if (n === escolha) b.classList.add("escolhida");
      });
      const acertou = escolha === r.defeito;
      const resposta = bloco.querySelector(".resposta");
      resposta.innerHTML = `<div class="explicacao"><h4></h4><p class="porque"></p><h4>Como eu investigaria</h4><p class="como"></p></div>`;
      resposta.querySelector("h4").textContent = acertou ? "Isso mesmo, é um defeito." : "O defeito era outro (destacado acima).";
      resposta.querySelector(".porque").textContent = r.explicacao;
      resposta.querySelector(".como").textContent = r.investigacao;
      bloco.classList.add("feita");
      feitas += 1;
      if (feitas === rodadas.length) concluirMissao(1);
    }
    alvo.append(bloco);
  });
}

// ---------- Missão 02: abas dos projetos ----------
function montarAbas() {
  const abas = [...document.querySelectorAll('[role="tab"]')];
  const vistas = new Set(["aba-qa"]);
  function abrir(aba) {
    abas.forEach((a) => {
      const ativa = a === aba;
      a.setAttribute("aria-selected", ativa);
      a.tabIndex = ativa ? 0 : -1;
      document.getElementById(a.getAttribute("aria-controls")).hidden = !ativa;
    });
    vistas.add(aba.id);
    if (vistas.has("aba-qa") && vistas.has("aba-g3")) concluirMissao(2);
  }
  abas.forEach((a, i) => {
    a.addEventListener("click", () => abrir(a));
    a.addEventListener("keydown", (e) => {
      const passo = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!passo) return;
      const prox = abas[(i + passo + abas.length) % abas.length];
      prox.focus();
      abrir(prox);
    });
  });
}

// ---------- Missão 03: fluxo de trabalho ----------
const etapas = [
  ["Requisito", "Começo pelo que foi pedido e por quem pediu. Se o requisito é ambíguo (“acima de”, “até”, “válido”), pergunto antes de testar."],
  ["Análise de risco", "Pergunto o que custa mais se falhar: dinheiro, dados de outra pessoa, acesso. O risco decide o que ganha mais cobertura e o que fica só no básico."],
  ["Cenários", "Cada requisito vira cenários positivos e negativos, com identificador próprio. Planejo por requisito, não por tela."],
  ["Automação", "Teste na camada certa: regra de negócio na API ou no banco, e a interface só com o fluxo do usuário. Playwright e TypeScript, com Page Object apenas para UI."],
  ["Execução", "Rodo por tipo e módulo e faço regressão antes de cada entrega. Falha intermitente é defeito: corrijo a espera e o isolamento, sem retry nem aumentar o tempo limite."],
  ["Evidências", "O resultado vem do relatório real da execução, nunca de um número escrito à mão. Registro no Jira e no Qase."],
  ["Defeitos", "Reprodução mínima, causa provável e o cenário que o cobre. Quem lê o defeito precisa reproduzir sem me perguntar nada."],
  ["Validação", "Reteste o defeito corrigido, rodo a regressão relacionada e o cenário passa a fazer parte da suíte."],
];

function montarFluxo() {
  const lista = document.getElementById("fluxo");
  const painel = document.getElementById("etapa");
  const vistas = new Set();
  etapas.forEach(([nome, texto], i) => {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-pressed", "false");
    b.textContent = nome;
    b.addEventListener("click", () => {
      lista.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      b.classList.add("visto");
      painel.innerHTML = "<h3></h3><p></p>";
      painel.querySelector("h3").textContent = `${i + 1}. ${nome}`;
      painel.querySelector("p").textContent = texto;
      vistas.add(i);
      if (vistas.size === etapas.length) concluirMissao(3);
    });
    li.append(b);
    lista.append(li);
  });
}

// ---------- Missão 04: competências ----------
function montarCompetencias() {
  document.querySelectorAll("#competencias details").forEach((d) =>
    d.addEventListener("toggle", () => { if (d.open) concluirMissao(4); })
  );
}

document.getElementById("reiniciar").addEventListener("click", () => {
  progresso = {};
  gravarProgresso(progresso);
  location.reload();
});

montarRodadas();
montarAbas();
montarFluxo();
montarCompetencias();
atualizarTrilhaEConquistas();
