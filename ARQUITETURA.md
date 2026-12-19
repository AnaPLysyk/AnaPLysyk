# Arquitetura do portfólio

Site estático (HTML, CSS e JavaScript puros, sem build) publicado pelo GitHub Pages a partir de `docs/`. Os mesmos dados alimentam o site e os PDFs. Tudo o que é conferido (trechos de código, PDFs, ícones, contrato) é conferido por script, não por memória.

## 1. Estrutura de pastas

```mermaid
flowchart TD
  R["AnaPLysyk/"] --> D["docs/ (o site publicado)"]
  R --> T["tests/portfolio (Playwright + Gherkin + POM)"]
  R --> P["pdf/ (gerador dos 4 PDFs)"]
  R --> S["scripts/ (validar, aprendizado, sonar, favicons, servidor local)"]
  R --> E["estudo/ (guias de estudo)"]
  R --> W[".github/workflows/portfolio.yml"]
  D --> DD["dados/perfil.json (fonte única)"]
  D --> DS["design-system/ (tokens, componentes, ícones)"]
  D --> DJ["js/ (módulos por domínio)"]
  D --> DA["aprendizado/ (29 capítulos em JSON)"]
  D --> DW["swagger/ (Swagger UI vendorizado)"]
  D --> DP["pdf/ (PDFs gerados)"]
  D --> DH["*.html (uma casca por página)"]
```

| Pasta | Responsabilidade |
| --- | --- |
| `docs/js/componentes` | cabeçalho com menu, cartão de projeto, lista de páginas |
| `docs/js/perfil`, `experiencia`, `formacao`, `competencias`, `projetos`, `laboratorio-qa`, `documentacao` | uma página, um módulo |
| `docs/js/servicos` | leitura do perfil e do aprendizado (única porta de entrada de dados) |
| `docs/js/utils` | criação de elementos sem `innerHTML` (todo texto entra por `textContent`) |
| `docs/js/missoes`, `api`, `animacoes` | as missões e a seção da API, complementares ao site |
| `docs/design-system` | `tokens.css`, `componentes.css`, `icones.svg`, README (independente do conteúdo) |

## 2. Fluxo de uma página

```mermaid
sequenceDiagram
  participant N as Navegador
  participant H as pagina.html (casca)
  participant I as iniciar-pagina.js
  participant S as servicos/carregar-perfil.js
  participant M as módulo da página
  N->>H: abre a página
  H->>I: script type=module
  I->>S: carrega docs/dados/perfil.json
  S-->>I: perfil
  I->>M: módulo[data-pagina](perfil, main)
  M-->>N: DOM montado (menu, conteúdo, rodapé)
  I-->>N: body[data-pronto=true]
```

Falha no carregamento mostra um aviso em `role="alert"` em vez de página em branco. O atributo `data-pronto` é o que os testes aguardam (nunca `waitForTimeout`).

## 3. Fonte única dos dados

```mermaid
flowchart LR
  J["docs/dados/perfil.json"] --> SITE["páginas do site"]
  J --> PDF["pdf/documentos/*.mjs (pdfkit)"]
  PDF --> OUT["docs/pdf/*.pdf (texto selecionável, sem imagens)"]
  PDF -. "npm run pdf:verificar" .-> CI["CI falha se o PDF estiver desatualizado"]
```

Experiência, formação e cursos estão vazios porque **não foram informados**; as páginas e PDFs omitem a seção em vez de inventar. Os itens pendentes ficam em `pendencias` do JSON.

## 4. Integração com a API

```mermaid
flowchart LR
  subgraph API["qa-api-node-playwright"]
    A["Fastify (routes, controller, service, repository)"]
    O["docs/openapi.json (gerado do código)"]
    CI1["GitHub Actions"] --> EV["branch evidencias: ultima-execucao.json"]
  end
  O -- "raw.githubusercontent.com" --> SW["swagger.html (Swagger UI, sem Try it out)"]
  EV -- "raw.githubusercontent.com" --> PN["painel de CI (missoes.html)"]
  A -. "rodar local: /docs" .-> L["Swagger UI real, com Try it out"]
```

O site nunca chama a API de agendamentos (um teste garante isso, PF-036): ele lê só o contrato e o resumo publicado. A simulação no navegador é rotulada como simulação.

## 5. Fluxo dos testes

```mermaid
flowchart LR
  F["features .feature (@PF-NNN)"] --> B["bddgen gera specs"]
  B --> ST["steps"] --> PO["Page Objects"] --> SV["servidor local (scripts/servir-portfolio.mjs)"]
  SV --> BR["Chromium · Firefox · WebKit · Pixel 7 · iPhone 14 · iPad (emulação)"]
  BR --> AX["axe-core + asserções"] --> RP["relatório HTML + JSON"]
```

Os três navegadores de desktop rodam a suíte inteira (105 cenários cada). As três emulações rodam só as páginas do site profissional (63 cada). Total no CI: 504. Detalhes e limites em [estudo/05](estudo/05-navegadores-e-dispositivos.md).

## 6. CI/CD

```mermaid
flowchart LR
  PR["pull request / push main"] --> V["validar"]
  V --> T["testes (matriz de 6)"]
  V --> Q["qualitygate (SonarCloud)"]
  T --> A["aprovado"]
  Q --> A
  A -->|"main + PAGES_VIA_ACTIONS=true"| D["publicar-pages"]
```

Detalhes em [estudo/06](estudo/06-sonarcloud-e-quality-gate.md).

## 7. Variáveis de ambiente

| Variável | Onde | Para quê |
| --- | --- | --- |
| `PORTA_DO_PORTFOLIO` | testes, servidor local | porta do servidor (padrão 4173) |
| `CHROME_PATH` | testes | usa um Chrome instalado no lugar do Chromium do Playwright |
| `PF_MOVIMENTO_REDUZIDO` | testes, CI | emula `prefers-reduced-motion` (o CI liga) |
| `APRENDIZADO_API_DIR` | `scripts/aprendizado.mjs` | pasta do repositório da API (padrão: pasta irmã) |
| `PDF_SAIDA` | `pdf/gerar-documentos.mjs` | pasta de saída dos PDFs |
| `COMMIT`, `PULL_REQUEST`, `SONAR_PROJETO`, `SONAR_PRAZO_MIN` | `scripts/conferir-sonar.mjs` | commit testado, número da PR, projeto e prazo de espera |
| `PAGES_VIA_ACTIONS` (variável do repositório) | workflow | liga a publicação do Pages pelo Actions |

Nenhum segredo é necessário.

## 8. Limitações conhecidas

- O Pages publica direto de `main` / `docs` e **não espera o CI** até a origem ser trocada para "GitHub Actions".
- Firefox e WebKit não abrem na máquina Windows de desenvolvimento; foram validados só no CI (Linux).
- Celular e tablet são **emulação**; nenhum teste em iPhone ou Android físico foi feito.
- O CI roda com movimento reduzido porque o WebKit travava na missão 4 com animações ligadas; a causa exata não foi isolada.
- O Swagger do site não executa chamadas ("Try it out" desligado); para isso, rode a API local e abra `/docs`.
- Desempenho (Lighthouse) não foi medido.
- Dados profissionais (experiência, formação, cursos) pendentes de confirmação.
