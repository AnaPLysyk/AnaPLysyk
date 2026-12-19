// Conteúdo da missão 3: as oito etapas do método, cada uma com um exemplo fictício.
export const etapas = [
  { nome: "Requisito", texto: "Procuro o que está ambíguo, faltando ou impossível de testar.",
    exemplo: "<blockquote>RF-07: o cupom BEMVINDO dá 10% de desconto em pedidos acima de R$ 100,00.</blockquote><p class=\"nota\">Pergunto ao time: “acima de” inclui R$ 100,00 exatos? Vale para o frete? Soma com outros cupons?</p>" },
  { nome: "Análise de risco", texto: "O que custa mais se falhar decide onde testar primeiro.",
    exemplo: "<ul><li><b>ALTO</b><span>Limite de R$ 100,00: erro vira desconto indevido.</span></li><li><b>ALTO</b><span>Uso repetido do cupom pelo mesmo cliente.</span></li><li><b>BAIXO</b><span>Texto da mensagem de cupom inválido.</span></li></ul>" },
  { nome: "Cenários", texto: "Casos objetivos, com valores de fronteira e identificador.",
    exemplo: "<ul><li><b>CT-07.1</b><span>R$ 99,99 não recebe desconto.</span></li><li><b>CT-07.2</b><span>R$ 100,00 não recebe desconto.</span></li><li><b>CT-07.3</b><span>R$ 100,01 recebe 10% de desconto.</span></li></ul>" },
  { nome: "Automação", texto: "Na camada mais barata que prova a regra: API antes da interface.",
    exemplo: "<pre><span class=\"k\">test</span>(<span class=\"s\">\"R$ 100,00 não recebe desconto\"</span>, <span class=\"k\">async</span> ({ request }) =&gt; {\n  <span class=\"k\">const</span> resposta = <span class=\"k\">await</span> request.post(<span class=\"s\">\"/pedidos/simular\"</span>, {\n    data: { cupom: <span class=\"s\">\"BEMVINDO\"</span>, totalEmCentavos: 10000 },\n  });\n  expect(resposta.status()).toBe(200);\n  expect((<span class=\"k\">await</span> resposta.json()).descontoEmCentavos).toBe(0);\n});</pre>" },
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
export const iconesDasEtapas = [
  "<path d=\"M7 3h7l4 4v14H7z\"/><path d=\"M14 3v4h4M9.5 12h5M9.5 16h5\"/>",
  "<path d=\"M12 3 2.5 20h19z\"/><path d=\"M12 10v4.5M12 17.5v.01\"/>",
  "<path d=\"M9 6h11M9 12h11M9 18h11\"/><path d=\"m3.5 6 1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2\"/>",
  "<path d=\"m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14\"/>",
  "<path d=\"M8 5v14l11-7z\"/>",
  "<rect x=\"3.5\" y=\"5\" width=\"17\" height=\"14\" rx=\"2\"/><circle cx=\"9\" cy=\"10.5\" r=\"1.5\"/><path d=\"m4 17 5-4 3 2.5 3-3 5 4\"/>",
  "<rect x=\"7.5\" y=\"8.5\" width=\"9\" height=\"10\" rx=\"4.5\"/><path d=\"M9 8.5a3 3 0 0 1 6 0M12 12v6M3.5 12.5h4M16.5 12.5h4M4.5 6.5 8 9.5M19.5 6.5 16 9.5M4.5 18 8 15.5M19.5 18 16 15.5\"/>",
  "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"m8 12.5 2.8 2.8L16 9.5\"/>"
];
