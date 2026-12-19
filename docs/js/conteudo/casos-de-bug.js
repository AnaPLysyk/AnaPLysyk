// Conteúdo da missão 1: dois casos fictícios (requisito + evidências + laudo).
export const rodadas = [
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
