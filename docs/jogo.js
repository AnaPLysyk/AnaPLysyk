// Missões, progresso e conquistas do portfólio. JavaScript puro, sem dependências.
// O progresso fica só no localStorage deste navegador.
(function () {
  "use strict";

  var CHAVE = "universo-ana-progresso";
  var conquistasDasMissoes = {
    1: "Olhar de QA: requisito, limite e camada certa",
    2: "Conhece os produtos: Prumo QA e Prumo G3",
    3: "Método: do requisito à evidência",
    4: "Trajetória: competências exploradas"
  };
  var proximaMissao = { 1: "#missao-2", 2: "#missao-3", 3: "#missao-4", 4: "#perfil" };
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(seletor, raiz) { return (raiz || document).querySelector(seletor); }
  function $$(seletor, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(seletor)); }

  /* ---------- Progresso ---------- */
  function lerProgresso() {
    try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; }
  }
  function gravarProgresso(p) {
    try { localStorage.setItem(CHAVE, JSON.stringify(p)); } catch (e) { /* navegação privada: segue sem gravar */ }
  }
  var memoria = lerProgresso();

  function concluirMissao(n) {
    if (memoria[n]) return;
    memoria[n] = true;
    gravarProgresso(memoria);
    atualizarTrilhaEConquistas();
    mostrarAviso(n);
  }

  function atualizarTrilhaEConquistas() {
    var total = 0;
    $$("#trilha a").forEach(function (a) {
      var feito = !!memoria[a.dataset.passo];
      if (feito) { total++; a.setAttribute("data-feito", ""); } else { a.removeAttribute("data-feito"); }
      a.setAttribute("aria-label", "Missão " + a.dataset.passo + ": " + a.textContent.replace(/^\d+/, "").trim() + (feito ? " (concluída)" : ""));
    });
    $("#trilha").style.setProperty("--pct", total * 25);
    $("#contador").innerHTML = "<b>" + total + "</b>/4";
    $("#resumo-conquistas").textContent = total + "/4";
    var lista = $("#conquistas");
    lista.innerHTML = "";
    [1, 2, 3, 4].forEach(function (n) {
      var li = document.createElement("li");
      var ganha = !!memoria[n];
      if (ganha) li.className = "ganha";
      li.innerHTML = "<i aria-hidden=\"true\">" + (ganha ? "✓" : "0" + n) + "</i><span>" + conquistasDasMissoes[n] +
        "<small>" + (ganha ? "Conquistada" : "Missão 0" + n + " · a conquistar") + "</small></span>";
      lista.appendChild(li);
    });
  }

  var temporizadorAviso;
  function mostrarAviso(n) {
    var aviso = $("#aviso-missao");
    var ultima = n === 4;
    aviso.innerHTML = "<small>Missão 0" + n + " concluída</small><p>" + conquistasDasMissoes[n] + "</p><div>" +
      "<a href=\"" + proximaMissao[n] + "\">" + (ultima ? "Ver perfil e contatos" : "Próxima missão") + " →</a>" +
      "<button type=\"button\">Fechar</button></div>";
    aviso.hidden = false;
    $("button", aviso).addEventListener("click", function () { aviso.hidden = true; });
    $("a", aviso).addEventListener("click", function () { aviso.hidden = true; });
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(function () { aviso.hidden = true; }, 9000);
  }

  /* ---------- Setas do teclado em abas e listas ---------- */
  function navegarComSetas(container, seletor, ativar) {
    container.addEventListener("keydown", function (e) {
      var itens = $$(seletor, container);
      var i = itens.indexOf(document.activeElement);
      if (i < 0) return;
      var novo = -1;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") novo = (i + 1) % itens.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") novo = (i - 1 + itens.length) % itens.length;
      else if (e.key === "Home") novo = 0;
      else if (e.key === "End") novo = itens.length - 1;
      if (novo < 0) return;
      e.preventDefault();
      itens[novo].focus();
      ativar(itens[novo], novo);
    });
  }
  function marcarAba(botoes, ativo) {
    botoes.forEach(function (b) {
      var sel = b === ativo;
      b.setAttribute("aria-selected", sel ? "true" : "false");
      b.tabIndex = sel ? 0 : -1;
    });
  }

  /* ---------- Missão 01: encontre o bug (casos fictícios) ---------- */
  var rodadas = [
    {
      titulo: "Cupom de desconto",
      requisito: "RF-07: o cupom BEMVINDO dá 10% de desconto em pedidos acima de R$ 100,00.",
      pergunta: "Três pedidos foram simulados. Qual deles mostra o defeito?",
      evidencias: [
        { barra: "checkout · pedido 1", corpo: recibo("150,00", "− R$ 15,00", "135,00"), legenda: "Pedido de R$ 150,00 recebe R$ 15,00 de desconto." },
        { barra: "checkout · pedido 2", corpo: recibo("100,00", "− R$ 10,00", "90,00"), legenda: "Pedido de R$ 100,00 recebe R$ 10,00 de desconto." },
        { barra: "checkout · pedido 3", corpo: recibo("99,99", "R$ 0,00", "99,99"), legenda: "Pedido de R$ 99,99 não recebe desconto." }
      ],
      defeito: 1,
      incorreto: "O pedido de R$ 100,00 recebeu R$ 10,00 de desconto.",
      esperado: "Sem desconto: R$ 100,00 não é “acima de” R$ 100,00.",
      observado: "Desconto de R$ 10,00 aplicado no valor exato do limite.",
      requisitoViolado: "RF-07. “Acima de” exclui o próprio valor. Provável causa: a regra usa <code>&gt;=</code> no lugar de <code>&gt;</code>.",
      investigacao: "Testo os valores de fronteira (99,99, 100,00 e 100,01), confirmo com o time se “acima de” é estrito e só então abro o defeito.",
      camadas: ["API"],
      camadaNota: "A regra de cálculo vive no serviço. A tela só exibe o resultado, então o teste certo é na API.",
      regressao: ["R$ 99,99 não recebe desconto", "R$ 100,00 não recebe desconto", "R$ 100,01 recebe o desconto"]
    },
    {
      titulo: "Cupom de uso único",
      requisito: "RF-08: cada cliente pode usar o cupom BEMVINDO uma única vez.",
      pergunta: "Três evidências do mesmo cliente. Qual delas revela o defeito?",
      evidencias: [
        { barra: "interface · checkout", corpo: "<div class=\"tela-sim\"><span class=\"btn-sim\" data-off>Aplicar cupom</span><span>Botão desabilitado após o primeiro uso.</span></div>", legenda: "O botão fica desabilitado na tela depois do primeiro uso." },
        { barra: "API · chamada direta", corpo: "<pre class=\"api\"><span class=\"m\">POST</span> /cupons/aplicar\n{ <span class=\"k\">\"cupom\"</span>: \"BEMVINDO\",\n  <span class=\"k\">\"cliente\"</span>: \"cli-42\" }\n\n<span class=\"ok\">200 OK</span>\n{ <span class=\"k\">\"desconto\"</span>: 10.00,\n  <span class=\"k\">\"usos\"</span>: 2 }</pre>", legenda: "Uma chamada direta à API com o mesmo cupom e o mesmo cliente retorna 200 e aplica o desconto de novo." },
        { barra: "interface · segunda tentativa", corpo: "<div class=\"tela-sim\"><span class=\"btn-sim\">Aplicar cupom</span><span class=\"aviso-sim\">Cupom já utilizado</span></div>", legenda: "A segunda tentativa pela tela mostra “Cupom já utilizado”." }
      ],
      defeito: 1,
      incorreto: "A API aplicou o cupom pela segunda vez para o mesmo cliente.",
      esperado: "Recusar o segundo uso, com erro de regra de negócio.",
      observado: "200 OK, desconto aplicado e contador de usos em 2.",
      requisitoViolado: "RF-08. A regra existe só na interface; a API não a aplica, então qualquer cliente HTTP contorna o bloqueio.",
      investigacao: "Reproduzo sem a interface, confirmo no banco o uso duplicado do cupom pelo cliente e levo o defeito para a API, onde a regra precisa morar.",
      camadas: ["API", "Banco"],
      camadaNota: "Corrijo e testo na API; no banco, confiro a contagem de usos e, se couber, uma restrição de unicidade.",
      regressao: ["Segunda aplicação via API é recusada", "Segunda aplicação pela tela continua recusada", "Outro cliente ainda pode usar o cupom uma vez"]
    }
  ];

  function recibo(subtotal, desconto, total) {
    return "<ul class=\"recibo\"><li><span>Subtotal</span><span>R$ " + subtotal + "</span></li>" +
      "<li><span>Cupom BEMVINDO</span><span class=\"desc\">" + desconto + "</span></li>" +
      "<li><span>Total</span><span>R$ " + total + "</span></li></ul>";
  }

  var respondidas = {};
  var casoAtual = 0;

  function montarRodadas() {
    var abas = $("#casos"), area = $("#rodadas");
    rodadas.forEach(function (r, i) {
      var aba = document.createElement("button");
      aba.type = "button"; aba.setAttribute("role", "tab");
      aba.id = "caso-aba-" + i; aba.setAttribute("aria-controls", "caso-" + i);
      aba.textContent = "Caso 0" + (i + 1) + " · " + r.titulo;
      abas.appendChild(aba);

      var sec = document.createElement("div");
      sec.className = "rodada"; sec.id = "caso-" + i;
      sec.setAttribute("role", "tabpanel"); sec.setAttribute("aria-labelledby", aba.id);
      var cartoes = r.evidencias.map(function (ev, k) {
        return "<button type=\"button\" class=\"evidencia\" data-i=\"" + k + "\">" +
          "<span class=\"ev-barra\" aria-hidden=\"true\"><i></i><i></i><i></i><span>" + ev.barra + "</span><b>fictício</b></span>" +
          "<span class=\"ev-corpo\">" + ev.corpo + "</span>" +
          "<span class=\"ev-legenda\">" + ev.legenda + "<span class=\"ev-acao\">Marcar como defeito</span></span></button>";
      }).join("");
      sec.innerHTML = "<div class=\"pasta\"><small>Requisito · simulação fictícia</small><p>" + r.requisito + "</p><p class=\"pergunta\">" + r.pergunta + "</p></div>" +
        "<div class=\"evidencias\">" + cartoes + "</div><div class=\"resposta\" aria-live=\"polite\"></div>";
      area.appendChild(sec);
      $$(".evidencia", sec).forEach(function (b) {
        b.addEventListener("click", function () { responder(i, +b.dataset.i); });
      });
    });
    var botoes = $$("button", abas);
    botoes.forEach(function (b, i) { b.addEventListener("click", function () { mostrarCaso(i); }); });
    navegarComSetas(abas, "button", function (_b, i) { mostrarCaso(i); });
    mostrarCaso(0);
  }

  function mostrarCaso(i) {
    casoAtual = i;
    var botoes = $$("#casos button");
    marcarAba(botoes, botoes[i]);
    $$(".rodada").forEach(function (s, k) { s.hidden = k !== i; });
  }

  function responder(i, escolha) {
    if (respondidas[i] !== undefined) return;
    respondidas[i] = escolha;
    var r = rodadas[i], sec = $("#caso-" + i);
    var acertou = escolha === r.defeito;
    $$(".evidencia", sec).forEach(function (b, k) {
      b.disabled = true;
      if (k === r.defeito) b.classList.add("defeito");
      if (k === escolha) b.classList.add("escolhida");
    });
    var camadas = ["Interface", "API", "Banco"].map(function (c) {
      return "<li" + (r.camadas.indexOf(c) >= 0 ? " class=\"on\"" : "") + ">" + c + "</li>";
    }).join("");
    $(".resposta", sec).innerHTML = "<div class=\"laudo\">" +
      "<div class=\"laudo-topo\"><h3>Laudo da investigação</h3><span class=\"selo " + (acertou ? "certo" : "outro") + "\">" +
      (acertou ? "Você encontrou" : "O defeito estava em outra evidência") + "</span></div>" +
      "<div><div class=\"passo\" data-n=\"1\"><h4>Comportamento incorreto</h4><p>" + r.incorreto + "</p>" +
      "<div class=\"vs\"><div class=\"esp\"><b>Esperado</b>" + r.esperado + "</div><div class=\"obs\"><b>Observado</b>" + r.observado + "</div></div></div></div>" +
      "<div><div class=\"passo\" data-n=\"2\"><h4>Requisito violado</h4><p>" + r.requisitoViolado + "</p></div></div>" +
      "<div><div class=\"passo\" data-n=\"3\"><h4>Como eu investigaria</h4><p>" + r.investigacao + "</p></div></div>" +
      "<div><div class=\"passo\" data-n=\"4\"><h4>Camada de validação</h4><ul class=\"camadas-ch\">" + camadas + "</ul><p>" + r.camadaNota + "</p></div></div>" +
      "<div class=\"passo fim\" data-n=\"5\" style=\"grid-column:1/-1\"><h4>Testes de regressão a acrescentar</h4><ul class=\"regressao\">" +
      r.regressao.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul></div></div>";
    $("#casos button:nth-child(" + (i + 1) + ")").setAttribute("data-feito", "");
    if (Object.keys(respondidas).length === rodadas.length) concluirMissao(1);
  }

  /* ---------- Missão 02: projetos ---------- */
  var projetos = {
    qa: {
      moldura: "Prumo QA",
      resumo: "Plataforma para organizar testes, execuções e agentes de automação. As capturas usam dados fictícios (“Loja Demo”).",
      imagens: [
        { id: "qa-inicio", titulo: "Início", legenda: "Visão inicial do projeto de testes." },
        { id: "qa-testes", titulo: "Testes", legenda: "Casos de teste organizados por área." },
        { id: "qa-runs", titulo: "Execuções", legenda: "Execuções com resultado por caso." },
        { id: "qa-agentes", titulo: "Agentes", legenda: "Agentes que rodam a automação." }
      ],
      facetas: {
        desafio: "<p>Reunir casos de teste, execuções e resultados em um lugar só, para enxergar o estado da qualidade sem juntar planilhas e relatórios soltos.</p>",
        construcao: "<p>Aplicação web com telas para testes, execuções e agentes. Eu a uso como laboratório: cada recurso nasce de uma necessidade real de quem testa.</p>",
        testes: "<p>O produto é de testes e é testado: cenários de interface e de API automatizados com Playwright, com status vindo de relatórios reais, nunca de números inventados.</p>",
        tecnologias: ["Playwright", "TypeScript", "Testes de API", "Relatórios de execução"]
      },
      links: [["Apresentação e documentação pública", "https://prumo-qa-docs.onrender.com/"], ["Releases públicas", "https://github.com/AnaPLysyk/Prumo-QA-Releases"]]
    },
    g3: {
      moldura: "Prumo G3",
      resumo: "Plataforma para criar e publicar sites com editor, modelos e componentes como agendamento e cardápio. É também onde pratico arquitetura e testes de ponta a ponta.",
      imagens: [
        { id: "g3-inicio", titulo: "Início", legenda: "Página de entrada da plataforma." },
        { id: "g3-como-funciona", titulo: "Como funciona", legenda: "Documentação pública do fluxo de criação." },
        { id: "g3-explorador", titulo: "Explore sites", legenda: "Vitrine de sites publicados (recorte)." }
      ],
      facetas: {
        desafio: "<p>Deixar uma pessoa sem conhecimento técnico montar, editar e publicar o próprio site, com uma conta, dados e endereço público só dela.</p>",
        construcao: "<p>Frontend em React e TypeScript, API em Fastify e persistência em PostgreSQL. O código é separado em plataforma, sites gerados e compartilhado, e é privado.</p>",
        testes: "<p>112 arquivos de feature em Gherkin, com 828 casos identificados (<code>@CT-</code>). 11 arquivos são executáveis no Playwright e 101 documentam testes que seguem em código. Os números vêm do repositório, não de uma rodada.</p>",
        tecnologias: ["React", "TypeScript", "Fastify", "PostgreSQL", "Playwright", "Gherkin / BDD", "OpenAPI"]
      },
      links: [["Abrir o Prumo G3", "https://prumog3.onrender.com"]]
    },
    orq: {
      moldura: "QA Orchestrator · ilustração do ciclo",
      resumo: "Projeto complementar: orquestra o ciclo de uma execução de testes. Código privado, sem capturas; o desenho ao lado é uma ilustração do ciclo, não uma tela.",
      imagens: [],
      facetas: {
        desafio: "<p>Dar a uma execução de testes um caminho claro, da definição ao relatório, com resultado PASS, FAIL ou BLOCKED explicado.</p>",
        construcao: "<p>Cada etapa do ciclo tem sua responsabilidade: cadastro, contrato, gate, pré-condições, execução, classificação, histórico e relatório.</p>",
        testes: "<p>Os cenários cobrem o caminho feliz e os bloqueios, e distinguem falha do produto de falha de ambiente.</p>",
        tecnologias: ["TypeScript", "Playwright", "Relatórios PASS / FAIL / BLOCKED"]
      },
      links: []
    }
  };
  var projetoAtual = "qa", facetaAtual = "desafio", imagemAtual = 0;
  var projetosVistos = {};

  function montarProjetos() {
    var abas = $$("#projetos button");
    abas.forEach(function (b) {
      b.addEventListener("click", function () { escolherProjeto(b.dataset.projeto, true); });
    });
    navegarComSetas($("#projetos"), "button", function (b) { escolherProjeto(b.dataset.projeto, true); });
    var facetas = $$("#facetas button");
    facetas.forEach(function (b) {
      b.addEventListener("click", function () { escolherFaceta(b.dataset.faceta); });
    });
    navegarComSetas($("#facetas"), "button", function (b) { escolherFaceta(b.dataset.faceta); });
    $$("[data-ir-projeto]").forEach(function (a) {
      a.addEventListener("click", function () { escolherProjeto(a.dataset.irProjeto, true); });
    });
    escolherProjeto("qa", false);
  }

  function escolherProjeto(id, marcarVisto) {
    var abas = $$("#projetos button");
    if (marcarVisto) marcarProjetoVisto(projetoAtual); // o projeto que estava na tela até aqui também foi visto
    var ativo = abas.filter(function (b) { return b.dataset.projeto === id; })[0];
    marcarAba(abas, ativo);
    $("#painel-info").setAttribute("aria-labelledby", ativo.id);
    projetoAtual = id; imagemAtual = 0;
    var p = projetos[id];
    $("#resumo").textContent = p.resumo;
    $("#moldura-titulo").textContent = p.moldura;
    $("#moldura").setAttribute("data-tipo", id === "orq" ? "ilustracao" : "app");
    $("#links-projeto").innerHTML = p.links.map(function (l) { return "<a href=\"" + l[1] + "\">" + l[0] + "</a>"; }).join("");
    var mini = $("#miniaturas");
    mini.innerHTML = "";
    p.imagens.forEach(function (im, k) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Ver tela: " + im.titulo);
      b.innerHTML = "<img src=\"img/" + im.id + ".webp\" alt=\"\" loading=\"lazy\" width=\"90\" height=\"56\">";
      b.addEventListener("click", function () { mostrarImagem(k); });
      mini.appendChild(b);
    });
    mini.hidden = p.imagens.length === 0;
    $("#ilustracao-orq").hidden = id !== "orq";
    $("#vitrine-img").hidden = id === "orq";
    if (id === "orq") { $("#vitrine-legenda").textContent = "Ciclo ilustrativo de uma execução. Não é uma captura de tela."; }
    else mostrarImagem(0);
    escolherFaceta(facetaAtual);
    if (marcarVisto) marcarProjetoVisto(id);
  }

  function mostrarImagem(k) {
    var p = projetos[projetoAtual], im = p.imagens[k];
    if (!im) return;
    imagemAtual = k;
    var el = $("#vitrine-img");
    $$("#miniaturas button").forEach(function (b, n) {
      if (n === k) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
    $("#vitrine-legenda").textContent = im.legenda;
    var novo = "img/" + im.id + ".webp";
    if (el.getAttribute("src") === novo) return;
    if (reduzido || !el.getAttribute("src")) { el.src = novo; el.alt = im.titulo + " — " + p.moldura; return; }
    el.classList.add("troca");
    setTimeout(function () {
      el.src = novo; el.alt = im.titulo + " — " + p.moldura;
      el.onload = function () { el.classList.remove("troca"); };
      setTimeout(function () { el.classList.remove("troca"); }, 600);
    }, 220);
  }

  function escolherFaceta(f) {
    facetaAtual = f;
    marcarAba($$("#facetas button"), $$("#facetas button").filter(function (b) { return b.dataset.faceta === f; })[0]);
    var conteudo = projetos[projetoAtual].facetas[f];
    var alvo = $("#faceta-texto");
    if (Array.isArray(conteudo)) {
      alvo.innerHTML = "<ul class=\"tec\">" + conteudo.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>";
    } else alvo.innerHTML = conteudo;
  }

  function marcarProjetoVisto(id) {
    projetosVistos[id] = true;
    if (projetosVistos.qa && projetosVistos.g3) concluirMissao(2);
  }

  /* ---------- Missão 03: como eu trabalho ---------- */
  var etapas = [
    { nome: "Requisito", texto: "Leio o requisito procurando o que está ambíguo, faltando ou impossível de testar, antes de qualquer teste.",
      exemplo: "<blockquote>RF-07: o cupom BEMVINDO dá 10% de desconto em pedidos acima de R$ 100,00.</blockquote><p class=\"nota\">Pergunto ao time: “acima de” inclui R$ 100,00 exatos? Vale para o frete? Soma com outros cupons?</p>" },
    { nome: "Análise de risco", texto: "Pergunto o que custa mais se falhar e onde o defeito é mais provável. Isso decide onde testar primeiro.",
      exemplo: "<ul><li><b>ALTO</b><span>Limite de R$ 100,00: erro vira desconto indevido.</span></li><li><b>ALTO</b><span>Uso repetido do cupom pelo mesmo cliente.</span></li><li><b>BAIXO</b><span>Texto da mensagem de cupom inválido.</span></li></ul>" },
    { nome: "Cenários", texto: "Transformo o requisito em casos objetivos, com valores de fronteira, rastreáveis por identificador.",
      exemplo: "<ul><li><b>CT-07.1</b><span>R$ 99,99 não recebe desconto.</span></li><li><b>CT-07.2</b><span>R$ 100,00 não recebe desconto.</span></li><li><b>CT-07.3</b><span>R$ 100,01 recebe 10% de desconto.</span></li></ul>" },
    { nome: "Automação", texto: "Automatizo o que se repete e dá retorno, na camada mais barata que prova a regra: API antes da interface.",
      exemplo: "<pre><span class=\"c\">// ilustrativo</span>\n<span class=\"k\">test</span>(<span class=\"s\">\"R$ 100,00 não recebe desconto\"</span>, <span class=\"k\">async</span> ({ request }) =&gt; {\n  <span class=\"k\">const</span> resposta = <span class=\"k\">await</span> request.post(<span class=\"s\">\"/pedidos/simular\"</span>, {\n    data: { cupom: <span class=\"s\">\"BEMVINDO\"</span>, total: 100.0 },\n  });\n  expect(resposta.status()).toBe(200);\n  expect((<span class=\"k\">await</span> resposta.json()).desconto).toBe(0);\n});</pre>" },
    { nome: "Execução", texto: "Rodo no ambiente certo, com dados controlados, e separo falha do produto de falha do ambiente.",
      exemplo: "<ul><li><b>CT-07.1</b><span><span class=\"marca-ok\">PASS</span> sem desconto em R$ 99,99</span></li><li><b>CT-07.2</b><span><span class=\"marca-no\">FAIL</span> desconto de R$ 10,00 em R$ 100,00</span></li><li><b>CT-07.3</b><span><span class=\"marca-ok\">PASS</span> desconto em R$ 100,01</span></li></ul><p class=\"nota\">Resultado de exemplo, não é uma execução real.</p>" },
    { nome: "Evidências", texto: "Guardo o suficiente para qualquer pessoa reproduzir e confiar no resultado, sem depender da minha memória.",
      exemplo: "<ul><li><b>REQUISIÇÃO</b><span>Corpo enviado e resposta recebida (JSON).</span></li><li><b>TELA</b><span>Captura do total exibido ao cliente.</span></li><li><b>CONTEXTO</b><span>Versão, ambiente, data e dados usados.</span></li></ul>" },
    { nome: "Defeitos", texto: "Registro o defeito com passos, esperado, observado e impacto, ligado ao requisito.",
      exemplo: "<ul><li><b>TÍTULO</b><span>Cupom aplicado em pedido de exatamente R$ 100,00</span></li><li><b>ESPERADO</b><span>Sem desconto (RF-07: “acima de”)</span></li><li><b>OBSERVADO</b><span>Desconto de R$ 10,00</span></li><li><b>IMPACTO</b><span>Alto: desconto indevido em dinheiro</span></li></ul>" },
    { nome: "Validação", texto: "Depois da correção, refaço o teste do defeito e rodo a regressão para garantir que nada ao redor quebrou.",
      exemplo: "<ul><li><b>RETESTE</b><span><span class=\"marca-ok\">PASS</span> CT-07.2 passou a negar o desconto</span></li><li><b>REGRESSÃO</b><span><span class=\"marca-ok\">PASS</span> CT-07.1, CT-07.3 e RF-08 seguem corretos</span></li><li><b>FECHAMENTO</b><span>Defeito encerrado com a evidência anexada.</span></li></ul>" }
  ];
  var etapasVistas = {};
  var etapaAtual = -1;

  function montarFluxo() {
    var lista = $("#fluxo");
    etapas.forEach(function (e, i) {
      var li = document.createElement("li");
      li.innerHTML = "<button type=\"button\" aria-pressed=\"false\"><span class=\"no\" aria-hidden=\"true\">" + (i + 1) +
        "</span><span class=\"nome-no\">" + e.nome + "</span></button>";
      $("button", li).addEventListener("click", function () { mostrarEtapa(i); });
      lista.appendChild(li);
    });
    navegarComSetas(lista, "button", function (_b, i) { mostrarEtapa(i); });
    window.addEventListener("resize", desenharFio);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(desenharFio);
    desenharFio();
  }

  function desenharFio() {
    var rota = $("#rota"), svg = $("#rota-fio");
    var nos = $$("#fluxo .no");
    if (!nos.length || getComputedStyle(svg).display === "none") return;
    var base = rota.getBoundingClientRect();
    var pts = nos.map(function (n) {
      var r = n.getBoundingClientRect();
      return { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2 };
    });
    svg.setAttribute("viewBox", "0 0 " + base.width + " " + base.height);
    var html = "";
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], mx = (a.x + b.x) / 2;
      var d = "M" + a.x + " " + a.y + " C" + mx + " " + a.y + " " + mx + " " + b.y + " " + b.x + " " + b.y;
      html += "<path class=\"base\" d=\"" + d + "\"/><path class=\"luz" + (etapasVistas[i + 1] ? " on" : "") + "\" pathLength=\"1\" d=\"" + d + "\"/>";
    }
    svg.innerHTML = html;
  }

  function mostrarEtapa(i) {
    etapaAtual = i;
    etapasVistas[i] = true;
    var botoes = $$("#fluxo button");
    botoes.forEach(function (b, k) {
      b.setAttribute("aria-pressed", k === i ? "true" : "false");
      b.classList.toggle("visto", !!etapasVistas[k]);
    });
    $$("#rota-fio .luz").forEach(function (l, k) { l.classList.toggle("on", !!etapasVistas[k + 1]); });
    var e = etapas[i];
    var alvo = $("#etapa");
    alvo.innerHTML = "<div class=\"etapa-grade\"><div class=\"etapa-texto\"><h3><span>Etapa " + (i + 1) + " de 8</span>" + e.nome + "</h3><p>" + e.texto + "</p>" +
      "<div class=\"etapa-nav\"><button type=\"button\" data-dir=\"-1\"" + (i === 0 ? " disabled" : "") + ">← Anterior</button>" +
      "<button type=\"button\" data-dir=\"1\"" + (i === etapas.length - 1 ? " disabled" : "") + ">Próxima →</button></div></div>" +
      "<div class=\"exemplo\"><small>exemplo fictício</small>" + e.exemplo + "</div></div>";
    $$(".etapa-nav button", alvo).forEach(function (b) {
      b.addEventListener("click", function () { mostrarEtapa(i + +b.dataset.dir); });
    });
    var vistas = Object.keys(etapasVistas).length;
    $("#status-3").textContent = vistas < etapas.length ? "Etapas vistas: " + vistas + " de 8" : "Caminho completo: as 8 etapas foram vistas.";
    if (vistas === etapas.length) concluirMissao(3);
  }

  /* ---------- Missão 04: trajetória ---------- */
  var competencias = [
    { nome: "Automação E2E e de interface", texto: "Playwright e TypeScript: fluxos de usuário com seletores estáveis e esperas por estado, não por tempo." },
    { nome: "Testes de API e contratos", texto: "Valido status, corpo e erros, e provo regras que não podem depender da tela, como no caso do cupom de uso único." },
    { nome: "Dados", texto: "SQL e PostgreSQL para conferir o que a aplicação realmente gravou e preparar dados de teste controlados." },
    { nome: "Funcionais, regressivos e E2E", texto: "Do teste manual exploratório à regressão automatizada, escolhendo a camada mais barata que prova o comportamento." },
    { nome: "CI/CD", texto: "Execução dos testes automaticamente a cada mudança, com resultado visível no pipeline." },
    { nome: "Rastreabilidade e defeitos", texto: "Jira e Qase: do requisito ao caso de teste, ao resultado e ao defeito, com evidência." }
  ];
  var competenciasVistas = {};

  function montarCompetencias() {
    var botoes = $$(".comp");
    botoes.forEach(function (b) {
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () { abrirCompetencia(+b.dataset.comp); });
    });
  }
  function abrirCompetencia(i) {
    competenciasVistas[i] = true;
    $$(".comp").forEach(function (b) { b.setAttribute("aria-pressed", +b.dataset.comp === i ? "true" : "false"); });
    var c = competencias[i];
    $("#leitura").innerHTML = "<b>" + c.nome + "</b>" + c.texto;
    var n = Object.keys(competenciasVistas).length;
    $("#status-4").textContent = "Competências exploradas: " + n + " de " + competencias.length;
    concluirMissao(4);
  }

  /* ---------- Página: seção atual, revelação e reinício ---------- */
  function observarPagina() {
    var passos = {};
    $$("#trilha a").forEach(function (a) { passos[a.getAttribute("href").slice(1)] = a; });
    if (!("IntersectionObserver" in window)) { $$(".revela").forEach(function (e) { e.classList.add("visivel"); }); return; }
    var secoes = new IntersectionObserver(function (itens) {
      itens.forEach(function (it) {
        var link = passos[it.target.id];
        if (it.isIntersecting) {
          $$("#trilha a").forEach(function (a) { a.removeAttribute("data-atual"); a.removeAttribute("aria-current"); });
          if (link) { link.setAttribute("data-atual", ""); link.setAttribute("aria-current", "true"); }
          if (it.target.id === "missao-2") marcarProjetoVisto(projetoAtual);
        }
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    $$(".missao").forEach(function (s) { secoes.observe(s); });
    var revelar = new IntersectionObserver(function (itens) {
      itens.forEach(function (it) { if (it.isIntersecting) { it.target.classList.add("visivel"); revelar.unobserve(it.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$(".cabeca, .vitrine, .rota, .trajetoria, .perfil-corpo, .conquistas-bloco").forEach(function (e) {
      e.classList.add("revela"); revelar.observe(e);
    });
  }

  $("#reiniciar").addEventListener("click", function () {
    try { localStorage.removeItem(CHAVE); } catch (e) { /* sem armazenamento: nada a limpar */ }
    memoria = {};
    window.location.hash = "";
    window.location.reload();
  });

  montarRodadas();
  montarProjetos();
  montarFluxo();
  montarCompetencias();
  atualizarTrilhaEConquistas();
  observarPagina();
  // Missões já concluídas em visitas anteriores aparecem marcadas nos casos.
  if (memoria[1]) $$("#casos button").forEach(function (b) { b.setAttribute("data-feito", ""); });
})();
