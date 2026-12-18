# QA Orchestrator

Agente pessoal de QA que roda sozinho em Docker. Repositório de código privado.

## Problema

Em um time de QA a mesma rotina se repete em vários projetos: descobrir o que mudou, decidir o que testar, rodar a suíte certa no ambiente certo, guardar evidência e explicar a falha. O Orchestrator automatiza isso **sem virar um shell remoto**.

## Arquitetura

```mermaid
flowchart LR
  P["Pedido (CLI ou agenda)"] --> G{"Projeto cadastrado e<br/>capability declarada?"}
  G -- não --> R["Recusa com motivo"]
  G -- sim --> F["Pré-condições"] --> E["Execução host/Docker"] --> C["PASS / FAIL / BLOCKED"]
  C --> H["Histórico + evidência"] --> Rel["relatório"]
  IA["IA opcional"] -.->|"propõe plano / explica falha"| G
```

- **Cadastro e contrato:** o projeto precisa estar habilitado e declarar no `qa.project.json` o que pode ser executado (`smoke`, `regression`…).
- **Isolamento:** execução em Docker; só roda comandos declarados pelo próprio projeto.
- **Rastreabilidade:** cada execução gera JSON + Markdown com resultado, motivo e evidência, pesquisável por histórico.
- **Integrações:** clientes HTTPS para Jira, Qase e GitHub; funciona sem nenhuma integração configurada.
- **IA opcional:** ajuda a interpretar pedidos e explicar falhas; não decide nada sozinha.

## Execução de testes

Modelos de suíte separando API, banco e UI (RSpec, Page Objects, fixtures). Os comandos `qa architecture init/check` criam e verificam essa estrutura em outro projeto; `qa run` aceita seletores por cenário, domínio, camada e tipo.

## CI

Workflows de GitHub Actions para contratos e runner RSpec (com checagem de resultados verdadeiros e seleção exata) e para análise de qualidade (SonarCloud).

## Tecnologias

Node.js, Docker, Ruby/RSpec, GitHub Actions, Jira, Qase, GitHub API.
