# Acessibilidade, responsivo, CI e limites

## Acessibilidade automática (axe)

`@PF-050` roda o `@axe-core/playwright` com as regras WCAG A e AA (2.0 e 2.1) e boas práticas, em três larguras: 1366×850, 768×1024 e 390×844. Falha listando regra, impacto e elemento.

**Isto não é uma avaliação completa.** Ferramentas automáticas pegam só parte dos problemas de acessibilidade. Navegação por teclado e ordem de foco têm cenários próprios (`@PF-052` a `@PF-054`); leitor de tela e uso real **não foram avaliados**.

### Defeito real achado pela suíte

Os links da trilha tinham nome acessível `Missão 1: Bug`, mas o texto visível era `01 Bug`. Pela WCAG 2.5.3 (rótulo no nome), o nome acessível precisa conter o texto visível. Corrigi em `js/navegacao/progresso.js`: `01 Bug, missão concluída`.

### Por que o axe roda com movimento reduzido

Os blocos aparecem com animação de opacidade. No meio da animação, o axe calcula o contraste com a cor misturada e reporta falsos erros. Emular `prefers-reduced-motion` (preferência real de usuários) faz o conteúdo aparecer opaco, e a medição fica estável. A interface sem essa preferência **não** é medida pelo axe aqui.

## Responsivo

`@PF-051`: sem rolagem horizontal em desktop, tablet e celular (`scrollWidth ≤ innerWidth`). Não avalia estética, só estouro de largura.

## O que a refatoração quebrou (e a suíte pegou)

Ao dividir o CSS em arquivos, as fontes passaram a vir de `css/fonts/…` (404). O cenário `@PF-001`, que falha com qualquer erro de console, apontou na hora; corrigi para `../fonts/`. É o argumento mais concreto para escrever a suíte **antes** de refatorar.

## CI (`.github/workflows/portfolio.yml`)

Roda em pull request e em mudanças relevantes na `main`. Permissão mínima (`contents: read`). Passos: checkout → Node 22 → `npm ci` → instala Chromium → validação estática → tipos → testes → (só na `main`) teste de integração real → publica o relatório como artefato, **também quando falha**.

A validação estática (`scripts/validar-estatico.mjs`) confere que todo arquivo referenciado no `index.html` existe, que todo módulo tem sintaxe válida e que todo `import` aponta para um arquivo real.

## O que o CI não faz

- **Não publica nem bloqueia o GitHub Pages.** A publicação é a "pages build and deployment" configurada no repositório (branch `main`, pasta `docs/`), que roda **independente** deste workflow. Para um teste vermelho realmente impedir a publicação, é preciso mudar a configuração do Pages (origem "GitHub Actions") ou exigir verificação obrigatória na proteção da branch. Isso é uma decisão de infraestrutura e **não foi alterada** sem autorização.
- Não testa Firefox nem Safari: só Chromium.
- Não testa o site já publicado; testa o código da branch servido localmente.

## Limitações conhecidas

- Links externos (LinkedIn, Render) não são verificados pelos testes: só se o `href` está correto, não se o site responde.
- Conteúdo dos projetos privados (por exemplo contagem de cenários do Prumo G3) vem de informação da própria Ana e **não pode ser verificado** a partir deste repositório.
- Resultados do painel do CI dependem do último resumo publicado pela API.

---
[← Índice](../ESTUDO-FRONTEND-E-TESTES.md)
