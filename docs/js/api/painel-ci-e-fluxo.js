// Painel "Última execução" e fluxo "Do requisito à evidência".
// O resultado, o commit, a data, a requisição, a resposta e a evidência vêm do resumo que o GitHub Actions
// gera a cada execução real (branch "evidencias" do repositório da API). Nada disso é escrito à mão aqui:
// se o resumo não carregar, a página diz que não carregou, em vez de mostrar um resultado antigo.
// Só os trechos de código (feature, steps, asserção) são cópias do repositório público.
(function () {
  "use strict";

  var REPO = "AnaPLysyk/qa-api-node-playwright";
  var URL_RESUMO = "https://raw.githubusercontent.com/" + REPO + "/evidencias/ultima-execucao.json";
  var PREFIXO_EXECUCAO = "https://github.com/" + REPO + "/actions/runs/";

  var estado = document.getElementById("ci-estado");
  var abas = Array.prototype.slice.call(document.querySelectorAll("#api-passos [role=tab]"));
  if (!estado || !abas.length) return;

  var legenda = document.getElementById("passo-legenda");
  var codigo = document.getElementById("passo-codigo");
  var fonte = document.getElementById("passo-fonte");
  var painel = document.getElementById("passo-painel");
  var resumo = null; // preenchido quando o resumo real carrega

  var FEATURE = [
    "@CT-002",
    "Cenário: Impedir conflito de horário",
    "  Dado que existe um agendamento confirmado para um profissional",
    "  Quando outro cliente tenta reservar o mesmo horário e o mesmo profissional",
    '  Então a API responde com status 409 e o código "HORARIO_INDISPONIVEL"',
    "  E o primeiro agendamento permanece íntegro",
    "  E a segunda reserva não foi criada"
  ].join("\n");

  var STEPS = [
    "Quando('outro cliente tenta reservar o mesmo horário e o mesmo profissional', async ({ agendamentos, contexto }) => {",
    "  contexto.resposta = await agendamentos.criar({ ...contexto.pedido, cliente: 'João Pereira' })",
    "  contexto.corpo = await contexto.resposta.json()",
    "})",
    "",
    "// cliente da API (tests/agendamentos/api/agendamentos.client.ts)",
    "criar(corpo: unknown) {",
    "  return this.registrar('POST /api/v1/agendamentos', this.request.post('/api/v1/agendamentos', { data: corpo as object }), corpo)",
    "}"
  ].join("\n");

  var ASSERCAO = [
    "export async function esperarErro(resposta: APIResponse, status: number, codigo: string) {",
    "  expect(resposta.status()).toBe(status)",
    "  const corpo = (await resposta.json()) as Record<string, unknown>",
    "  expect(corpo.codigo).toBe(codigo)",
    "  expect(typeof corpo.mensagem).toBe('string')",
    "  expect(corpo.id, 'uma resposta de erro não pode devolver agendamento').toBeUndefined()",
    "}"
  ].join("\n");

  var RAIZ = "https://github.com/" + REPO + "/blob/main/";
  var SEM_EXECUCAO = "A última execução não carregou agora. Ela continua disponível no GitHub Actions (link no painel acima).";

  function json(v) { return JSON.stringify(v, null, 2); }

  // A chamada que o CT-002 espera recusar: a primeira com status 409.
  function chamadaDeConflito() {
    var c = resumo && resumo.exemplo && resumo.exemplo.chamadas;
    if (!Array.isArray(c)) return null;
    for (var i = 0; i < c.length; i++) if (c[i] && c[i].status === 409) return c[i];
    return null;
  }

  function dadosDaExecucao() {
    return resumo && resumo.execucao ? "Execução real de " + dataCurta(resumo.inicioDosTestes) + ", commit " + String(resumo.commit).slice(0, 7) + "." : "";
  }

  var PASSOS = {
    requisito: function () {
      return { legenda: "O requisito de negócio que origina o teste, como está escrito no cabeçalho da feature.", codigo: "Um profissional não pode ter dois agendamentos confirmados\nno mesmo horário.", fonte: [RAIZ + "tests/agendamentos/features/agendamentos.feature", "agendamentos.feature"] };
    },
    feature: function () {
      return { legenda: "O cenário em português (Gherkin). O identificador @CT-002 liga requisito, teste e relatório.", codigo: FEATURE, fonte: [RAIZ + "tests/agendamentos/features/agendamentos.feature", "agendamentos.feature"] };
    },
    steps: function () {
      return { legenda: "Cada frase do cenário vira uma função. O step não conhece URL nem verbo HTTP: pede ao cliente da API.", codigo: STEPS, fonte: [RAIZ + "tests/agendamentos/steps/agendamentos.steps.ts", "agendamentos.steps.ts"] };
    },
    requisicao: function () {
      var c = chamadaDeConflito();
      if (!c) return { legenda: SEM_EXECUCAO, codigo: "" };
      return { legenda: "A segunda tentativa de reserva, para o mesmo profissional e o mesmo horário. " + dadosDaExecucao(), codigo: c.chamada + "\n" + json(c.enviado) };
    },
    resposta: function () {
      var c = chamadaDeConflito();
      if (!c) return { legenda: SEM_EXECUCAO, codigo: "" };
      return { legenda: "O que a API devolveu. " + dadosDaExecucao(), codigo: "HTTP " + c.status + "\n" + json(c.recebido) };
    },
    "asserção": function () {
      return { legenda: "O teste confere o status e o código de erro, e que a resposta de erro não traz um agendamento.", codigo: ASSERCAO, fonte: [RAIZ + "tests/utils/validacoes.ts", "validacoes.ts"] };
    },
    evidencia: function () {
      var c = resumo && resumo.exemplo && resumo.exemplo.chamadas;
      if (!Array.isArray(c)) return { legenda: SEM_EXECUCAO, codigo: "" };
      var linhas = c.map(function (x, i) { return (i + 1) + ". " + String(x.chamada).replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, "{id}") + "  →  " + x.status; });
      return { legenda: "Tudo que o cenário enviou e recebeu fica anexado ao relatório HTML como evidencia-http.json. " + dadosDaExecucao(), codigo: linhas.join("\n") + "\n\n(o relatório HTML completo é artefato do GitHub Actions)" };
    }
  };

  function mostrarPasso(chave) {
    var p = PASSOS[chave]();
    legenda.textContent = p.legenda;
    codigo.textContent = p.codigo;
    codigo.hidden = !p.codigo;
    fonte.textContent = "";
    if (p.fonte) {
      fonte.appendChild(document.createTextNode("Trecho de "));
      var a = document.createElement("a");
      a.href = p.fonte[0]; a.textContent = p.fonte[1];
      fonte.appendChild(a);
      fonte.appendChild(document.createTextNode(" no repositório público."));
    }
  }

  function selecionar(aba, foco) {
    abas.forEach(function (b) {
      var ativa = b === aba;
      b.setAttribute("aria-selected", ativa ? "true" : "false");
      b.tabIndex = ativa ? 0 : -1;
    });
    painel.setAttribute("aria-labelledby", aba.id);
    mostrarPasso(aba.getAttribute("data-passo"));
    if (foco) aba.focus();
  }

  abas.forEach(function (aba, i) {
    aba.addEventListener("click", function () { selecionar(aba, false); });
    aba.addEventListener("keydown", function (e) {
      var destino = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") destino = abas[(i + 1) % abas.length];
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") destino = abas[(i - 1 + abas.length) % abas.length];
      else if (e.key === "Home") destino = abas[0];
      else if (e.key === "End") destino = abas[abas.length - 1];
      if (destino) { e.preventDefault(); selecionar(destino, true); }
    });
  });

  function dataCurta(iso) {
    var d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "data indisponível";
    return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(d) + " (Brasília)";
  }

  function texto(id, valor) { document.getElementById(id).textContent = valor; }

  // Só aceita o resumo se tiver o formato esperado; links só apontam para o repositório da API.
  function valido(r) {
    return r && typeof r === "object" && (r.resultado === "passou" || r.resultado === "falhou") &&
      /^[0-9a-f]{40}$/.test(String(r.commit)) && r.totais && typeof r.totais.passaram === "number" &&
      typeof r.execucao === "string" && r.execucao.indexOf(PREFIXO_EXECUCAO) === 0 && Array.isArray(r.cenarios);
  }

  // Resultado com mais de 30 dias não é apresentado como atual: continua visível, mas com aviso.
  var DIAS_ATE_FICAR_ANTIGO = 30;
  function idadeEmDias(iso) { return (Date.now() - new Date(iso).getTime()) / 86400000; }

  function mostrarExecucao(r) {
    estado.hidden = true;
    var antigo = document.getElementById("ci-antigo");
    var dias = idadeEmDias(r.inicioDosTestes);
    antigo.hidden = dias <= DIAS_ATE_FICAR_ANTIGO;
    antigo.textContent = antigo.hidden ? "" : "Resultado antigo: esta execução tem " + Math.floor(dias) + " dias. É o último resultado publicado, não um resultado atual.";
    document.getElementById("ci-dados").hidden = false;
    var res = document.getElementById("ci-resultado");
    res.textContent = r.resultado === "passou" ? "✓ Passou" : "✗ Falhou";
    res.className = r.resultado === "passou" ? "ci-ok" : "ci-falha";
    texto("ci-totais", r.totais.passaram + " passaram · " + r.totais.falharam + " falharam" + (r.totais.instaveis ? " · " + r.totais.instaveis + " instáveis" : ""));
    var link = document.createElement("a");
    link.href = "https://github.com/" + REPO + "/commit/" + r.commit;
    link.textContent = r.commit.slice(0, 7);
    var c = document.getElementById("ci-commit"); c.textContent = ""; c.appendChild(link);
    texto("ci-data", dataCurta(r.inicioDosTestes));
    var lista = document.getElementById("ci-cenarios"); lista.textContent = "";
    r.cenarios.forEach(function (x) {
      var li = document.createElement("li");
      li.className = x.resultado === "passou" ? "ci-ok" : "ci-falha";
      li.textContent = (x.resultado === "passou" ? "✓ " : "✗ ") + String(x.ct) + " · " + String(x.titulo) + (x.casos > 1 ? " (" + x.casos + " casos)" : "");
      lista.appendChild(li);
    });
    document.getElementById("ci-link").href = r.execucao;
    document.getElementById("ci-link").textContent = "Ver esta execução no GitHub";
  }

  function recarregarPasso() {
    var ativa = abas.filter(function (b) { return b.getAttribute("aria-selected") === "true"; })[0];
    mostrarPasso(ativa.getAttribute("data-passo"));
  }

  mostrarPasso("requisito");

  fetch(URL_RESUMO, { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (r) {
      if (!valido(r)) throw new Error("formato inesperado");
      resumo = r;
      mostrarExecucao(r);
      recarregarPasso();
    })
    .catch(function () {
      estado.textContent = "Não foi possível carregar o resultado da última execução agora. Ele continua disponível no GitHub Actions.";
      recarregarPasso();
    });
})();
