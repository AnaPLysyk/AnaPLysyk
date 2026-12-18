<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/banner-escuro.svg">
  <img src="assets/banner-claro.svg" alt="Ana Paula Lysyk — QA Engineer, automação de testes e quality engineering. Marca Prumo." width="100%">
</picture>

# Ana Paula Lysyk
**QA Engineer · Automação de Testes · Quality Engineering**

Trabalho com qualidade de software como engenharia: planejo testes a partir de requisitos, automatizo na camada certa (API, banco ou interface) e deixo cada resultado rastreável até a evidência. Construí os projetos abaixo, sob a marca **Prumo**, para praticar isso de ponta a ponta, da aplicação ao pipeline. Busco oportunidades de **QA Pleno / QA Automation**, inclusive remotas.

## Competências

| Área | O que uso |
| --- | --- |
| Automação E2E e de interface | Playwright, TypeScript, Page Object Model, cenários em Gherkin (BDD) |
| Testes de API e contratos | Playwright API, validação de contrato OpenAPI/Swagger |
| Dados | PostgreSQL, SQL, migrations versionadas, isolamento de dados de teste |
| Testes funcionais, regressivos e E2E | Planejamento por requisito, suítes por tipo e módulo, regressão antes de cada entrega |
| CI/CD | Git, GitHub Actions, Docker, SonarCloud |
| Rastreabilidade e defeitos | Jira e Qase, identificadores de cenário, reprodução mínima e análise de causa-raiz |

## Projetos

O código-fonte é privado. Cada projeto tem apresentação técnica pública.

**[Prumo QA](projetos/prumo-qa.md)** · aplicativo desktop para gestão local de testes: projetos, casos, planos, runs, evidências e agendamentos, com integração a Jira, Qase e GitHub.
`Electron` `TypeScript` `MCP` · [Site](https://prumo-qa-docs.onrender.com/) · [Instaladores](https://github.com/AnaPLysyk/Prumo-QA-Releases)

**[QA Orchestrator](projetos/qa-orchestrator.md)** · agente de QA em Docker: executa apenas o que cada projeto declarou, classifica `PASS` / `FAIL` / `BLOCKED` e guarda histórico e evidência.
`Node.js` `Docker` `RSpec`

**[Prumo G3](projetos/prumo-g3.md)** · plataforma multiusuário para criar e publicar sites, em produção em [prumog3.onrender.com](https://prumog3.onrender.com). React, Fastify, PostgreSQL e 100+ features em Gherkin executadas com Playwright.
`React` `Fastify` `PostgreSQL` `Playwright`

Também mantenho o **Prumo QA Lab**, um sistema fictício com defeitos conhecidos usado para medir, com evidência, o que o Prumo QA acerta e onde falha.

## Arquitetura, automação e qualidade

- **Teste na camada certa.** Regra de negócio se valida na API ou no banco; a interface fica com o fluxo do usuário.
- **Rastreabilidade.** Requisito → cenário (`@CT-…`) → teste → evidência. O resultado vem do relatório real da execução, nunca de número escrito à mão.
- **Organização espelhada.** Os testes seguem os mesmos módulos do código, separados em unitário, integração, API, E2E, segurança e carga.
- **Falha intermitente é defeito de mecanismo.** Corrijo espera e isolamento; não uso `retry` nem timeout inflado para esconder instabilidade.
- **Documentação que não mente.** O contrato OpenAPI é gerado do código e conferido no build.

## Contato

[LinkedIn](https://www.linkedin.com/in/ana-lysyk/) · [Prumo G3](https://prumog3.onrender.com) · [Prumo QA](https://prumo-qa-docs.onrender.com/)
