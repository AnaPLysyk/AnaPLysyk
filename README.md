<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/banner-escuro.svg?v=ceu-prumo-qa">
  <img src="assets/banner-claro.svg?v=ceu-prumo-qa" alt="Ana Paula Lysyk — QA Engineer, automação de testes e quality engineering. Marca Prumo." width="100%">
</picture>

# Ana Paula Lysyk
**QA Engineer · Automação de Testes · Quality Engineering**

Sou analista de testes. Faço testes funcionais, regressivos, de API e automação, e gosto de investigar o que acontece além da tela: da interface às APIs e ao banco de dados.

No dia a dia uso Playwright e TypeScript, SQL e PostgreSQL, e registro tudo no Jira e no Qase.

Também desenvolvo projetos próprios, como o **Prumo QA** e o **Prumo G3**, para aplicar o que sei na prática.

Procuro oportunidades como **QA Pleno / QA Automation**, inclusive remotas.

**[▶ Explore o universo da Ana](https://anaplysyk.github.io/AnaPLysyk/)**: quatro missões curtas (encontre o bug, projetos, método e trajetória), em cerca de dois minutos.

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/secao-competencias-escuro.svg"><img src="assets/secao-competencias-claro.svg" alt="Competências" width="100%"></picture>


<picture><source media="(prefers-color-scheme: dark)" srcset="assets/competencias-escuro.svg"><img src="assets/competencias-claro.svg" alt="Competências: Automação E2E e de interface. Playwright, TypeScript, Page Object Model, cenários em Gherkin (BDD). Testes de API e contratos. Playwright API, validação de contrato OpenAPI/Swagger. Dados. PostgreSQL, SQL, migrations versionadas, isolamento de dados de teste. Testes funcionais, regressivos e E2E. Planejamento por requisito, suítes por tipo e módulo, regressão antes de cada entrega. CI/CD. Git, GitHub Actions, Docker, SonarCloud. Rastreabilidade e defeitos. Jira e Qase, identificadores de cenário, reprodução mínima e análise de causa-raiz." width="100%"></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/secao-projetos-escuro.svg"><img src="assets/secao-projetos-claro.svg" alt="Projetos" width="100%"></picture>


### Situação dos projetos

| Projeto | Situação | O que é |
|---|---|---|
| **Prumo QA** | **Em desenvolvimento** | Plataforma de gestão da qualidade, automação e rastreabilidade. Funcionalidades e arquitetura em evolução. |
| **Prumo G3** | **Em desenvolvimento** | Plataforma de criação, publicação e gestão de sites. Funcionalidades e integrações em evolução. |
| **API Node.js + Playwright** | **Projeto demonstrativo** | Projeto reproduzível de desenvolvimento backend, regras de negócio, testes automatizados e integração contínua. |

O código-fonte é privado. Cada projeto tem apresentação técnica pública.

<a href="projetos/prumo-qa.md"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/cartao-prumo-qa-escuro.svg"><img src="assets/cartao-prumo-qa-claro.svg" alt="Prumo QA: gestão local de testes, do ticket à evidência. Electron, TypeScript, MCP." width="100%"></picture></a>

Aplicativo desktop para gestão local de testes: projetos, casos, planos, runs, evidências e agendamentos, com integração a Jira, Qase e GitHub. [Apresentação](projetos/prumo-qa.md) · [Site](https://prumo-qa-docs.onrender.com/) · [Instaladores](https://github.com/AnaPLysyk/Prumo-QA-Releases)

<a href="projetos/prumo-g3.md"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/cartao-prumo-g3-escuro.svg"><img src="assets/cartao-prumo-g3-claro.svg" alt="Prumo G3: plataforma para criar e publicar sites. React, Fastify, PostgreSQL, Playwright." width="100%"></picture></a>

Plataforma multiusuário para criar e publicar sites, com testes automatizados em Playwright. Endereço de acesso: [prumog3.onrender.com](https://prumog3.onrender.com). [Apresentação](projetos/prumo-g3.md)

Também desenvolvi o **QA Orchestrator**, um agente de QA em Docker que executa só o que cada projeto declarou ([apresentação](projetos/qa-orchestrator.md)), e mantenho o **Prumo QA Lab**, um sistema fictício com defeitos conhecidos usado para medir, com evidência, o que o Prumo QA acerta e onde falha.

O único código público é uma **API Node.js de demonstração** (Fastify + TypeScript) com testes Playwright + Gherkin e contrato OpenAPI: [código](https://github.com/AnaPLysyk/qa-api-node-playwright) · [resultado real do GitHub Actions](https://github.com/AnaPLysyk/qa-api-node-playwright/actions/workflows/testes.yml) · [como ela é testada, no portfólio](https://anaplysyk.github.io/AnaPLysyk/#api).

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/secao-qualidade-escuro.svg"><img src="assets/secao-qualidade-claro.svg" alt="Abordagem" width="100%"></picture>


<picture><source media="(prefers-color-scheme: dark)" srcset="assets/abordagem-escuro.svg"><img src="assets/abordagem-claro.svg" alt="Abordagem: Teste na camada certa. Regra de negócio se valida na API ou no banco; a interface fica com o fluxo do usuário. Tudo rastreável. Requisito → cenário → teste → evidência, sempre com o resultado do relatório real da execução. Falha intermitente é defeito. Corrijo a espera e o isolamento do teste; não uso retry nem aumento o tempo limite para esconder instabilidade." width="100%"></picture>

## Engenharia deste portfólio

O site em `docs/` (HTML, CSS e JavaScript puros, sem build, publicado pelo GitHub Pages) tem nove páginas (visão geral, sobre mim, experiência, formação, competências, projetos, laboratório QA, documentação e contato), as quatro missões como complemento, um Design System próprio, quatro PDFs gerados da mesma fonte de dados, a documentação Swagger da API e uma central de aprendizado de QA com 29 capítulos baseados em código real.

| Onde | O que é |
|---|---|
| [`docs/dados/perfil.json`](docs/dados/perfil.json) | fonte única dos dados (site e PDFs) |
| [`docs/design-system.html`](docs/design-system.html) · [`docs/design-system/`](docs/design-system/README.md) | tokens, componentes e ícones |
| [`docs/aprendizado.html`](docs/aprendizado.html) | central de aprendizado (29 capítulos, 11 seções cada) |
| [`docs/swagger.html`](docs/swagger.html) | contrato OpenAPI da API, lido do repositório da API |
| [`docs/documentacao.html`](docs/documentacao.html) · `docs/pdf/` | os 4 PDFs: visualizar, baixar, compartilhar |
| [`ARQUITETURA.md`](ARQUITETURA.md) | pastas, fluxos, testes, CI/CD, variáveis e limitações, com diagramas |
| [`estudo/`](estudo/) | guias de estudo (navegadores e dispositivos, SonarCloud e gate) |

```bash
npm ci
npx playwright install chromium     # firefox e webkit também, se quiser a matriz completa
npm run test:rapido                 # Chromium + emulações de Android e iPhone/iPad
npm test                            # os 6 projetos (no Windows, Firefox e WebKit podem não abrir: veja estudo/05)
npm run validar                     # HTML, ícones, central de aprendizado e PDFs
npm run pdf:gerar                   # regenera os PDFs depois de mudar perfil.json
npm run aprendizado:atualizar       # recopia os trechos de código dos capítulos
```

Celular e tablet são **emulação** (Pixel 7, iPhone 14, iPad); não houve teste em aparelho físico. O CI ([portfolio.yml](.github/workflows/portfolio.yml)) valida, roda a matriz de navegadores e confere o Quality Gate do SonarCloud. O GitHub Pages só passa a esperar o CI depois que a origem for trocada para "GitHub Actions" (veja [estudo/06](estudo/06-sonarcloud-e-quality-gate.md)).

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/secao-contato-escuro.svg"><img src="assets/secao-contato-claro.svg" alt="Contato" width="100%"></picture>


<a href="https://www.linkedin.com/in/ana-lysyk/"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/botao-linkedin-escuro.svg"><img src="assets/botao-linkedin-claro.svg" alt="LinkedIn" width="150" height="48"></picture></a> <a href="https://prumog3.onrender.com"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/botao-g3-escuro.svg"><img src="assets/botao-g3-claro.svg" alt="Prumo G3" width="150" height="48"></picture></a> <a href="https://prumo-qa-docs.onrender.com/"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/botao-qa-escuro.svg"><img src="assets/botao-qa-claro.svg" alt="Prumo QA" width="150" height="48"></picture></a>
