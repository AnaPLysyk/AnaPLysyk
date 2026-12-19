# Page Object Model (POM)

## Para que serve

Os testes de interface precisam encontrar elementos (botões, abas, painéis). Se cada step repete `page.getByRole('tab', { name: 'Caso 01' })`, uma mudança de texto quebra dezenas de steps. O POM concentra **como achar cada elemento** em um lugar só; o step diz **o que fazer**.

## Como está organizado

`tests/portfolio/paginas/` tem uma classe por parte da página, e `portfolio.ts` as reúne:

| Classe | Parte da página |
|---|---|
| `Abertura` | título, dois caminhos de visita, link de pular |
| `Navegacao` | trilha das missões, contador, aviso, conquistas, reinício |
| `MissaoBug` | missão 1: casos e evidências |
| `MissaoProjetos` | missão 2: projetos, aspectos |
| `MissaoMetodo` | missão 3: oito etapas |
| `MissaoTrajetoria` | missão 4: competências |
| `SecaoApi` | painel do CI, fluxo do requisito à evidência, simulação |
| `PortfolioPage` | junta as classes acima |

## Exemplo real

```ts
// tests/portfolio/paginas/missao-metodo.ts
async abrirEtapa(nome: string) {
  await this.regiao.getByRole('listitem').getByRole('button', { name: nome, exact: true }).click()
}
```

```ts
// tests/portfolio/steps/missoes.steps.ts
Quando('conclui a missão {int}', async ({ portfolio }, numero: number) => {
  await portfolio.concluirMissao(numero)
})
```

O step não conhece seletor nenhum.

## Seletores: o que usei e por quê

`getByRole`, `getByLabel` e `getByText`, nessa ordem de preferência. São seletores **semânticos**: o teste enxerga a página como uma pessoa com leitor de tela. Se o teste não consegue achar um botão pelo nome, é sinal de problema de acessibilidade, não de teste. Não usei seletor de CSS nem XPath.

## O que o POM não faz

- Não contém asserções (`expect`) de negócio. Elas ficam nos steps. Exceção deliberada: `SecaoApi.aguardarResultado()`, que **espera** uma condição observável (o painel sair de "Carregando"), e não conta tempo.
- Não é usado nos testes de API do outro repositório: lá não há tela. Ver o [guia da API](https://github.com/AnaPLysyk/qa-api-node-playwright/blob/main/APRENDENDO-API-E-TESTES.md), capítulo 10.

---
[← Índice](../ESTUDO-FRONTEND-E-TESTES.md)
