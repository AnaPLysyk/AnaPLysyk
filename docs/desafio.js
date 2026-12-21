// Desafio rápido de QA: um cenário, três pedidos, um defeito. JavaScript puro, sem dependências e sem guardar progresso.
(function () {
  "use strict";

  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cartao = document.getElementById("desafio-cartao");
  if (!cartao) return;

  var botaoComecar = document.getElementById("desafio-comecar");
  var painel = document.getElementById("desafio-jogo");
  var area = document.getElementById("desafio-pedidos");
  var resultado = document.getElementById("desafio-resultado");
  var botaoRepetir = document.getElementById("desafio-repetir");
  var botaoFechar = document.getElementById("desafio-fechar");

  // Regra do cenário: 10% de desconto só em pedidos ACIMA de R$ 100,00.
  // O pedido de R$ 100,00 exatos recebeu desconto: esse é o defeito.
  var pedidos = [
    { subtotal: 150, desconto: 15, defeito: false },
    { subtotal: 100, desconto: 10, defeito: true },
    { subtotal: 99.99, desconto: 0, defeito: false }
  ];

  function dinheiro(valor) { return "R$ " + valor.toFixed(2).replace(".", ","); }

  function embaralhar(lista) {
    var copia = lista.slice();
    for (var i = copia.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var guardado = copia[i]; copia[i] = copia[j]; copia[j] = guardado;
    }
    return copia;
  }

  function mudarEstado(estado) { cartao.setAttribute("data-estado", estado); }

  function montarPedidos() {
    area.innerHTML = "";
    embaralhar(pedidos).forEach(function (pedido, posicao) {
      var botao = document.createElement("button");
      botao.type = "button";
      botao.className = "pedido";
      botao.dataset.defeito = pedido.defeito ? "sim" : "nao";
      botao.innerHTML = "<span class=\"pedido-nome\">Pedido " + (posicao + 1) + "</span>" +
        "<span class=\"pedido-linha\"><span>Subtotal</span><b>" + dinheiro(pedido.subtotal) + "</b></span>" +
        "<span class=\"pedido-linha\"><span>Cupom</span><b class=\"pedido-cupom\">" + (pedido.desconto ? "− " + dinheiro(pedido.desconto) : dinheiro(0)) + "</b></span>" +
        "<span class=\"pedido-linha pedido-total\"><span>Total</span><b>" + dinheiro(pedido.subtotal - pedido.desconto) + "</b></span>" +
        "<span class=\"pedido-marca\" aria-hidden=\"true\"></span>";
      botao.addEventListener("click", function () { escolher(botao); });
      area.appendChild(botao);
    });
  }

  function comecar() {
    montarPedidos();
    resultado.textContent = "";
    botaoRepetir.hidden = true;
    painel.hidden = false;
    botaoComecar.setAttribute("aria-expanded", "true");
    mudarEstado("jogando");
    area.querySelector(".pedido").focus({ preventScroll: true });
    painel.scrollIntoView({ block: "nearest", behavior: reduzido ? "auto" : "smooth" });
  }

  function fechar() {
    painel.hidden = true;
    botaoComecar.setAttribute("aria-expanded", "false");
    mudarEstado("fechado");
    botaoComecar.focus();
  }

  function escolher(botao) {
    if (botao.dataset.defeito === "sim") acertou(botao); else errou(botao);
  }

  function errou(botao) {
    botao.disabled = true;
    botao.classList.add("certo-mesmo");
    botao.querySelector(".pedido-marca").textContent = "Este está certo";
    resultado.textContent = "Quase! Olhe de novo.";
    // reinicia a animação do mascote mesmo em erros seguidos
    mudarEstado("jogando");
    void cartao.offsetWidth;
    mudarEstado("erro");
    // o botão desabilitado perde o foco: leva o teclado ao próximo pedido ainda disponível
    var proximo = area.querySelector(".pedido:not(:disabled)");
    if (proximo) proximo.focus({ preventScroll: true });
  }

  function acertou(botao) {
    Array.prototype.forEach.call(area.querySelectorAll(".pedido"), function (b) { b.disabled = true; });
    botao.classList.add("achado");
    botao.querySelector(".pedido-marca").textContent = "Bug aqui";
    resultado.textContent = "Boa! Você encontrou o bug.";
    botaoRepetir.hidden = false;
    mudarEstado("acerto");
    if (!reduzido) soltarFaiscas(botao);
    botaoRepetir.focus({ preventScroll: true });
  }

  // Poucas faíscas, uma vez, e só sem "reduzir movimento".
  function soltarFaiscas(origem) {
    var faiscas = document.createElement("span");
    faiscas.className = "faiscas";
    faiscas.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 8; i++) {
      var f = document.createElement("i");
      f.style.setProperty("--ang", (i * 45) + "deg");
      faiscas.appendChild(f);
    }
    origem.appendChild(faiscas);
    setTimeout(function () { faiscas.remove(); }, 900);
  }

  botaoComecar.addEventListener("click", comecar);
  botaoRepetir.addEventListener("click", comecar);
  botaoFechar.addEventListener("click", fechar);
  // Esc fecha o desafio quando o foco está dentro dele (pedidos, balão ou "Jogar de novo").
  cartao.addEventListener("keydown", function (e) { if (e.key === "Escape" && !painel.hidden) fechar(); });
})();
