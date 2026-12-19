# language: pt
# Módulo: portfólio · Tipo: interface (dados do CI simulados)
Funcionalidade: Abertura e navegação do portfólio
  Como recrutador ou profissional de tecnologia
  Quero escolher como conhecer o trabalho da Ana e me mover entre as seções
  Para chegar rápido ao que me interessa

  @PF-001
  Cenário: Abrir o portfólio sem erros inesperados
    Quando a pessoa abre o portfólio
    Então o título principal é "Ana Paula Lysyk"
    E não há erros inesperados no console

  @PF-002
  Esquema do Cenário: Escolher o caminho de visita
    Quando a pessoa abre o portfólio
    E escolhe o caminho "<caminho>"
    Então a seção "<seção>" aparece na tela

    Exemplos:
      | caminho                      | seção                |
      | Conheça meu trabalho         | Conheça meu trabalho |
      | Explore os desafios técnicos | Encontre o bug       |

  @PF-003
  Esquema do Cenário: Ir a uma missão pelo cabeçalho
    Quando a pessoa abre o portfólio
    E vai para a missão <número> pelo cabeçalho
    Então a seção "<seção>" aparece na tela

    Exemplos:
      | número | seção                  |
      | 1      | Encontre o bug         |
      | 2      | Conheça meus projetos  |
      | 3      | Como eu trabalho       |
      | 4      | Minha trajetória       |
