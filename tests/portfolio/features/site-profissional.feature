# language: pt
# Módulo: site profissional · Tipo: interface (dados de dados/perfil.json)
Funcionalidade: Páginas profissionais do site
  Como recrutadora ou pessoa técnica
  Quero achar rápido quem é a Ana, o que ela fez e como falar com ela
  Para decidir se sigo com o processo

  Regras:
    - O conteúdo vem de um único arquivo (docs/dados/perfil.json); nada importante fica escondido em missões.
    - A verificação automática (axe) não substitui avaliação manual.

  @PF-060
  Cenário: A visão geral apresenta posicionamento, projetos e contato
    Quando a pessoa abre a página "index.html" do site
    Então o título da página é "Ana Paula Lysyk"
    E a página mostra "QA Pleno / QA Automation"
    E a página mostra "Prumo QA"
    E a página mostra "Em desenvolvimento"

  @PF-061
  Esquema do Cenário: Cada página do menu abre com o seu título
    Quando a pessoa abre a página "<arquivo>" do site
    Então o título da página é "<título>"

    Exemplos:
      | arquivo             | título                   |
      | sobre.html          | Sobre mim                |
      | experiencia.html    | Experiência profissional |
      | formacao.html       | Formação                 |
      | competencias.html   | Competências             |
      | projetos.html       | Projetos                 |
      | laboratorio-qa.html | Laboratório QA           |
      | documentacao.html   | Documentação             |
      | contato.html        | Contato                  |

  @PF-062
  Cenário: O contato mostra o e-mail profissional
    Quando a pessoa abre a página "contato.html" do site
    Então a página mostra "lysykana@gmail.com"

  @PF-063
  Esquema do Cenário: O menu do celular abre, navega e fecha com Esc em <largura> pixels
    Dado que a tela é celular com <largura> por 740 pixels
    Quando a pessoa abre a página "index.html" do site
    Então o menu está fechado
    Quando abre o menu pelo botão
    Então o menu está aberto
    E o menu mostra os 9 itens de navegação
    Quando pressiona Esc no menu
    Então o menu está fechado
    Quando abre o menu pelo botão
    E escolhe "Projetos" no menu
    Então o título da página é "Projetos"

    Exemplos:
      | largura |
      | 320     |
      | 390     |

  @PF-064
  Esquema do Cenário: Sem rolagem horizontal em <arquivo> com <largura> pixels
    Dado que a tela é celular com <largura> por 740 pixels
    Quando a pessoa abre a página "<arquivo>" do site
    Então o site não tem rolagem horizontal

    Exemplos:
      | arquivo             | largura |
      | index.html          | 320     |
      | projetos.html       | 320     |
      | competencias.html   | 360     |
      | laboratorio-qa.html | 375     |
      | contato.html        | 412     |

  @PF-065
  Esquema do Cenário: Sem violações de acessibilidade automáticas em <arquivo>
    Dado que a tela é celular com 390 por 844 pixels
    Quando a pessoa abre a página "<arquivo>" do site
    Então o axe não encontra violações no site

    Exemplos:
      | arquivo             |
      | index.html          |
      | sobre.html          |
      | experiencia.html    |
      | formacao.html       |
      | competencias.html   |
      | projetos.html       |
      | laboratorio-qa.html |
      | documentacao.html   |
      | contato.html        |

  @PF-070
  Esquema do Cenário: O Design System é navegável e acessível em <largura> pixels
    Dado que a tela é celular com <largura> por 844 pixels
    Quando a pessoa abre a página "design-system.html" do site
    Então o título da página é "Design System"
    E a página mostra "Formulários"
    E o site não tem rolagem horizontal
    E o axe não encontra violações no site

    Exemplos:
      | largura |
      | 320     |
      | 1440    |

  @PF-071
  Cenário: A documentação aponta para o Design System
    Quando a pessoa abre a página "documentacao.html" do site
    Então a página mostra "Design System"

  @PF-080
  Cenário: A documentação oferece os 4 PDFs com visualizar, baixar e compartilhar
    Quando a pessoa abre a página "documentacao.html" do site
    Então cada um dos 4 documentos PDF tem as ações Visualizar, Baixar e Compartilhar
    E os 4 arquivos PDF respondem como application/pdf

  @PF-081
  Cenário: A visão geral dá acesso direto ao currículo em PDF
    Quando a pessoa abre a página "index.html" do site
    Então o link "Currículo (PDF)" aponta para um PDF existente

  @PF-082
  Cenário: Sem compartilhamento nativo, "Compartilhar" baixa o arquivo
    Dado que o navegador não oferece compartilhamento de arquivos
    Quando a pessoa abre a página "documentacao.html" do site
    E aciona "Compartilhar" do documento "Currículo profissional"
    Então o download de "curriculo-ana-lysyk.pdf" é iniciado
    E o aviso diz que o download foi iniciado
