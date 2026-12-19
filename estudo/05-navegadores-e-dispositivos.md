# 05. Navegadores, emulação e aparelhos físicos

Este guia diz com clareza **o que foi testado e o que não foi**, para ninguém (nem eu) afirmar mais do que a evidência permite.

## O que o projeto executa

| Projeto Playwright | O que é | Escopo |
| --- | --- | --- |
| `chromium`, `firefox`, `webkit` | Motores reais de desktop (viewport 1366×850) | Suíte inteira |
| `android-chrome-emulado` | Chromium emulando o perfil do Pixel 7 | Só o site profissional (`@PF-06x` em diante) |
| `iphone-safari-emulado` | WebKit emulando o perfil do iPhone 14 | Só o site profissional |
| `tablet-emulado` | WebKit emulando o iPad (gen 7) | Só o site profissional |

## Emulação não é aparelho físico

Emular muda viewport, user agent, escala de pixel e toque. **Não** reproduz: teclado virtual, barra de endereço que encolhe, notch real, desempenho de CPU/GPU do aparelho, compartilhamento nativo de verdade, nem o Safari do iOS em si (o WebKit do Playwright é o motor, não o app).

Por isso **não há afirmação de teste em iPhone ou Android físicos**. Essa validação continua pendente e depende de ter os aparelhos.

## Como um teste de largura funciona

PF-064 e PF-110 abrem a página em larguras de 320 a 1440 px e conferem rolagem horizontal. PF-111 mede área de toque (mínimo de 44 px, com tolerância de meio pixel por causa do ponto flutuante do Firefox). PF-112 gira o viewport para a horizontal. PF-113 confere `viewport-fit=cover`, que habilita as áreas seguras do iPhone.

## Achado de CI: WebKit travava na missão 4

No GitHub Actions (Linux), o WebKit falhou na missão 4 da página de missões (`PF-011`): o clique em uma competência ficava preso em "element is not stable" e estourava o tempo. Rodar com `prefers-reduced-motion: reduce` (variável `PF_MOVIMENTO_REDUZIDO=1`) eliminou a falha (504 testes passaram). Isso aponta para a animação como causa, mas **a causa raiz exata não foi isolada**. O CI roda com movimento reduzido como medida documentada, e a investigação do que exatamente instabiliza o botão fica registrada como pendência.

## Limite local conhecido

Nesta máquina Windows, Firefox e WebKit do Playwright não abrem (processo encerra com código de erro do carregador de DLL logo na partida, mesmo com os arquivos presentes). Por isso Firefox e WebKit foram validados **apenas no CI (ubuntu-latest)**; localmente rodam Chromium e as emulações (`npm run test:rapido`).
