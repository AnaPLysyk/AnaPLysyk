# language: pt
# Módulo: portfólio · Tipo: interface (dados do CI simulados)
Funcionalidade: Acessibilidade e responsividade
  Como pessoa que usa teclado, leitor de tela ou celular
  Quero usar o portfólio sem barreiras
  Para conseguir conhecer o trabalho da Ana

  Regras:
    - A verificação automática (axe) não substitui avaliação manual; ela pega erros comuns, não todos.

  @PF-050
  Esquema do Cenário: Sem violações automáticas de acessibilidade em <tela>
    Dado que a tela é <tela> com <largura> por <altura> pixels
    Quando a pessoa abre o portfólio
    Então o axe não encontra violações das regras WCAG A, AA e boas práticas

    Exemplos:
      | tela    | largura | altura |
      | desktop | 1366    | 850    |
      | tablet  | 768     | 1024   |
      | celular | 390     | 844    |

  @PF-051
  Esquema do Cenário: Sem rolagem horizontal em <tela>
    Dado que a tela é <tela> com <largura> por <altura> pixels
    Quando a pessoa abre o portfólio
    Então a página não tem rolagem horizontal

    Exemplos:
      | tela    | largura | altura |
      | desktop | 1366    | 850    |
      | tablet  | 768     | 1024   |
      | celular | 390     | 844    |

  @PF-052
  Cenário: Chegar aos caminhos de visita só com o teclado
    Quando a pessoa abre o portfólio
    E pressiona Tab até focar "Explore os desafios técnicos"
    Então o elemento focado tem indicador de foco visível
    Quando a pessoa pressiona Enter
    Então a seção "Encontre o bug" aparece na tela

  @PF-053
  Cenário: Percorrer as etapas do requisito à evidência com as setas
    Quando a pessoa abre o portfólio
    E foca a etapa "Requisito"
    E pressiona a seta para a direita 2 vezes
    Então a etapa "Steps" está selecionada
    Quando a pessoa pressiona End
    Então a etapa "Evidência" está selecionada
    Quando a pessoa pressiona Home
    Então a etapa "Requisito" está selecionada

  @PF-054
  Cenário: O link de pular leva ao perfil técnico
    Quando a pessoa abre o portfólio
    E pressiona Tab
    Então o elemento focado é o link "Pular para o perfil técnico"
    Quando a pessoa pressiona Enter
    Então a seção "Perfil técnico e contatos" aparece na tela
