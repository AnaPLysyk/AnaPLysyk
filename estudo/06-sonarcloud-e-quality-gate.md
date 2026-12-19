# 06. SonarCloud, Quality Gate e a pipeline

## Como o gate entra no CI (sem ferramenta paga)

O SonarCloud analisa o repositório por conta própria (análise automática). O projeto é público, então a API de leitura responde sem token. `scripts/conferir-sonar.mjs` espera a análise **do commit testado** aparecer e falha se o Quality Gate for `ERROR`. Se o resultado não chegar em 10 minutos, o job também falha: gate não verificado não é gate aprovado. `sonar-project.properties` exclui código de terceiros (Swagger UI) e arquivos gerados (PDFs e capítulos).

## A pipeline do portfólio

| Job | O que faz |
| --- | --- |
| `validar` | npm ci, validação estática (HTML, ícones, central de aprendizado, PDFs), tipos |
| `testes` | matriz com 6 projetos (3 navegadores e 3 emulações), cada um com seu relatório |
| `qualitygate` | Quality Gate do SonarCloud para o commit |
| `aprovado` | um único check que exige todos os anteriores (é o que a proteção de branch deve exigir) |
| `publicar-pages` | só na main, só depois de `aprovado`, e só com a variável `PAGES_VIA_ACTIONS=true` |

## Limite que depende de você

Hoje o GitHub Pages publica direto de `main` / `docs`, **sem esperar o CI**. Para o deploy depender dos checks é preciso trocar, nas configurações do repositório, a origem do Pages para "GitHub Actions" e criar a variável `PAGES_VIA_ACTIONS=true`. Eu não mexi nessas configurações porque alteram a publicação do site.

## O que foi corrigido de verdade

Bug: `sort()` sem função de comparação (API). Vulnerabilidade: `npm ci` sem `--ignore-scripts` (API), e `npx` no workflow (portfólio). Smells: encadeamento opcional, `find`, `dataset`, `at`, `flat`, `structuredClone`, `String.raw`, `replaceAll`, passos sem `async` desnecessário, seletores CSS duplicados, `transition: all`, movimento reduzido, `role="status"` virando `<output>`, injeção de log no próprio script do gate.

## O que foi mantido, e por quê

- **Contraste (S7924, 9 itens):** o Sonar avalia a cor do texto contra a cor de fundo escrita na mesma regra e não compõe fundos translúcidos sobre o fundo escuro da página. O axe-core mede o contraste renderizado e passa nas telas testadas. Um caso real (botão desligado do simulador) foi corrigido.
- **`role="group"` (4) e `tabindex` em `<pre>` (3):** o grupo tem nome acessível; trocar por `<fieldset>` exigiria legenda e mudaria o visual. O `tabindex="0"` em blocos rolantes é o que permite rolar por teclado (regra `scrollable-region-focusable` do axe).
- **`catch (error_)`:** renomeado só para satisfazer a regra S7718.
- **`aria-hidden` no canvas decorativo:** o Sonar acusa conflito em qualquer das duas formas; mantive `aria-hidden`, que é a prática correta para elemento decorativo.

Estes itens podem ser marcados como "falso positivo" ou "aceito" na interface do SonarCloud; isso exige a sua conta, não fiz.

## Estado da main

A análise da `main` (código antigo) reprova o gate por 2 bugs em `docs/jogo.js` e `docs/ceu.js` e, na API, por 1 bug e 1 vulnerabilidade. Os branches desta revisão corrigem os da API e já não contêm o `jogo.js` antigo. O gate da `main` só muda depois do merge, que depende da sua aprovação.
