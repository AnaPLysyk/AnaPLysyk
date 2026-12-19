// Conteúdo da missão 2: os dois projetos apresentados, com telas, aspectos e links públicos.
export const projetos = {
  qa: {
    moldura: "Prumo QA",
    resumo: "Aplicativo desktop que reúne casos, planos, execuções e evidências de teste, com integração a Jira, Qase e GitHub.",
    imagens: [
      { id: "qa-inicio", titulo: "Início" },
      { id: "qa-testes", titulo: "Testes" },
      { id: "qa-runs", titulo: "Execuções" },
      { id: "qa-agentes", titulo: "Agentes" }
    ],
    facetas: {
      desafio: "<p>Quem faz QA espalha o trabalho entre Jira, planilhas, Qase e terminais. Aqui fica tudo em um lugar, com os dados no computador da pessoa.</p>",
      construcao: "<p>Uma pasta por tela, no front e no back, para achar a origem de uma regressão sem atravessar o sistema.</p>",
      testes: "<p>Testes unitários no produto; smoke, regressão e E2E em um repositório separado. Um laboratório fictício, com defeitos conhecidos, mede onde o Prumo acerta e onde falha.</p>",
      tecnologias: ["Electron", "TypeScript", "Zod", "MCP", "GitHub Actions"]
    },
    links: [["Apresentação e documentação pública", "https://prumo-qa-docs.onrender.com/"], ["Releases públicas", "https://github.com/AnaPLysyk/Prumo-QA-Releases"]]
  },
  g3: {
    moldura: "Prumo G3",
    resumo: "Cria e publica sites com editor, modelos e componentes como agendamento e cardápio.",
    imagens: [
      { id: "g3-inicio", titulo: "Início" },
      { id: "g3-como-funciona", titulo: "Como funciona" },
      { id: "g3-explorador", titulo: "Explore sites" }
    ],
    facetas: {
      desafio: "<p>Qualquer pessoa montar e publicar o próprio site, com conta, dados e endereço só dela.</p>",
      construcao: "<p>React e TypeScript no front, Fastify na API e PostgreSQL. Código dividido em plataforma, sites gerados e compartilhado.</p>",
      testes: "<div class=\"numeros\"><div><b>828</b><span>cenários<br>@CT-</span></div><div><b>112</b><span>arquivos de<br>feature</span></div><div><b>11</b><span>já executam<br>em Gherkin</span></div></div><p class=\"nota-num\">Contagem do repositório, não de uma rodada. As demais features documentam specs que seguem em código.</p>",
      tecnologias: ["React", "TypeScript", "Fastify", "PostgreSQL", "Playwright", "Gherkin / BDD", "OpenAPI"]
    },
    links: [["Abrir o Prumo G3", "https://prumog3.onrender.com"]]
  }
};
