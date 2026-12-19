# language: pt
# Módulo: portfólio · Tipo: interface (dados do CI simulados)
Funcionalidade: Missões e progresso
  Como visitante
  Quero concluir as missões e ver meu progresso
  Para saber o que já explorei

  Regras:
    - O progresso fica só no navegador de quem visita (localStorage).
    - Uma missão conta como concluída quando o visitante cumpre o objetivo dela.

  @PF-010
  Cenário: Concluir uma missão registra o progresso
    Quando a pessoa abre o portfólio
    E conclui a missão 1
    Então o contador de missões mostra "1/4"
    E o aviso informa que a missão 1 foi concluída

  @PF-011
  Cenário: Concluir as quatro missões
    Quando a pessoa abre o portfólio
    E conclui a missão 1
    E conclui a missão 2
    E conclui a missão 3
    E conclui a missão 4
    Então o contador de missões mostra "4/4"
    E as conquistas mostram "4/4"

  @PF-012
  Cenário: O progresso permanece depois de recarregar a página
    Quando a pessoa abre o portfólio
    E conclui a missão 2
    E recarrega a página
    Então o contador de missões mostra "1/4"

  @PF-015
  Cenário: Os casos da missão 1 continuam marcados depois de recarregar
    Quando a pessoa abre o portfólio
    E conclui a missão 1
    E recarrega a página
    Então os 2 casos da missão 1 aparecem como concluídos

  @PF-013
  Cenário: Reiniciar apaga o progresso
    Quando a pessoa abre o portfólio
    E conclui a missão 1
    E reinicia as missões confirmando a pergunta
    Então o contador de missões mostra "0/4"

  @PF-014
  Cenário: Apontar a evidência errada mostra o laudo sem concluir a missão
    Quando a pessoa abre o portfólio
    E marca a evidência 1 do caso 1 como defeito
    Então o laudo do caso 1 diz "O defeito estava em outra evidência"
    E o contador de missões mostra "0/4"
