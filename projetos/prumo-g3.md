# Prumo G3

Plataforma multiusuário para criar, editar e publicar sites de negócios. No ar em <https://prumog3.onrender.com>. Repositório de código privado.

## O que resolve

Cada conta tem os próprios sites, sessão e endereço público. A pessoa escolhe um tipo de site, monta a página no editor visual, vê a prévia em computador e celular e publica. Há componentes para o negócio (agendamento, cardápio com pedido, missões, assistente do site), galeria pública e assinatura com Pix.

## Arquitetura

```mermaid
flowchart LR
  F["React + TypeScript + Vite"] --> R["routes (Fastify)<br/>HTTP, auth, Swagger"]
  R --> S["services<br/>regras de negócio"]
  S --> Rep["repositories<br/>persistência"]
  Rep --> DB[("PostgreSQL (Neon)<br/>em memória nos testes")]
```

- Mesma divisão no front e no back: `plataforma/` (o produto), `sites-gerados/` (o que ele produz) e `compartilhado/`.
- Route não concentra regra; repository não decide regra; SQL só nos repositories.
- Autenticação com JWT, sessões, MFA administrativa, recuperação de senha e login por código ou Google.
- Migrations versionadas; contrato OpenAPI gerado do código e conferido no build.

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
