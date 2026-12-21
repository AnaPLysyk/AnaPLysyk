# Prumo QA

Aplicativo desktop para gestão local de testes, do ticket até a evidência. Repositório de código privado. Documentação em <https://prumo-qa-docs.onrender.com/>, [demonstração](https://prumo-qa-docs.onrender.com/demo.html) e [instaladores](https://prumo-qa-docs.onrender.com/versoes.html) no mesmo site.

## Problema

Quem faz QA costuma espalhar o trabalho entre Jira, planilhas, Qase, repositórios e terminais. O Prumo QA junta projetos, casos, planos, runs, evidências e agendamentos em um só lugar, com os dados no computador da pessoa.

## Arquitetura

Aplicativo desktop em Electron, organizado por tela: cada tela tem uma pasta no front e outra no back.

```mermaid
flowchart LR
  UI["interface (JavaScript)<br/>uma pasta por tela"] -->|"window.prumo.*"| P["preload<br/>ponte segura"]
  P --> IPC["canal IPC<br/>confere remetente e valida com Zod"]
  IPC --> C["controlador da tela"]
  C --> S["serviço<br/>regras de negócio"]
  S --> L[("dados locais<br/>arquivos e SQLite")]
  S --> EXT["Jira · Qase · GitHub"]
  S --> A["serviço de login<br/>PostgreSQL (Neon)"]
  MCP["CLI e servidor MCP<br/>fora da janela"] --> S
```

- **Interface:** JavaScript, uma pasta por tela. Ela nunca acessa dados nem arquivos: só pede ações pela ponte.
- **Processo principal:** TypeScript. O canal valida os argumentos com Zod, o controlador entrega ao serviço e o serviço usa as regras, a persistência e as integrações da mesma tela.
- **Dados:** ficam no computador da pessoa, em arquivos locais com gravação atômica e, para conhecimento e skills, SQLite. Os projetos vinculados continuam nas pastas originais; o Prumo não copia o código.
- **Serviço remoto:** só login, contas e administração, em um serviço no Render com PostgreSQL (Neon). O app fala com ele por HTTPS.
- **Integrações:** Jira, Qase e GitHub.
- **Fora da janela:** CLI e servidor MCP usam os mesmos serviços; a ponte MCP remota é somente leitura.
- **Contratos:** o contrato de cada canal IPC é catalogado e aparece no próprio app.

## Automação e testes

- Testes unitários no repositório do produto; smoke, regressão e E2E ficam em um repositório separado de avaliação, executado em tags de release e homologação.
- CI no GitHub Actions: tipos, build e sintaxe das entradas.
- Um laboratório independente (fictício, com defeitos conhecidos) mede se o Prumo acerta, onde falha e o que o melhora, com resultados reais gravados por versão.

## Gestão de testes e evidências

Repositório de casos e suítes, planos, runs com filtro por situação, abertura direta de cada caso e registro de evidência por execução, no estilo de ferramentas como o Qase.

## Tecnologias

Electron, TypeScript, JavaScript, Zod, MCP, GitHub Actions, electron-builder.
