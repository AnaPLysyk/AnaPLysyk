# language: pt
# Módulo: portfólio · Tipo: interface. @integracao-real lê o arquivo publicado de verdade; os demais usam dados simulados.
Funcionalidade: API pública, testes e resultado do CI
  Como profissional de tecnologia
  Quero ver como a API é testada e qual foi o resultado real da última execução
  Para confiar no que o portfólio afirma

  Regras:
    - O painel mostra só o que o CI publicou: resultado, commit, data e cenários.
    - Se o resultado não puder ser lido, a página diz isso. Nunca mostra um resultado inventado ou antigo como atual.
    - A simulação no navegador é identificada como simulação e não chama a API.

  @PF-030 @mock-ci
  Cenário: Mostrar a última execução aprovada
    Dado que o resumo do CI informa uma execução que passou
    Quando a pessoa abre o portfólio
    Então o painel da última execução mostra o resultado "✓ Passou"
    E o painel mostra "18 passaram · 0 falharam"
    E o painel mostra o commit completo como link do repositório da API
    E o painel mostra a data da execução no horário de Brasília
    E o painel lista 9 cenários aprovados

  @PF-031 @mock-ci
  Cenário: Mostrar uma execução que falhou
    Dado que o resumo do CI informa uma execução com 1 teste reprovado
    Quando a pessoa abre o portfólio
    Então o painel da última execução mostra o resultado "✗ Falhou"
    E o painel mostra "17 passaram · 1 falharam"
    E o painel lista 1 cenário reprovado

  @PF-032 @mock-ci
  Cenário: Informar que o resultado está indisponível
    Dado que o resumo do CI está indisponível
    Quando a pessoa abre o portfólio
    Então o painel informa que não foi possível carregar a última execução
    E o painel não mostra nenhum resultado
    E a etapa "Requisição HTTP" avisa que a execução não carregou

  @PF-033 @mock-ci
  Cenário: Recusar um resumo com link de execução fora do repositório da API
    Dado que o resumo do CI aponta a execução para "https://exemplo.invalido/execucao"
    Quando a pessoa abre o portfólio
    Então o painel informa que não foi possível carregar a última execução
    E o painel não mostra nenhum resultado

  @PF-037 @mock-ci
  Cenário: Avisar que o resultado do CI é antigo
    Dado que o resumo do CI informa uma execução de 45 dias atrás
    Quando a pessoa abre o portfólio
    Então o painel avisa que o resultado é antigo e não atual

  @PF-038 @mock-ci
  Cenário: Não avisar quando o resultado é recente
    Dado que o resumo do CI informa uma execução que passou
    Quando a pessoa abre o portfólio
    Então o painel da última execução mostra o resultado "✓ Passou"
    E o painel não mostra aviso de resultado antigo

  @PF-034 @mock-ci
  Cenário: Do requisito à evidência com a execução do CI
    Dado que o resumo do CI informa uma execução que passou
    Quando a pessoa abre o portfólio
    E abre a etapa "Requisição HTTP"
    Então o trecho da etapa mostra "POST /api/v1/agendamentos"
    Quando a pessoa abre a etapa "Resposta"
    Então o trecho da etapa mostra "HTTP 409"
    E o trecho da etapa mostra "HORARIO_INDISPONIVEL"
    Quando a pessoa abre a etapa "Evidência"
    Então o trecho da etapa mostra "→  409"

  @PF-035 @mock-ci
  Esquema do Cenário: Trechos de código do repositório público
    Quando a pessoa abre o portfólio
    E abre a etapa "<etapa>"
    Então o trecho da etapa mostra "<trecho>"

    Exemplos:
      | etapa     | trecho                                          |
      | Requisito | Um profissional não pode ter dois agendamentos  |
      | Feature   | Cenário: Impedir conflito de horário            |
      | Steps     | agendamentos.criar                              |
      | Asserção  | expect(corpo.codigo).toBe(codigo)               |

  @PF-036 @mock-ci
  Cenário: A simulação no navegador não é a API real
    Quando a pessoa abre o portfólio
    E executa a simulação "CT-003"
    Então a simulação termina com "5 de 5 verificações passaram"
    E a saída da simulação afirma que não é o resultado do Playwright
    E nenhuma chamada foi feita à API de agendamentos

  @PF-040 @integracao-real
  Cenário: Ler o resumo real publicado pelo CI da API
    Quando a pessoa abre o portfólio
    Então o painel mostra um resultado real do CI, aprovado ou reprovado
    E o painel mostra o commit completo como link do repositório da API
    E o painel mostra a data da execução no horário de Brasília
