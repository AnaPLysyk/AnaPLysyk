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

  # O contrato vem do repositório da API. Nos testes comuns ele é simulado com uma cópia (fixtures/openapi-api.json);
  # o cenário @integracao-real lê o arquivo publicado de verdade.
  @PF-090
  Cenário: O Swagger lista as 4 operações do contrato e não permite enviar requisições
    Dado que o contrato da API está publicado com o conteúdo de teste
    Quando a pessoa abre a página "swagger.html" do site
    Então o Swagger mostra as operações:
      | GET  | /api/v1/saude                                |
      | POST | /api/v1/agendamentos                         |
      | GET  | /api/v1/agendamentos/{id}                    |
      | POST | /api/v1/agendamentos/{id}/cancelamento       |
    E o Swagger não oferece o botão "Try it out"

  @PF-091
  Cenário: A página explica como testar de verdade, localmente
    Dado que o contrato da API está publicado com o conteúdo de teste
    Quando a pessoa abre a página "swagger.html" do site
    Então a página mostra "npm start"
    E a página mostra "http://127.0.0.1:3000/docs"

  @PF-092
  Cenário: Com o contrato indisponível, a página avisa em vez de ficar vazia
    Dado que o contrato da API está indisponível
    Quando a pessoa abre a página "swagger.html" do site
    Então aparece o alerta "Não foi possível carregar o contrato agora"

  @PF-093 @integracao-real
  Cenário: O contrato publicado de verdade carrega no Swagger
    Quando a pessoa abre a página "swagger.html" do site
    Então o Swagger mostra pelo menos 4 operações

  # Central de aprendizado: 29 capítulos em arquivos JSON, todos com as mesmas 11 seções.
  @PF-100
  Cenário: O índice lista os 29 capítulos
    Quando a pessoa abre a página "aprendizado.html" do site
    Então o título da página é "Central de aprendizado QA"
    E a lista mostra 29 capítulos

  @PF-101
  Esquema do Cenário: O capítulo <capitulo> tem as 11 seções obrigatórias
    Quando a pessoa abre a página "capitulo.html?c=<capitulo>" do site
    Então o capítulo tem as seções obrigatórias na ordem

    Exemplos:
      | capitulo                     |
      | fundamentos-de-qualidade     |
      | playwright                   |
      | testes-de-concorrencia       |
      | preparacao-para-entrevistas  |

  @PF-102
  Cenário: Um capítulo inexistente avisa em vez de ficar em branco
    Quando a pessoa abre a página "capitulo.html?c=nao-existe" do site
    Então aparece o alerta "Capítulo não encontrado"

  @PF-103
  Cenário: Marcar um capítulo como estudado persiste ao recarregar
    Quando a pessoa abre a página "capitulo.html?c=playwright" do site
    E marca o capítulo como estudado
    E recarrega a página
    Então o capítulo continua marcado como estudado

  @PF-104
  Esquema do Cenário: Sem violações de acessibilidade nem rolagem horizontal em <arquivo> com <largura> pixels
    Dado que a tela é celular com <largura> por 740 pixels
    Quando a pessoa abre a página "<arquivo>" do site
    Então o site não tem rolagem horizontal
    E o axe não encontra violações no site

    Exemplos:
      | arquivo                                    | largura |
      | aprendizado.html                           | 320     |
      | capitulo.html?c=testes-de-concorrencia     | 320     |
      | capitulo.html?c=testes-de-concorrencia     | 390     |

  # Responsividade: larguras pedidas (320, 360, 375, 390, 412, 768, 1024, 1440), toque e orientação.
  # Isto é EMULAÇÃO de viewport; não substitui teste em iPhone ou Android físicos.
  @PF-110
  Esquema do Cenário: Sem rolagem horizontal em <largura> pixels de largura
    Dado que a tela é <tela> com <largura> por <altura> pixels
    Quando a pessoa abre a página "<arquivo>" do site
    Então o site não tem rolagem horizontal

    Exemplos:
      | tela    | largura | altura | arquivo                         |
      | celular | 320     | 568    | index.html                      |
      | celular | 360     | 740    | projetos.html                   |
      | celular | 375     | 667    | competencias.html               |
      | celular | 390     | 844    | documentacao.html               |
      | celular | 412     | 915    | capitulo.html?c=playwright      |
      | tablet  | 768     | 1024   | aprendizado.html                |
      | tablet  | 1024    | 768    | laboratorio-qa.html             |
      | desktop | 1440    | 900    | index.html                      |

  @PF-111
  Cenário: No celular, os controles do menu têm área de toque de pelo menos 44 pixels
    Dado que a tela é celular com 390 por 844 pixels
    Quando a pessoa abre a página "index.html" do site
    E abre o menu pelo botão
    Então o botão do menu e os links do menu têm pelo menos 44 pixels de altura

  @PF-112
  Cenário: Girar o aparelho para a horizontal mantém menu e layout funcionando
    Dado que a tela é celular com 390 por 844 pixels
    Quando a pessoa abre a página "projetos.html" do site
    E gira o aparelho para a horizontal
    Então o site não tem rolagem horizontal
    Quando abre o menu pelo botão
    E escolhe "Contato" no menu
    Então o título da página é "Contato"

  @PF-113
  Esquema do Cenário: A página declara viewport-fit=cover para usar as áreas seguras do iPhone: <arquivo>
    Quando a pessoa abre a página "<arquivo>" do site
    Então o viewport da página declara viewport-fit=cover

    Exemplos:
      | arquivo           |
      | index.html        |
      | contato.html      |
      | aprendizado.html  |
      | design-system.html|

  # Favicon do robô: ICO e PNG de fallback, SVG com animação discreta (só sem "reduzir movimento"), Apple Touch Icon e manifest.
  @PF-114
  Esquema do Cenário: <arquivo> declara os ícones do robô
    Quando a pessoa abre a página "<arquivo>" do site
    Então a página declara os ícones ico, svg, apple-touch-icon e manifest

    Exemplos:
      | arquivo           |
      | index.html        |
      | swagger.html      |
      | design-system.html|

  @PF-115
  Cenário: Os arquivos de ícone existem, carregam como imagem e o manifest é válido
    Quando a pessoa abre a página "index.html" do site
    Então os ícones carregam como imagem nos tamanhos esperados
    E o favicon SVG só anima quando o movimento não está reduzido
    E o manifest lista ícones existentes
