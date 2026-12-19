# Organização do frontend

O portfólio é HTML, CSS e JavaScript puros, publicados pelo GitHub Pages a partir da pasta `docs/`. Não há build: o que está em `docs/` é o que o navegador recebe.

## Antes e depois

| Antes | Depois |
|---|---|
| `docs/jogo.js` (527 linhas, uma função anônima misturando progresso, quatro missões, conteúdo e página) | `docs/js/` com módulos ES, um por responsabilidade |
| `docs/estilo.css` (um arquivo de 500 linhas) | `docs/css/` com 13 arquivos, na mesma ordem do arquivo original |
| `docs/api-simulada.js`, `docs/api-evidencias.js`, `docs/ceu.js` soltos na raiz | `docs/js/api/` e `docs/js/animacoes/` |

## Mapa de `docs/js/`

| Pasta / arquivo | Responsabilidade |
|---|---|
| `principal.js` | Ponto de entrada: só monta cada parte, na ordem. |
| `compartilhado/dom.js` | `$`, `$$`, navegação por setas em abas, `marcarAba`. Sem estado. |
| `navegacao/progresso.js` | Missões concluídas (localStorage), trilha do cabeçalho, conquistas, aviso, reinício. |
| `navegacao/secao-atual.js` | Destaca a missão na tela e revela blocos ao rolar. Recebe um *callback*: não conhece as missões. |
| `conteudo/*.js` | **Dados** de cada missão (casos de bug, projetos, etapas do método, competências). Editar texto não toca em comportamento. |
| `missoes/missao-N-*.js` | **Comportamento** de cada missão. Cada uma importa só o seu conteúdo e `concluirMissao`. |
| `apresentacao/orbe.js` | Partículas do mascote na abertura. |
| `api/simulacao-no-navegador.js` | Simulação dos testes, executada no navegador. **Não chama a API.** |
| `api/painel-ci-e-fluxo.js` | Painel do último CI e fluxo "do requisito à evidência". Lê o resumo publicado pelo GitHub Actions. |
| `animacoes/ceu.js` | Fundo animado. |

## Regra de divisão

Dividi só onde havia responsabilidades diferentes: conteúdo × comportamento, e uma missão × outra. Não criei camadas, injeção de dependência nem estado global novo. O único estado compartilhado é o progresso (`navegacao/progresso.js`), por ser realmente comum às quatro missões.

## Simulação × API real

- **Simulação no navegador** (`api/simulacao-no-navegador.js`): reproduz passos de um cenário (por exemplo o CT-003) com um agendamento fictício em memória. A própria saída diz "SIMULAÇÃO NO NAVEGADOR" e "Não é o resultado do Playwright". O teste `@PF-036` prova que ela não faz chamada de rede à API.
- **API real**: código em `AnaPLysyk/qa-api-node-playwright`, executada pelo GitHub Actions. O painel "Última execução no GitHub Actions" mostra o resumo **publicado por essa execução real**.

---
[← Índice](../ESTUDO-FRONTEND-E-TESTES.md)
