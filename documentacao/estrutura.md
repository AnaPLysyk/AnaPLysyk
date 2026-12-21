# Estrutura do site

Tudo que é publicado fica em `docs/`. `index.html` reúne as seções; cada pasta abaixo cuida de uma parte.

```
docs/
├── index.html
├── design-system/        aparência: fontes, tokens, base, botões, movimento
├── compartilhado/        partes usadas em toda a página
│   ├── topo/             cabeçalho e menu
│   ├── rodape/           rodapé
│   ├── fundo-espacial/   céu com estrelas e cometas
│   ├── orbe/             mascote com órbitas
│   └── revelacao/        entrada suave das seções
├── modulos/              uma pasta por seção da página
│   ├── abertura/
│   ├── minigame/
│   ├── sobre/
│   ├── competencias/
│   ├── experiencia/
│   ├── projetos/
│   └── contato/
└── img/                  imagens
```

## Módulos

| Pasta | Arquivos | Responsabilidade |
| --- | --- | --- |
| `modulos/abertura` | `abertura.css` | Nome, apresentação e botões iniciais |
| `modulos/minigame` | `minigame.js` e módulos de apoio | Faixa com o jogo opcional do mascote |
| `modulos/sobre` | `sobre.css` | Retrato e texto de apresentação |
| `modulos/competencias` | `competencias.css` | Seis competências em grade |
| `modulos/experiencia` | `experiencia.css` | Linha do tempo e reconhecimentos |
| `#formacao` (usa `experiencia.css`) | — | Cursos da Etep na mesma linha do tempo |
| `modulos/projetos` | `projetos.css` | Prumo QA e Prumo G3 |
| `modulos/contato` | `contato.css` | LinkedIn, GitHub e e-mail |

## Minigame

| Arquivo | Função |
| --- | --- |
| `minigame.js` | Liga entradas (clique, toque, teclado) e observadores |
| `partida.js` | Iniciar, saltar, pausar, colidir e terminar |
| `laco.js` | Laço de animação, ativo só com a faixa visível |
| `desenho.js` | Compõe o quadro |
| `cenario.js` | Faixas do chão em perspectiva |
| `obstaculos.js` | Obstáculos do chão (asteroides, planetas, cristais) e voadores em três alturas (cometas, satélites, ovnis, luas, telescópio James Webb; o buraco negro puxa a mascote e o buraco branco leva adiante sem explodir): criação, colisão e desenho |
| `personagem.js` | Mascote e sombra |
| `explosao.js` | Partículas e anéis da colisão |
| `interface.js` | Elementos da página (placar, dica, pausa, fim) |
| `estado.js` | Estado compartilhado do jogo, inclusive o nível |
| `cores.js` | Cores do jogo |

## Fundo espacial e órbe

| Arquivo | Função |
| --- | --- |
| `fundo-espacial/ceu.js` | Canvas, laço e ponteiro |
| `fundo-espacial/estrelas.js` | Estrelas e brilho perto do mouse |
| `fundo-espacial/cometas.js` | Cometas |
| `orbe/particulas-da-orbe.js` | Partículas sobre as órbitas |
| `orbe/orbe-na-rolagem.js` | Posição e giro conforme a rolagem |

Os scripts são módulos ES carregados em `index.html` com `type="module"`.

## PDF para o RH

| Arquivo | Função |
| --- | --- |
| `design-system/impressao.css` | Estilo de impressão: sem jogo, céu animado, menu e botão de PDF; páginas de 1280 × 2500 px |
| `ana-paula-lysyk-portfolio.pdf` | PDF gerado a partir da página, baixado pelo botão "Baixar em PDF" |
| `tests/suporte/gerar-pdf.mjs` | Gera o PDF: `npm run pdf`. Rode de novo sempre que o texto da página mudar |
