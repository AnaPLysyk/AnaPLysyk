<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/banner-escuro.svg?v=estrelas">
  <img src="assets/banner-claro.svg?v=estrelas" alt="Ana Paula Lysyk — QA Engineer, automação de testes e quality engineering. Marca Prumo." width="100%">
</picture>

# Ana Paula Lysyk
**QA Engineer · Automação de Testes · Quality Engineering**

Trabalho com qualidade de software como engenharia: planejo testes a partir de requisitos, automatizo na camada certa (API, banco ou interface) e deixo cada resultado rastreável até a evidência. Construí os projetos abaixo, sob a marca **Prumo**, para praticar isso de ponta a ponta, da aplicação ao pipeline. Busco oportunidades de **QA Pleno / QA Automation**, inclusive remotas.

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/secao-competencias-escuro.svg"><img src="assets/secao-competencias-claro.svg" alt="Competências" width="100%"></picture>


| Área | O que uso |
| --- | --- |
| Automação E2E e de interface | Playwright, TypeScript, Page Object Model, cenários em Gherkin (BDD) |
| Testes de API e contratos | Playwright API, validação de contrato OpenAPI/Swagger |
| Dados | PostgreSQL, SQL, migrations versionadas, isolamento de dados de teste |
| Testes funcionais, regressivos e E2E | Planejamento por requisito, suítes por tipo e módulo, regressão antes de cada entrega |
| CI/CD | Git, GitHub Actions, Docker, SonarCloud |
| Rastreabilidade e defeitos | Jira e Qase, identificadores de cenário, reprodução mínima e análise de causa-raiz |

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/secao-projetos-escuro.svg"><img src="assets/secao-projetos-claro.svg" alt="Projetos" width="100%"></picture>


O código-fonte é privado. Cada projeto tem apresentação técnica pública.

<a href="projetos/prumo-qa.md"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/cartao-prumo-qa-escuro.svg"><img src="assets/cartao-prumo-qa-claro.svg" alt="Prumo QA: gestão local de testes, do ticket à evidência. Electron, TypeScript, MCP." width="100%"></picture></a>

Aplicativo desktop para gestão local de testes: projetos, casos, planos, runs, evidências e agendamentos, com integração a Jira, Qase e GitHub. [Apresentação](projetos/prumo-qa.md) · [Site](https://prumo-qa-docs.onrender.com/) · [Instaladores](https://github.com/AnaPLysyk/Prumo-QA-Releases)

<a href="projetos/qa-orchestrator.md"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/cartao-qa-orchestrator-escuro.svg"><img src="assets/cartao-qa-orchestrator-claro.svg" alt="QA Orchestrator: agente de QA que executa só o contratado. Node.js, Docker, RSpec." width="100%"></picture></a>

Agente de QA em Docker: executa apenas o que cada projeto declarou, classifica `PASS` / `FAIL` / `BLOCKED` e guarda histórico e evidência. [Apresentação e arquitetura](projetos/qa-orchestrator.md)

<a href="projetos/prumo-g3.md"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/cartao-prumo-g3-escuro.svg"><img src="assets/cartao-prumo-g3-claro.svg" alt="Prumo G3: plataforma para criar e publicar sites. React, Fastify, PostgreSQL, Playwright." width="100%"></picture></a>

Plataforma multiusuário para criar e publicar sites, em produção em [prumog3.onrender.com](https://prumog3.onrender.com), com mais de 100 features em Gherkin executadas com Playwright. [Apresentação](projetos/prumo-g3.md)

Também mantenho o **Prumo QA Lab**, um sistema fictício com defeitos conhecidos usado para medir, com evidência, o que o Prumo QA acerta e onde falha.

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/secao-qualidade-escuro.svg"><img src="assets/secao-qualidade-claro.svg" alt="Abordagem: arquitetura, automação e qualidade" width="100%"></picture>


- **Teste na camada certa.** Regra de negócio se valida na API ou no banco; a interface fica com o fluxo do usuário.
- **Rastreabilidade.** Requisito → cenário (`@CT-…`) → teste → evidência. O resultado vem do relatório real da execução, nunca de número escrito à mão.
- **Organização espelhada.** Os testes seguem os mesmos módulos do código, separados em unitário, integração, API, E2E, segurança e carga.
- **Falha intermitente é defeito de mecanismo.** Corrijo espera e isolamento; não uso `retry` nem timeout inflado para esconder instabilidade.
- **Documentação que não mente.** O contrato OpenAPI é gerado do código e conferido no build.

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/secao-contato-escuro.svg"><img src="assets/secao-contato-claro.svg" alt="Contato" width="100%"></picture>


[LinkedIn](https://www.linkedin.com/in/ana-lysyk/) · [Prumo G3](https://prumog3.onrender.com) · [Prumo QA](https://prumo-qa-docs.onrender.com/)
