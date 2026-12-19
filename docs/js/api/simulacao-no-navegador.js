// Simulação dos três cenários principais da API de agendamentos (repositório qa-api-node-playwright).
// ATENÇÃO: isto roda inteiro no navegador. Não existe requisição de rede aqui: as regras foram
// reescritas em JavaScript só para mostrar o comportamento. O resultado real dos testes está no GitHub Actions.
(function () {
  "use strict";

  var saida = document.getElementById("api-saida");
  var botoes = Array.prototype.slice.call(document.querySelectorAll("[data-cenario]"));
  if (!saida || !botoes.length) return;
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // API simulada, em memória. Cada cenário cria a sua, vazia (é o isolamento entre cenários).
  function criarApiSimulada() {
    var lista = [];
    function copia(a) { return JSON.parse(JSON.stringify(a)); }
    function achar(id) { return lista.filter(function (a) { return a.id === id; })[0]; }
    return {
      criar: function (p) {
        var inicio = new Date(p.inicio).toISOString();
        var ocupado = lista.some(function (a) { return a.status === "confirmado" && a.profissional === p.profissional && a.inicio === inicio; });
        if (ocupado) return { status: 409, corpo: { codigo: "HORARIO_INDISPONIVEL" } };
        var a = { id: "sim-000" + (lista.length + 1), cliente: p.cliente, profissional: p.profissional, inicio: inicio, status: "confirmado" };
        lista.push(a);
        return { status: 201, corpo: copia(a) };
      },
      consultar: function (id) {
        var a = achar(id);
        return a ? { status: 200, corpo: copia(a) } : { status: 404, corpo: { codigo: "AGENDAMENTO_NAO_ENCONTRADO" } };
      },
      cancelar: function (id) {
        var a = achar(id);
        if (!a) return { status: 404, corpo: { codigo: "AGENDAMENTO_NAO_ENCONTRADO" } };
        if (a.status === "cancelado") return { status: 409, corpo: { codigo: "AGENDAMENTO_JA_CANCELADO" } };
        a.status = "cancelado";
        return { status: 200, corpo: copia(a) };
      }
    };
  }

  function pedidoValido() {
    var d = new Date(); d.setUTCDate(d.getUTCDate() + 30); d.setUTCHours(13, 0, 0, 0);
    return { cliente: "Maria Souza", profissional: "Dra. Helena Prado", inicio: d.toISOString() };
  }

  // Cada passo: texto do Gherkin + função que age na API simulada e devolve o que conferiu.
  function montarCenarios() {
    var estado = { api: criarApiSimulada(), pedido: pedidoValido(), primeiro: null, resp: null };
    var chamar = function (linhas, rotulo, corpoEnviado, resposta) {
      linhas.push({ t: "req", x: "→ " + rotulo + (corpoEnviado ? " " + JSON.stringify(corpoEnviado) : "") });
      linhas.push({ t: "req", x: "← " + resposta.status + " " + JSON.stringify(resposta.corpo) });
      estado.resp = resposta;
      return resposta;
    };
    var confere = function (linhas, ok, detalhe) { linhas.push({ t: ok ? "ok" : "falha", x: (ok ? "  ✓ " : "  ✗ ") + detalhe }); return ok; };
    var criarPrimeiro = function (l) { estado.primeiro = chamar(l, "POST /agendamentos", estado.pedido, estado.api.criar(estado.pedido)).corpo; };
    var cancelarPrimeiro = function (l) { chamar(l, "POST /agendamentos/" + estado.primeiro.id + "/cancelamento", null, estado.api.cancelar(estado.primeiro.id)); };
    var status = function (n, codigo) {
      return function (l) {
        var ok = estado.resp.status === n && (!codigo || estado.resp.corpo.codigo === codigo);
        return confere(l, ok, "status " + estado.resp.status + (codigo ? " · " + estado.resp.corpo.codigo : "") + " (esperado " + n + (codigo ? " · " + codigo : "") + ")");
      };
    };

    return {
      "CT-001": [
        ["Dado", "que existe um horário disponível para um profissional", function (l) { l.push({ t: "req", x: "  (nenhuma chamada: a API simulada está vazia)" }); return true; }],
        ["Quando", "o cliente solicita um agendamento válido para esse horário", function (l) { chamar(l, "POST /agendamentos", estado.pedido, estado.api.criar(estado.pedido)); return true; }],
        ["Então", "a API responde com status 201", status(201)],
        ["E", "o agendamento recebe um identificador", function (l) { return confere(l, !!estado.resp.corpo.id, "id gerado: " + estado.resp.corpo.id); }],
        ["E", "os dados retornados correspondem à solicitação", function (l) {
          var c = estado.resp.corpo, p = estado.pedido;
          return confere(l, c.cliente === p.cliente && c.profissional === p.profissional && c.inicio === p.inicio && c.status === "confirmado", "cliente, profissional e horário iguais ao pedido; status confirmado");
        }],
        ["E", "o agendamento pode ser consultado depois", function (l) {
          var criado = estado.resp.corpo;
          var r = chamar(l, "GET /agendamentos/" + criado.id, null, estado.api.consultar(criado.id));
          return confere(l, r.status === 200 && JSON.stringify(r.corpo) === JSON.stringify(criado), "a consulta devolve o mesmo registro");
        }]
      ],
      "CT-002": [
        ["Dado", "que existe um agendamento confirmado para um profissional", function (l) { criarPrimeiro(l); return true; }],
        ["Quando", "outro cliente tenta reservar o mesmo horário e o mesmo profissional", function (l) {
          var segundo = { cliente: "João Pereira", profissional: estado.pedido.profissional, inicio: estado.pedido.inicio };
          chamar(l, "POST /agendamentos", segundo, estado.api.criar(segundo)); return true;
        }],
        ["Então", 'a API responde com status 409 e o código "HORARIO_INDISPONIVEL"', status(409, "HORARIO_INDISPONIVEL")],
        ["E", "o primeiro agendamento permanece íntegro", function (l) {
          var r = chamar(l, "GET /agendamentos/" + estado.primeiro.id, null, estado.api.consultar(estado.primeiro.id));
          return confere(l, JSON.stringify(r.corpo) === JSON.stringify(estado.primeiro), "o registro original não mudou");
        }],
        ["E", "a segunda reserva não foi criada", function (l) {
          cancelarPrimeiro(l);
          var nova = { cliente: "Ana Lima", profissional: estado.pedido.profissional, inicio: estado.pedido.inicio };
          var r = chamar(l, "POST /agendamentos", nova, estado.api.criar(nova));
          return confere(l, r.status === 201, "horário livre após cancelar a primeira: só havia um agendamento ativo");
        }]
      ],
      "CT-003": [
        ["Dado", "que existe um agendamento confirmado para um profissional", function (l) { criarPrimeiro(l); return true; }],
        ["Quando", "o cliente solicita o cancelamento", function (l) { cancelarPrimeiro(l); return true; }],
        ["Então", "a API responde com status 200", status(200)],
        ["E", 'o status do agendamento é "cancelado"', function (l) { return confere(l, estado.resp.corpo.status === "cancelado", 'status "' + estado.resp.corpo.status + '"'); }],
        ["E", "a consulta posterior confirma o cancelamento", function (l) {
          var r = chamar(l, "GET /agendamentos/" + estado.primeiro.id, null, estado.api.consultar(estado.primeiro.id));
          return confere(l, r.corpo.status === "cancelado", "a consulta mostra status cancelado");
        }],
        ["E", "o horário do profissional volta a ficar disponível", function (l) {
          var nova = { cliente: "Ana Lima", profissional: estado.pedido.profissional, inicio: estado.pedido.inicio };
          var r = chamar(l, "POST /agendamentos", nova, estado.api.criar(nova));
          return confere(l, r.status === 201, "o mesmo horário aceita uma nova reserva");
        }],
        ["Quando", "o cliente solicita o cancelamento novamente", function (l) { cancelarPrimeiro(l); return true; }],
        ["Então", 'a API responde com status 409 e o código "AGENDAMENTO_JA_CANCELADO"', status(409, "AGENDAMENTO_JA_CANCELADO")]
      ]
    };
  }

  function rodar(id) {
    var passos = montarCenarios()[id];
    var linhas = [{ t: "titulo", x: "SIMULAÇÃO NO NAVEGADOR · @" + id + " · API nova e vazia, sem rede" }];
    var verificacoes = 0, passaram = 0;
    passos.forEach(function (p) {
      linhas.push({ t: "passo", x: p[0] + " " + p[1] });
      var antes = linhas.length;
      var ok = p[2](linhas);
      if (p[0] === "Então" || p[0] === "E") { verificacoes += 1; if (ok) passaram += 1; }
      if (antes === linhas.length) linhas.push({ t: "req", x: "" });
    });
    linhas.push({ t: "titulo", x: passaram + " de " + verificacoes + " verificações passaram na simulação. Não é o resultado do Playwright: esse está no GitHub Actions." });
    mostrar(linhas);
  }

  var temporizador = null;
  function mostrar(linhas) {
    clearInterval(temporizador);
    saida.textContent = "";
    var i = 0;
    function proxima() {
      if (i >= linhas.length) { clearInterval(temporizador); return; }
      var s = document.createElement("span");
      s.className = "l-" + linhas[i].t;
      s.textContent = linhas[i].x + "\n";
      saida.appendChild(s);
      i += 1;
    }
    if (reduzido) { while (i < linhas.length) proxima(); return; }
    temporizador = setInterval(proxima, 120);
  }

  botoes.forEach(function (b) {
    b.addEventListener("click", function () {
      botoes.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      rodar(b.getAttribute("data-cenario"));
    });
  });
})();
