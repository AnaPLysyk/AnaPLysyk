# Testes

Playwright com axe-core. Rodar: `npm test`. Validar scripts: `npm run validar`.

```
tests/
├── modulos/          um arquivo por módulo da página
├── compartilhado/    orbe
├── design-system/    contraste
├── aparelhos/        matriz de aparelhos (layout, topo, abertura, minigame)
├── transversais/     conteúdo e links, carregamento, layout, acessibilidade, integridade por perfil
└── suporte/          servidor estático, abertura de página, validação de scripts
```

## Projetos

| Projeto | Motor | Escopo |
| --- | --- | --- |
| `chromium` | Chromium | Toda a suíte |
| `webkit` | WebKit (Safari) | Testes marcados com `@webkit` |

## Aparelhos emulados

Emulação de viewport, escala e toque. Nenhum aparelho físico é usado.

| Tipo | Aparelhos |
| --- | --- |
| iPhone | SE, 14, 14 Pro Max |
| Android | Pixel 7, Galaxy S9+ |
| Tablet | iPad Mini, iPad Pro 11 |
| Celular deitado | 844x390, 667x375 |
| Computador | notebook 1366x768, desktop 1920x1080 |

## Verificações por aparelho

| Arquivo | Verifica |
| --- | --- |
| `aparelhos/layout.spec.mjs` | Sem rolagem horizontal, nada além da largura, colunas, retrato |
| `aparelhos/topo.spec.mjs` | Topo em uma linha, menu, atalhos, alvos de toque de 44 px |
| `aparelhos/abertura.spec.mjs` | Nome, LinkedIn e GitHub na primeira tela |
| `aparelhos/minigame.spec.mjs` | Faixa inteira e início por toque, clique ou teclado |

Resultados vêm da última execução em `npm test`; a documentação não guarda números.
