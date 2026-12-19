# language: pt
# Módulo: portfólio · Tipo: interface (dados do CI simulados)
Funcionalidade: Projetos e links profissionais
  Como recrutador
  Quero ver os projetos da Ana e chegar aos perfis profissionais
  Para avaliar o trabalho e entrar em contato

  @PF-020
  Esquema do Cenário: Abrir um projeto mostra o resumo e o link público
    Quando a pessoa abre o portfólio
    E abre o projeto "<projeto>"
    Então o painel do projeto "<projeto>" menciona "<trecho>"
    E o painel do projeto "<projeto>" tem o link "<link>" para "<destino>"

    Exemplos:
      | projeto   | trecho              | link                                | destino                                  |
      | Prumo QA  | Aplicativo desktop  | Apresentação e documentação pública | https://prumo-qa-docs.onrender.com/      |
      | Prumo G3  | Cria e publica sites | Abrir o Prumo G3                   | https://prumog3.onrender.com             |

  @PF-021
  Esquema do Cenário: Alternar o aspecto de um projeto
    Quando a pessoa abre o portfólio
    E abre o projeto "Prumo QA"
    E abre o aspecto "<aspecto>"
    Então o aspecto "<aspecto>" menciona "<trecho>"

    Exemplos:
      | aspecto      | trecho                       |
      | Problema     | espalha o trabalho           |
      | O que fiz    | Uma pasta por tela           |
      | Como testei  | Testes unitários no produto  |
      | Ferramentas  | Electron                     |

  @PF-022
  Cenário: Os links profissionais apontam para os perfis corretos
    Quando a pessoa abre o portfólio
    Então o link "LinkedIn" do cabeçalho aponta para "https://www.linkedin.com/in/ana-lysyk/"
    E o link "README no GitHub" aponta para "https://github.com/AnaPLysyk/AnaPLysyk#readme"
