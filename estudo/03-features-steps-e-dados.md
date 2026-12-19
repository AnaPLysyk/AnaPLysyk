# Features, steps e dados de teste

## Feature ↔ Steps

A feature descreve o comportamento em português; o step é o código de cada frase. O `bddgen` (playwright-bdd) junta os dois e gera o spec em `.features-gen/` (não versionado).

```gherkin
# tests/portfolio/features/api-e-ci.feature
@PF-032 @mock-ci
Cenário: Informar que o resultado está indisponível
  Dado que o resumo do CI está indisponível
  Quando a pessoa abre o portfólio
  Então o painel informa que não foi possível carregar a última execução
```

```ts
// tests/portfolio/steps/api-e-ci.steps.ts
Dado('que o resumo do CI está indisponível', async ({ contexto }) => {
  contexto.fonteDoResumo = { tipo: 'indisponivel' }
})
```

## Quatro arquivos de feature

| Feature | Cobre |
|---|---|
| `navegacao.feature` | abertura sem erros de console, dois caminhos, trilha |
| `missoes.feature` | concluir missões, persistência, reinício |
| `projetos.feature` | abrir projetos, aspectos, links, rótulos de status |
| `api-e-ci.feature` | painel do CI (aprovado, falhou, indisponível, inválido, antigo), fluxo, simulação, integração real |
| `acessibilidade-e-responsividade.feature` | axe, rolagem horizontal, teclado, link de pular |

Os cenários têm identificador `@PF-NNN` (portfólio-frontend) para rastrear.

## Dados de teste controlados

A página lê um arquivo externo: o resumo do último CI. Para o teste ser reproduzível, a fixture `resumoSimulado` **intercepta** a requisição e devolve dados que o próprio teste montou (`tests/portfolio/utils/resumo-ci.ts`):

| Modo | Como o teste o produz |
|---|---|
| Passou | `criarResumoCi()` |
| Falhou | `criarResumoCi({ reprovados: 1 })` |
| Indisponível | a rota é abortada (`rota.abort`) |
| Formato inválido / link fora do repositório | resumo com `execucao` apontando para outro domínio |
| Antigo | `criarResumoCi({ diasAtras: 45 })` |

Cada cenário recebe um `contexto` novo, então nenhum depende do outro e podem rodar em paralelo.

## Mock × integração real

- Os cenários marcados `@mock-ci` (e todos os demais) **nunca** tocam a rede para o resumo.
- Um único cenário, `@PF-040 @integracao-real`, lê o arquivo **publicado de verdade** pelo GitHub Actions da API. Ele fica fora do `npm test` (depende de rede e do estado atual do repositório da API). Roda com `npm run test:integracao-real`, e no CI apenas na `main`.

Distinção importante: o teste com mock prova que **a página trata bem** cada situação. O teste real prova que **o contrato entre os dois repositórios funciona hoje**. São perguntas diferentes.

## Sincronização sem `waitForTimeout`

Nenhum teste usa pausa fixa. A espera é sempre por uma condição observável: `expect(...).toBeVisible()`, `toContainText`, ou `aguardarResultado()` (painel sair de "Carregando"). As asserções do Playwright tentam de novo até passar ou estourar o tempo, então o teste espera o mínimo necessário.

Sem tentativas extras (`retries: 0`): falha intermitente é defeito do teste ou da página, e deve ser corrigida, não escondida.

---
[← Índice](../ESTUDO-FRONTEND-E-TESTES.md)
