# Estudo: frontend do portfólio e seus testes

Guia curto para entender e explicar, em entrevista, como o portfólio foi organizado e testado. Complementa o [guia da API](https://github.com/AnaPLysyk/qa-api-node-playwright/blob/main/APRENDENDO-API-E-TESTES.md).

| Capítulo | Tema |
|---|---|
| [1. Organização do frontend](estudo/01-organizacao-do-frontend.md) | módulos, conteúdo × comportamento, simulação × API real |
| [2. Page Object Model](estudo/02-page-object-model.md) | por que e como, com código real |
| [3. Features, steps e dados](estudo/03-features-steps-e-dados.md) | Gherkin, mocks, integração real, sincronização |
| [4. Acessibilidade, CI e limites](estudo/04-acessibilidade-ci-e-limites.md) | axe, responsivo, workflow, o que não está coberto |

## Perguntas de entrevista sobre esta parte

**Por que escreveu os testes antes de dividir o código?** Para ter uma rede de segurança. Ela pegou duas coisas reais: o nome acessível da trilha e as fontes quebradas depois de mover o CSS.

**Como o teste sabe que o painel do CI mostra "falhou" se a API passa?** Não depende da API: a fixture intercepta a requisição e entrega um resumo montado pelo teste (`criarResumoCi({ reprovados: 1 })`).

**Como garante que nunca mostra resultado antigo como atual?** O painel compara a data da execução com hoje; acima de 30 dias mostra "Resultado antigo… não um resultado atual" (`@PF-037`). Resultado ilegível mostra "Não foi possível carregar" e nenhum dado (`@PF-032`, `@PF-033`).

**Por que não há `waitForTimeout`?** Pausa fixa é adivinhar o tempo: ou é longa demais, ou é curta e o teste fica instável. As asserções do Playwright já esperam.

**O que não está coberto?** Ver o capítulo 4: Firefox/Safari, leitor de tela, links externos, e o bloqueio da publicação do Pages.
