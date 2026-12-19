# Design System

Biblioteca visual própria do portfólio, separada das páginas. Duas folhas de estilo e um sprite de ícones; nenhuma dependência.

| Arquivo | Responsabilidade |
|---|---|
| `tokens.css` | Cores, tipografia, espaçamento, raios, movimento e alvo de toque. **Única** fonte desses valores. |
| `componentes.css` | Botões, cartões, selos, etiquetas, menu, formulários, carregamento e erro. Só usa tokens. |
| `icones.svg` | Sprite de ícones de traço (`currentColor`). |
| `../design-system.html` | Página para consultar cada componente e variante, em uso real. |

## Tokens principais

- **Cores:** `--fundo`, `--grafite`, `--texto`, `--suave`, `--azul`, `--rosa`, `--vermelho`, `--sucesso`. Identidade tecnológica do Prumo preservada.
- **Tipografia:** Inter (títulos e corpo) e JetBrains Mono (código), hospedadas em `docs/fonts` (licença OFL).
- **Espaçamento:** `--espaco-1` a `--espaco-8`, escala de 4 px.
- **Breakpoints:** 400, 720, 1100 e 1440 px. Media queries não usam variáveis, por isso estão documentados no cabeçalho de `tokens.css`.
- **Movimento:** `--duracao`, `--curva`. Com `prefers-reduced-motion: reduce` as durações viram 0 e as animações dos componentes são desligadas.

## Acessibilidade

- Foco visível (`:focus-visible`, contorno de 3 px) em tudo que é interativo.
- Alvos de toque de pelo menos 44 px (`--alvo-toque`).
- Campos de formulário sempre com `<label>`, dica ligada por `aria-describedby` e erro com `aria-invalid` + `role="alert"`.
- Estado nunca depende só de cor: o erro tem texto e ícone.
- Contraste conferido automaticamente pelo axe (WCAG 2.2 AA) nos testes PF-065 e PF-070; isso não substitui avaliação manual.

## Como evoluir

Novo componente: escreva em `componentes.css` usando apenas tokens, adicione-o em `design-system.html` com todas as variantes e estados, e rode `npm test`.
