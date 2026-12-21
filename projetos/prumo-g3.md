# Prumo G3

Plataforma multiusuário para criar, editar e publicar sites de negócios. Código em [Prumo-G3](https://github.com/AnaPLysyk/Prumo-G3) e tela de login em <https://prumog3.onrender.com>.

## O que resolve

Cada conta tem os próprios sites, sessão e endereço público. A pessoa escolhe um tipo de site, monta a página no editor visual, vê a prévia em computador e celular e publica. Há componentes para o negócio (agendamento, cardápio com pedido, missões, assistente do site), galeria pública e assinatura com Pix.

## Arquitetura

Frontend em React que conversa por HTTP com uma API em Node.js e Fastify. A API tem quatro camadas, cada uma com uma responsabilidade.

```mermaid
flowchart LR
  F["React + TypeScript + Vite"] -->|HTTP| R["routes<br/>requisição, autenticação (JWT), Swagger"]
  R --> S["services<br/>regras de negócio"]
  S --> Rep["repositories<br/>persistência"]
  Rep --> DB[("PostgreSQL (Neon)<br/>em memória nos testes")]
```

- **Routes:** recebem a requisição, conferem a autenticação e respondem com o status certo. Não têm regra de negócio.
- **Services:** aplicam as regras do negócio.
- **Repositories:** são os únicos que gravam e leem dados, e o SQL fica só neles. Em produção usam PostgreSQL; nos testes, memória.
- **Mesma divisão no front e no back:** `plataforma/` (o produto: entrar, editar, assinar, administrar), `sites-gerados/` (o que ele publica: renderizador, agendamento, cardápio, assistente) e `compartilhado/`.
- **Banco e contrato:** migrations versionadas, e o contrato OpenAPI é gerado do código e conferido no build.
- **Autenticação:** JWT, sessões, MFA administrativa, recuperação de senha e login por código ou Google.

## Testes

- Tipos separados: unitário, integração, API, E2E, segurança e carga.
- 112 arquivos de feature em Gherkin (português) e 828 cenários identificados por `@CT-`. Desses arquivos, 11 já rodam como Gherkin no Playwright; os demais documentam testes que continuam escritos em código.
- Playwright com `playwright-bdd`; Page Objects apenas para UI; banco isolado por execução.
- Testes adversariais de autenticação e de sanitização; carga de leitura pública e de reserva concorrente.
- Inventário de testes e de operações da API geradores de documentação, conferidos por `--check`.

## CI/CD

Pipeline no GitHub Actions (execução manual) com contratos, inventários, segurança, unitários e E2E; a mesma sequência roda localmente antes de cada envio. Homologação e produção no Render, com `dev` e `main` como únicas branches permanentes.

## Tecnologias

React, TypeScript, Vite, Node.js, Fastify, OpenAPI/Swagger, JWT, PostgreSQL, Playwright, Gherkin, GitHub Actions, Cloudflare R2, Render.
