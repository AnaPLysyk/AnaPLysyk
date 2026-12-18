# Prumo QA

Aplicativo desktop para gestão local de testes, do ticket até a evidência. Repositório de código privado; instaladores públicos em [Prumo-QA-Releases](https://github.com/AnaPLysyk/Prumo-QA-Releases) e site em <https://prumo-qa-docs.onrender.com/>.

## Problema

Quem faz QA costuma espalhar o trabalho entre Jira, planilhas, Qase, repositórios e terminais. O Prumo QA junta projetos, casos, planos, runs, evidências e agendamentos em um só lugar, com os dados no computador da pessoa.

## Arquitetura

```mermaid
flowchart LR
  UI["frontend por tela<br/>interface"] -->|window.prumo.*| P["preload (ponte)"]
  P --> IPC["canais IPC<br/>valida remetente e argumentos (Zod)"]
  IPC --> C["controlador da tela"]
  C --> S["serviço<br/>regras · banco local · integrações"]
  S -->|"resultado ok ou erro"| UI
  S --> EXT["Jira · Qase · GitHub"]
  MCP["servidor MCP / CLI"] --> S
```

- Uma pasta por tela, no front e no back (`frontend/<tela>/`, `backend/<tela>/`), para localizar a origem de uma regressão sem atravessar o sistema.
- Contrato de cada canal IPC catalogado e visível no próprio app.
- CLI e servidor MCP fora da janela; a ponte MCP remota é somente leitura.

## Automação e testes

- Testes unitários no repositório do produto; smoke, regressão e E2E ficam em um repositório separado de avaliação, executado em tags de release e homologação.
- CI no GitHub Actions: tipos, build e sintaxe das entradas.
- Um laboratório independente (fictício, com defeitos conhecidos) mede se o Prumo acerta, onde falha e o que o melhora, com resultados reais gravados por versão.

## Gestão de testes e evidências

Repositório de casos e suítes, planos, runs com filtro por situação, abertura direta de cada caso e registro de evidência por execução, no estilo de ferramentas como o Qase.

## Tecnologias

Electron, TypeScript, JavaScript, Zod, MCP, GitHub Actions, electron-builder.
