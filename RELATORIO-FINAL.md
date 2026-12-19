# Relatório final de entrega

Duas PRs abertas, **sem merge e sem publicação final**, aguardando a sua aprovação:

- Portfólio: `AnaPLysyk/AnaPLysyk`, PR 1, branch `revisao/engenharia-e-qualidade` (171 arquivos alterados contra a `main`)
- API: `AnaPLysyk/qa-api-node-playwright`, PR 1, mesma branch (38 arquivos alterados)

Prumo QA, Prumo G3 e G3 Administração não foram alterados. Nenhum clone extra, worktree ou diretório redundante foi criado (o clone do portfólio em `projetos-github/AnaPLysyk` foi o único, porque não existia cópia local).

## 1. Arquitetura final

Descrita com diagramas em [ARQUITETURA.md](ARQUITETURA.md) (portfólio) e [docs/arquitetura.md](https://github.com/AnaPLysyk/qa-api-node-playwright/blob/revisao/engenharia-e-qualidade/docs/arquitetura.md) (API). Em uma frase: site estático modular alimentado por uma fonte única de dados, com Design System, PDFs gerados da mesma fonte, central de aprendizado conferida por script, e uma API por domínio e camadas cujo contrato e resultado de CI o site lê.

## 2. Árvore de pastas (resumo)

```text
AnaPLysyk/
  docs/                       site publicado
    *.html                    9 páginas + missoes, aprendizado, capitulo, swagger, design-system
    dados/perfil.json         fonte única
    design-system/            tokens.css, componentes.css, icones.svg, README
    js/                       módulos por domínio (componentes, perfil, projetos, aprendizado, pdf, ...)
    css/                      estilos de página e das missões
    aprendizado/              indice.json + capitulos/ (29)
    swagger/vendor/           Swagger UI 5.36.0 (Apache-2.0)
    pdf/                      4 PDFs gerados
  pdf/                        gerador e verificador dos PDFs
  scripts/                    validar, aprendizado, sonar, favicons, servidor local
  tests/portfolio/            features, steps, paginas (POM), fixtures, utils
  estudo/                     6 guias
  .github/workflows/portfolio.yml
qa-api-node-playwright/
  src/modulos/agendamentos/   routes, controller, service, repository, schema
  src/compartilhado/erros/
  tests/agendamentos/         features, steps, api, unit, contrato
  scripts/                    contrato, rastreabilidade, resumo do CI, gate do Sonar
  docs/                       openapi.json, estrategia-de-qualidade.md, arquitetura.md
  estudo/                     14 guias
```

## 3. Arquivos criados e modificados

Lista completa e sempre atual: aba "Files changed" de cada PR. Principais:

- **Portfólio, criados:** as páginas novas, `docs/js/**` (módulos), `docs/design-system/**`, `docs/dados/perfil.json`, `pdf/**`, `docs/pdf/*.pdf`, `docs/aprendizado/**`, `docs/swagger/**`, ícones e `site.webmanifest`, `scripts/**`, `tests/portfolio/features/site-profissional.feature` e seus steps/POM, `estudo/05` e `06`, `ARQUITETURA.md`, `sonar-project.properties`.
- **Portfólio, modificados:** `docs/index.html` (virou a Visão geral; a home antiga é `missoes.html`), `README.md`, `playwright.config.ts`, workflow.
- **Portfólio, removidos ou movidos:** `docs/estilo.css` (dividido em `docs/css/`), `docs/jogo.js` (dividido em `docs/js/missoes/`), `ceu.js`, `api-evidencias.js`, `api-simulada.js` (movidos para `docs/js/`).
- **API:** `tests/agendamentos/contrato/contrato.spec.ts`, `playwright.config.ts` (projeto de contrato), correção da descrição do 415 em `agendamentos.schema.ts` e `docs/openapi.json`, linhas de matriz em `docs/estrategia-de-qualidade.md`, `docs/arquitetura.md`, `scripts/conferir-sonar.mjs`, `sonar-project.properties`, workflow, correções do Sonar, README.

## 4. Caminhos pedidos

| Item | Caminho |
| --- | --- |
| Swagger | `docs/swagger.html` (site) · `/docs` na API local · contrato em `docs/openapi.json` da API |
| Documentação | `docs/documentacao.html` · `ARQUITETURA.md` · `docs/arquitetura.md` da API |
| Design System | `docs/design-system.html` · `docs/design-system/` |
| Central de aprendizado | `docs/aprendizado.html` · `docs/aprendizado/capitulos/` |
| PDFs | `docs/pdf/` (4 arquivos) · gerador em `pdf/` |
| Favicon | `docs/favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `icon-*.png`, `site.webmanifest` |

## 5. Resultados reais

| Verificação | Resultado | Onde foi medido |
| --- | --- | --- |
| Portfólio, Chromium | 105 passaram | CI e local |
| Portfólio, Firefox | 105 passaram | **só no CI** (não abre na máquina Windows) |
| Portfólio, WebKit | 105 passaram | **só no CI**, com movimento reduzido ligado |
| Android (Pixel 7), iPhone 14, iPad | 63 passaram em cada | emulação |
| Total do portfólio | 504 passaram, 0 falharam | CI |
| Teste de integração real (resumo publicado) | passou | local (no CI roda só na `main`) |
| API | 37 passaram (cenários, unidade, contrato) | CI e local |
| PDFs | 4 atualizados, com texto selecionável, sem imagens | `npm run validar` |
| Central de aprendizado | 29 capítulos, trechos conferidos contra o código | `npm run validar` |
| SonarCloud, PR do portfólio | gate OK; 0 bugs, 0 vulnerabilidades, 16 smells | SonarCloud |
| SonarCloud, PR da API | gate OK | SonarCloud |
| Acessibilidade | axe-core sem violações nas telas testadas | testes |

**Falhas separadas:** *pré-existente:* PF-050 falhou uma vez no baseline por `spawn UNKNOWN` do Chromium (ambiente) e passou depois. *Regressões minhas, corrigidas:* PDF desatualizado no CI, tolerância de meio pixel no toque do Firefox, quebras de `hidden` ao trocar `<p>` por `<output>`. *Mudanças esperadas:* a home antiga passou a `missoes.html`, e os testes das missões foram apontados para ela. *Pendente sem causa isolada:* travamento do WebKit na missão 4 com animações ligadas.

**Mobile:** só emulação. **Não há teste em iPhone ou Android físicos.** Desempenho (Lighthouse) não foi medido.

## 6. SonarCloud e CI/CD

- Os achados reais foram corrigidos (bug de `sort`, `npm ci` sem `--ignore-scripts`, `npx` no workflow, injeção de log, dezenas de smells). Os 16 que ficaram estão explicados em [estudo/06](estudo/06-sonarcloud-e-quality-gate.md). Não existia "56 menores" exato na análise atual: a PR chegou a ter 78 achados, de gravidades variadas, não só menores.
- Pipeline: `validar` → `testes` (6 em paralelo) e `qualitygate` → `aprovado` → `publicar-pages`. Nenhuma ferramenta paga, nenhum segredo.
- **A `main` ainda reprova o gate** por bugs do código antigo (`docs/jogo.js`, `docs/ceu.js` no portfólio; 1 bug e 1 vulnerabilidade na API). Isso se resolve com o merge.
- **O Pages não depende do CI hoje.** Para depender: Settings > Pages > origem "GitHub Actions", e variável de repositório `PAGES_VIA_ACTIONS=true`. Não alterei.

## 7. Pendências

1. Decidir o merge das duas PRs (merge da API e do portfólio, nessa ordem, porque o site lê o contrato da `main` da API).
2. Trocar a origem do Pages e criar `PAGES_VIA_ACTIONS` (e, se quiser, exigir o check `aprovado` na proteção de branch).
3. Marcar no SonarCloud, com a sua conta, os falsos positivos de contraste, `role="group"` e `tabindex`.
4. Investigar a causa raiz do travamento do WebKit e então desligar o movimento reduzido do CI.
5. Testar em iPhone e Android físicos, se for afirmar isso em algum lugar.
6. Medir desempenho (Lighthouse).
7. Resolver Firefox e WebKit locais no Windows (opcional; o CI cobre).

## 8. Informações profissionais a confirmar

Nada disso foi inventado; as páginas e PDFs omitem as seções até você informar:

- Empresas, cargos, períodos e responsabilidades
- Formação acadêmica (instituição, curso, período, situação)
- Cursos e certificações (nome, instituição, ano)

Também confirme: o e-mail de contato (lysykana@gmail.com) e o texto do resumo e da abordagem em `docs/dados/perfil.json`. Prumo QA e Prumo G3 aparecem como "Em desenvolvimento" e a API como "Projeto demonstrativo". Nenhuma certificação ou conformidade integral com normas é declarada; ISTQB, ISO e WCAG aparecem como **referências de estudo**.

## 9. Ordem de estudo recomendada

1. [APRENDENDO-API-E-TESTES.md](https://github.com/AnaPLysyk/qa-api-node-playwright/blob/revisao/engenharia-e-qualidade/APRENDENDO-API-E-TESTES.md) e `estudo/01` a `07` da API: como a API funciona (Node, REST, camadas, status HTTP).
2. Capítulos 1 a 4 da central (fundamentos, ISTQB/BSTQB, ISO 29119, ISO 25010): vocabulário.
3. Capítulos 8 a 10 e `docs/estrategia-de-qualidade.md`: contrato, regras de negócio, técnicas de teste.
4. Capítulos 11 a 16 e `estudo/08` a `10` da API: Playwright, BDD, POM, API e interface.
5. Capítulos 17 a 20 e 28: integração, regressão, concorrência, mutação, investigação de defeitos.
6. Capítulos 21 a 23 e `estudo/06`: Git, CI/CD, SonarCloud.
7. Capítulos 24 a 27 e [ARQUITETURA.md](ARQUITETURA.md): Design System, responsividade, acessibilidade, segurança.
8. Capítulo 29: preparação para entrevistas, por último, depois de ter explicado tudo isso com as próprias palavras.
