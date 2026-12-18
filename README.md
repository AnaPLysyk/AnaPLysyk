<img src="assets/banner.svg" alt="Ana Paula Lysyk — QA Pleno, Test Automation e Quality Engineering" width="100%">

Trabalho com qualidade de software como engenharia: planejo testes a partir de requisitos, automatizo na camada certa (API, banco ou interface) e deixo cada resultado rastreável até a evidência. Os projetos abaixo são o que construí para praticar isso de ponta a ponta — da aplicação ao pipeline.

## Especialidades

| Área | O que uso |
| --- | --- |
| Automação E2E e de interface | Playwright, TypeScript, Page Object Model, cenários em Gherkin (BDD) |
| Testes de API | Playwright API e validação de contrato OpenAPI/Swagger |
| Dados | PostgreSQL, SQL, migrations versionadas, integridade e isolamento de dados de teste |
| Entrega contínua | Git, GitHub Actions, SonarCloud, ambientes de homologação e produção |
| Gestão e rastreabilidade | Planejamento de testes, regressão, Jira e Qase, análise de causa-raiz de defeitos |

## Projetos

O código-fonte é privado; a documentação e os instaladores públicos estão linkados quando existem.

### Prumo QA
Aplicativo desktop para gestão local de projetos, integrações, testes, agendamentos, agentes e evidências. Interface e regras de negócio separadas por tela, com backend próprio, persistência local e testes unitários; smoke, regressão e E2E rodam em repositório independente, apenas em tags de release e branches de homologação.
**Tecnologias:** JavaScript, TypeScript, Electron, GitHub Actions.
[Apresentação](projetos/prumo-qa.md) · [Instaladores e checksums](https://github.com/AnaPLysyk/Prumo-QA-Releases) · [Site e documentação](https://prumo-qa-docs.onrender.com/)

### QA Orchestrator
Orquestrador de testes por linha de comando e daemon: recebe pedidos, organiza a fila, confere permissões, executa suítes de outros repositórios e registra resultados e evidências. Integra Jira, Qase e GitHub por HTTPS e traz um modelo RSpec que separa API, banco, UI e Page Objects. Execução isolada via Docker, com análise estática no SonarCloud.
**Tecnologias:** Node.js, RSpec, Docker, GitHub Actions, SonarCloud.
[Apresentação e arquitetura](projetos/qa-orchestrator.md)

### Prumo QA Lab
Laboratório independente para medir a qualidade do Prumo QA: um sistema fictício com defeitos e lacunas de teste conhecidos, análise de mutantes, rubricas objetivas e comparação A/B/C com e sem a ferramenta. Responde com evidência onde o Prumo acerta e onde falha.

### Prumo G3
Plataforma multiusuário para criar, editar e publicar sites de negócios, em produção em [prumog3.onrender.com](https://prumog3.onrender.com). Editor visual, autenticação com sessões, assinatura, publicação por endereço público e componentes como agendamento e cardápio. [Apresentação](projetos/prumo-g3.md)
**Engenharia que sustenta o produto:**
- API em Fastify + TypeScript, com contrato OpenAPI mantido igual ao comportamento real;
- PostgreSQL (Neon) com 66 migrations versionadas;
- 112 features em Gherkin (português) executadas com Playwright, organizadas por tipo, camada e módulo;
- CI no GitHub Actions, homologação automática no Render e análise contínua no SonarCloud.

## Como penso qualidade

- **Teste na camada certa.** Regra de negócio se valida na API ou no banco; interface fica com o fluxo do usuário.
- **Rastreabilidade.** Requisito → cenário → teste → evidência. O resultado vem do relatório real da execução, nunca de um número escrito à mão.
- **Falha intermitente é defeito de mecanismo.** Se um teste oscila, corrijo a espera ou o isolamento, não aumento timeout nem uso retry.
- **Ambiente conta.** Banco isolado, dados sintéticos e servidores de teste limpos antes de cada rodada.

## Contato

[LinkedIn](https://www.linkedin.com/in/ana-lysyk/) · [Prumo G3](https://prumog3.onrender.com) · [Prumo QA](https://prumo-qa-docs.onrender.com/)
