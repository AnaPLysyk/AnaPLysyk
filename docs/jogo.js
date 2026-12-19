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
    agendarFechamentoDoAviso(aviso, 12000);
  }
  // O aviso não some enquanto o mouse ou o foco do teclado estiverem nele.
  function agendarFechamentoDoAviso(aviso, ms) {
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(function () {
      if (aviso.matches(":hover") || aviso.contains(document.activeElement)) { agendarFechamentoDoAviso(aviso, 4000); return; }
      aviso.hidden = true;
    }, ms);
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
      evidencias: [
        { barra: "checkout · pedido 1", corpo: recibo("150,00", "− R$ 15,00", "135,00") },
        { barra: "checkout · pedido 2", corpo: recibo("100,00", "− R$ 10,00", "90,00") },
        { barra: "checkout · pedido 3", corpo: recibo("99,99", "R$ 0,00", "99,99") }
      ],
      defeito: 1,
      rf: "RF-07",
      esperado: "Sem desconto: R$ 100,00 não é “acima de” R$ 100,00.",
      observado: "Desconto de R$ 10,00 no valor exato do limite.",
      causa: "A regra usa <code>&gt;=</code> no lugar de <code>&gt;</code>.",
      investigacao: "Testo a fronteira (99,99, 100,00 e 100,01) e pergunto a quem definiu o requisito se “acima de” é estrito.",
      camadas: ["API"],
      regressao: ["R$ 99,99 não recebe desconto", "R$ 100,00 não recebe desconto", "R$ 100,01 recebe o desconto"]
    },
    {
      titulo: "Cupom de uso único",
      requisito: "RF-08: cada cliente pode usar o cupom BEMVINDO uma única vez.",
      evidencias: [
        { barra: "interface · checkout", corpo: "<div class=\"tela-sim\"><span class=\"btn-sim\" data-off>Aplicar cupom</span><span>Botão desabilitado após o primeiro uso.</span></div>" },
        { barra: "API · chamada direta", corpo: "<pre class=\"api\"><span class=\"m\">POST</span> /cupons/aplicar\n{ <span class=\"k\">\"cupom\"</span>: \"BEMVINDO\",\n  <span class=\"k\">\"cliente\"</span>: \"cli-42\" }\n\n<span class=\"ok\">200 OK</span>\n{ <span class=\"k\">\"desconto\"</span>: 10.00,\n  <span class=\"k\">\"usos\"</span>: 2 }</pre>" },
        { barra: "interface · segunda tentativa", corpo: "<div class=\"tela-sim\"><span class=\"btn-sim\">Aplicar cupom</span><span class=\"aviso-sim\">Cupom já utilizado</span></div>" }
      ],
      defeito: 1,
      rf: "RF-08",
      esperado: "Segundo uso recusado, com erro de regra de negócio.",
      observado: "200 OK, desconto aplicado e contador de usos em 2.",
      causa: "A regra existe só na interface; a API não a aplica.",
      investigacao: "Reproduzo sem a interface e olho no banco se o uso foi registrado duas vezes.",
      camadas: ["API", "Banco"],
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
          "<span class=\"ev-barra\" aria-hidden=\"true\"><i></i><i></i><i></i><span>" + ev.barra + "</span></span>" +
          "<span class=\"ev-corpo\">" + ev.corpo + "</span>" +
          "<span class=\"ev-legenda\"><span class=\"ev-acao\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M5 21V4m0 0h11l-2 4 2 4H5\"/></svg>Marcar como defeito</span></span></button>";
      }).join("");
      sec.innerHTML = "<div class=\"pasta\"><small><b>1</b> Leia o requisito · dados fictícios</small><p>" + r.requisito + "</p></div>" +
        "<p class=\"passo-dica\"><b>2</b> Qual evidência contradiz o requisito? Toque nela.</p>" +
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
      "<div class=\"laudo-topo\"><h3>Laudo</h3><span class=\"selo " + (acertou ? "certo" : "outro") + "\">" +
      (acertou ? "Você encontrou" : "O defeito estava em outra evidência") + "</span><span class=\"rf\">" + r.rf + "</span></div>" +
      "<div class=\"vs\"><div class=\"esp\"><b>Esperado</b>" + r.esperado + "</div><div class=\"obs\"><b>Observado</b>" + r.observado + "</div></div>" +
      "<div class=\"bloco\"><h4>Causa provável</h4><p>" + r.causa + "</p></div>" +
      "<div class=\"bloco\"><h4>Como eu investigaria</h4><p>" + r.investigacao + "</p></div>" +
      "<div class=\"bloco\"><h4>Onde testar</h4><ul class=\"camadas-ch\">" + camadas + "</ul></div>" +
      "<div class=\"bloco largo\"><h4>Regressão a acrescentar</h4><ul class=\"regressao\">" +
      r.regressao.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul></div></div>";
    var laudo = $(".resposta", sec);
    laudo.setAttribute("tabindex", "-1");
    laudo.focus({ preventScroll: true });
    $("#casos button:nth-child(" + (i + 1) + ")").setAttribute("data-feito", "");
    if (Object.keys(respondidas).length === rodadas.length) concluirMissao(1);
  }

  /* ---------- Missão 02: projetos ---------- */
  var projetos = {
    qa: {
      moldura: "Prumo QA",
      resumo: "Aplicativo desktop que reúne casos, planos, execuções e evidências de teste, com integração a Jira, Qase e GitHub.",
      imagens: [
        { id: "qa-inicio", titulo: "Início" },
        { id: "qa-testes", titulo: "Testes" },
        { id: "qa-runs", titulo: "Execuções" },
        { id: "qa-agentes", titulo: "Agentes" }
      ],
      facetas: {
        desafio: "<p>Quem faz QA espalha o trabalho entre Jira, planilhas, Qase e terminais. Aqui fica tudo em um lugar, com os dados no computador da pessoa.</p>",
        construcao: "<p>Uma pasta por tela, no front e no back, para achar a origem de uma regressão sem atravessar o sistema.</p>",
        testes: "<p>Testes unitários no produto; smoke, regressão e E2E em um repositório separado. Um laboratório fictício, com defeitos conhecidos, mede onde o Prumo acerta e onde falha.</p>",
        tecnologias: ["Electron", "TypeScript", "Zod", "MCP", "GitHub Actions"]
      },
      links: [["Apresentação e documentação pública", "https://prumo-qa-docs.onrender.com/"], ["Releases públicas", "https://github.com/AnaPLysyk/Prumo-QA-Releases"]]
    },
    g3: {
      moldura: "Prumo G3",
      resumo: "Cria e publica sites com editor, modelos e componentes como agendamento e cardápio.",
      imagens: [
        { id: "g3-inicio", titulo: "Início" },
        { id: "g3-como-funciona", titulo: "Como funciona" },
        { id: "g3-explorador", titulo: "Explore sites" }
      ],
      facetas: {
        desafio: "<p>Qualquer pessoa montar e publicar o próprio site, com conta, dados e endereço só dela.</p>",
        construcao: "<p>React e TypeScript no front, Fastify na API e PostgreSQL. Código dividido em plataforma, sites gerados e compartilhado.</p>",
        testes: "<div class=\"numeros\"><div><b>828</b><span>cenários<br>@CT-</span></div><div><b>112</b><span>arquivos de<br>feature</span></div><div><b>11</b><span>já executam<br>em Gherkin</span></div></div><p class=\"nota-num\">Contagem do repositório, não de uma rodada.</p>",
        tecnologias: ["React", "TypeScript", "Fastify", "PostgreSQL", "Playwright", "Gherkin / BDD", "OpenAPI"]
      },
      links: [["Abrir o Prumo G3", "https://prumog3.onrender.com"]]
    },
    orq: {
      moldura: "QA Orchestrator · ilustração do ciclo",
      resumo: "Agente de QA em Docker que só executa o que cada projeto declarou. O desenho é uma ilustração, não uma tela.",
      imagens: [],
      facetas: {
        desafio: "<p>Automatizar a rotina de QA sem virar um shell remoto: qualquer pedido fora do que o projeto declarou é recusado, com motivo.</p>",
        construcao: "<p>O projeto declara o que pode rodar em <code>qa.project.json</code>. Cada execução gera JSON e Markdown com PASS, FAIL ou BLOCKED e a evidência.</p>",
        testes: "<p>Modelos de suíte que separam API, banco e UI, com comandos para criar e verificar essa estrutura em outro projeto.</p>",
        tecnologias: ["Node.js", "Docker", "Ruby / RSpec", "GitHub Actions"]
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
    if (id !== "orq") mostrarImagem(0);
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
    $("#moldura-titulo").textContent = p.moldura + " · " + im.titulo;
    var novo = "img/" + im.id + ".webp";
    if (el.getAttribute("src") === novo) return;
    if (reduzido || !el.getAttribute("src")) { el.src = novo; el.alt = im.titulo + ", " + p.moldura; return; }
    el.classList.add("troca");
    setTimeout(function () {
      el.src = novo; el.alt = im.titulo + ", " + p.moldura;
      el.onload = function () { el.classList.remove("troca"); };
      setTimeout(function () { el.classList.remove("troca"); }, 600);
    }, 220);
  }

  function escolherFaceta(f) {
    facetaAtual = f;
    marcarAba($$("#facetas button"), $$("#facetas button").filter(function (b) { return b.dataset.faceta === f; })[0]);
    var conteudo = projetos[projetoAtual].facetas[f];
    var alvo = $("#faceta-texto");
    alvo.setAttribute("aria-labelledby", "faceta-" + f);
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
    { nome: "Requisito", texto: "Procuro o que está ambíguo, faltando ou impossível de testar.",
      exemplo: "<blockquote>RF-07: o cupom BEMVINDO dá 10% de desconto em pedidos acima de R$ 100,00.</blockquote><p class=\"nota\">Pergunto ao time: “acima de” inclui R$ 100,00 exatos? Vale para o frete? Soma com outros cupons?</p>" },
    { nome: "Análise de risco", texto: "O que custa mais se falhar decide onde testar primeiro.",
      exemplo: "<ul><li><b>ALTO</b><span>Limite de R$ 100,00: erro vira desconto indevido.</span></li><li><b>ALTO</b><span>Uso repetido do cupom pelo mesmo cliente.</span></li><li><b>BAIXO</b><span>Texto da mensagem de cupom inválido.</span></li></ul>" },
    { nome: "Cenários", texto: "Casos objetivos, com valores de fronteira e identificador.",
      exemplo: "<ul><li><b>CT-07.1</b><span>R$ 99,99 não recebe desconto.</span></li><li><b>CT-07.2</b><span>R$ 100,00 não recebe desconto.</span></li><li><b>CT-07.3</b><span>R$ 100,01 recebe 10% de desconto.</span></li></ul>" },
    { nome: "Automação", texto: "Na camada mais barata que prova a regra: API antes da interface.",
      exemplo: "<pre><span class=\"k\">test</span>(<span class=\"s\">\"R$ 100,00 não recebe desconto\"</span>, <span class=\"k\">async</span> ({ request }) =&gt; {\n  <span class=\"k\">const</span> resposta = <span class=\"k\">await</span> request.post(<span class=\"s\">\"/pedidos/simular\"</span>, {\n    data: { cupom: <span class=\"s\">\"BEMVINDO\"</span>, total: 100.0 },\n  });\n  expect(resposta.status()).toBe(200);\n  expect((<span class=\"k\">await</span> resposta.json()).desconto).toBe(0);\n});</pre>" },
    { nome: "Execução", texto: "Por tipo e módulo, com dados de teste isolados.",
      exemplo: "<ul><li><b>CT-07.1</b><span><span class=\"marca-ok\">PASS</span> sem desconto em R$ 99,99</span></li><li><b>CT-07.2</b><span><span class=\"marca-no\">FAIL</span> desconto de R$ 10,00 em R$ 100,00</span></li><li><b>CT-07.3</b><span><span class=\"marca-ok\">PASS</span> desconto em R$ 100,01</span></li></ul>" },
    { nome: "Evidências", texto: "O resultado vem do relatório real da execução.",
      exemplo: "<ul><li><b>REQUISIÇÃO</b><span>Corpo enviado e resposta recebida (JSON).</span></li><li><b>TELA</b><span>Captura do total exibido ao cliente.</span></li><li><b>CONTEXTO</b><span>Versão, ambiente, data e dados usados.</span></li></ul>" },
    { nome: "Defeitos", texto: "Reprodução mínima e análise de causa-raiz.",
      exemplo: "<ul><li><b>TÍTULO</b><span>Cupom aplicado em pedido de exatamente R$ 100,00</span></li><li><b>ESPERADO</b><span>Sem desconto (RF-07: “acima de”)</span></li><li><b>OBSERVADO</b><span>Desconto de R$ 10,00</span></li><li><b>IMPACTO</b><span>Alto: desconto indevido em dinheiro</span></li></ul>" },
    { nome: "Validação", texto: "Reteste do defeito e regressão antes da entrega.",
      exemplo: "<ul><li><b>RETESTE</b><span><span class=\"marca-ok\">PASS</span> CT-07.2 passou a negar o desconto</span></li><li><b>REGRESSÃO</b><span><span class=\"marca-ok\">PASS</span> CT-07.1, CT-07.3 e RF-08 seguem corretos</span></li><li><b>FECHAMENTO</b><span>Defeito encerrado com a evidência anexada.</span></li></ul>" }
  ];
  // Um ícone por etapa (traços de 24x24, desenhados para este projeto).
  var iconesDasEtapas = [
    "<path d=\"M7 3h7l4 4v14H7z\"/><path d=\"M14 3v4h4M9.5 12h5M9.5 16h5\"/>",
    "<path d=\"M12 3 2.5 20h19z\"/><path d=\"M12 10v4.5M12 17.5v.01\"/>",
    "<path d=\"M9 6h11M9 12h11M9 18h11\"/><path d=\"m3.5 6 1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2\"/>",
    "<path d=\"m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14\"/>",
    "<path d=\"M8 5v14l11-7z\"/>",
    "<rect x=\"3.5\" y=\"5\" width=\"17\" height=\"14\" rx=\"2\"/><circle cx=\"9\" cy=\"10.5\" r=\"1.5\"/><path d=\"m4 17 5-4 3 2.5 3-3 5 4\"/>",
    "<rect x=\"7.5\" y=\"8.5\" width=\"9\" height=\"10\" rx=\"4.5\"/><path d=\"M9 8.5a3 3 0 0 1 6 0M12 12v6M3.5 12.5h4M16.5 12.5h4M4.5 6.5 8 9.5M19.5 6.5 16 9.5M4.5 18 8 15.5M19.5 18 16 15.5\"/>",
    "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"m8 12.5 2.8 2.8L16 9.5\"/>"
  ];
  var etapasVistas = {};
  var etapaAtual = -1;

  function montarFluxo() {
    var lista = $("#fluxo");
    etapas.forEach(function (e, i) {
      var li = document.createElement("li");
      li.innerHTML = "<button type=\"button\" aria-pressed=\"false\"><span class=\"no\" aria-hidden=\"true\">" +
        "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\">" + iconesDasEtapas[i] + "</svg></span>" +
        "<span class=\"nome-no\"><small aria-hidden=\"true\">0" + (i + 1) + "</small>" + e.nome + "</span></button>";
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

  function mostrarEtapa(i, dirDoFoco) {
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
      b.addEventListener("click", function () { mostrarEtapa(i + +b.dataset.dir, b.dataset.dir); });
    });
    if (dirDoFoco) {
      var destino = $(".etapa-nav button[data-dir=\"" + dirDoFoco + "\"]:not(:disabled)", alvo) || $(".etapa-nav button:not(:disabled)", alvo);
      if (destino) destino.focus({ preventScroll: true });
    }
    var vistas = Object.keys(etapasVistas).length;
    $("#status-3").textContent = vistas < etapas.length ? "Etapas vistas: " + vistas + " de 8" : "Caminho completo: as 8 etapas foram vistas.";
    if (vistas === etapas.length) concluirMissao(3);
  }

  /* ---------- Missão 04: trajetória ---------- */
  var competencias = [
    { nome: "Automação E2E e de interface", texto: "Playwright, TypeScript, Page Object Model e cenários em Gherkin (BDD)." },
    { nome: "Testes de API e contratos", texto: "Playwright API e validação de contrato OpenAPI/Swagger." },
    { nome: "Dados", texto: "PostgreSQL, SQL, migrations versionadas e isolamento de dados de teste." },
    { nome: "Funcionais, regressivos e E2E", texto: "Planejamento por requisito, suítes por tipo e módulo, regressão antes de cada entrega." },
    { nome: "CI/CD", texto: "Git, GitHub Actions, Docker e SonarCloud. A mesma sequência do pipeline roda local antes de cada envio." },
    { nome: "Rastreabilidade e defeitos", texto: "Jira e Qase, identificadores de cenário, reprodução mínima e análise de causa-raiz." }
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
    $$(".comp").forEach(function (b) {
      b.setAttribute("aria-pressed", +b.dataset.comp === i ? "true" : "false");
      if (competenciasVistas[+b.dataset.comp]) b.setAttribute("data-visto", "");
    });
    var c = competencias[i];
    $("#leitura").innerHTML = "<b>" + c.nome + "</b>" + c.texto;
    var n = Object.keys(competenciasVistas).length;
    var faltam = Math.max(0, 3 - n);
    $("#status-4").innerHTML = "<span class=\"medidor\" aria-hidden=\"true\">" +
      [0, 1, 2].map(function (k) { return "<i" + (k < n ? " class=\"on\"" : "") + "></i>"; }).join("") + "</span>" +
      (faltam ? "Explore mais " + faltam + " para concluir" : "Missão concluída") + " · " + n + " de " + competencias.length + " vistas";
    if (n >= 3) concluirMissao(4);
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
    if (!window.confirm("Apagar o progresso das missões neste navegador?")) return;
    try { localStorage.removeItem(CHAVE); } catch (e) { /* sem armazenamento: nada a limpar */ }
    memoria = {};
    window.location.hash = "";
    window.location.reload();
  });

  // Partículas nas órbitas do mascote: posições fixas sobre as três elipses do SVG do herói.
  function montarParticulasDaOrbe() {
    var alvo = $("#particulas-orbe");
    if (!alvo) return;
    var orbitas = [[232, 58, -6, "#8cc4ff", 8], [192, 92, -59, "#aab4cc", 6], [210, 74, 47, "#ff526c", 7]];
    var html = "";
    orbitas.forEach(function (o, i) {
      var rot = o[2] * Math.PI / 180;
      for (var k = 0; k < o[4]; k++) {
        var ang = (k / o[4]) * 6.283 + i * .5;
        var x = Math.cos(ang) * o[0], y = Math.sin(ang) * o[1];
        var px = x * Math.cos(rot) - y * Math.sin(rot), py = x * Math.sin(rot) + y * Math.cos(rot);
        html += "<circle class=\"particula\" cx=\"" + px.toFixed(1) + "\" cy=\"" + py.toFixed(1) + "\" r=\"" + (1.4 + (k % 3) * .5) + "\" fill=\"" + o[3] + "\" style=\"animation-delay:-" + ((k * 1.3 + i) % 4.5).toFixed(1) + "s\"/>";
      }
    });
    alvo.innerHTML = html;
  }

  montarParticulasDaOrbe();
  montarRodadas();
  montarProjetos();
  montarFluxo();
  montarCompetencias();
  atualizarTrilhaEConquistas();
  observarPagina();
  // Missões já concluídas em visitas anteriores aparecem marcadas nos casos.
  if (memoria[1]) $$("#casos button").forEach(function (b) { b.setAttribute("data-feito", ""); });
})();
