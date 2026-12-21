import { test, expect } from "@playwright/test";
import { abrir } from "../suporte/abrir.mjs";

test("projetos: só Prumo QA e Prumo G3, em desenvolvimento, com objetivo, arquitetura, contribuição, testes, tecnologias e documentação", async ({ page }) => {
  await abrir(page);
  const projetos = page.locator("#projetos .projeto");
  await expect(projetos).toHaveCount(2);
  await expect(projetos.locator("h3")).toHaveText(["Prumo QA", "Prumo G3"]);
  await expect(projetos.locator(".projeto-status")).toHaveText([/Em desenvolvimento/, /Em desenvolvimento/]);
  for (let i = 0; i < 2; i++) {
    await expect(projetos.nth(i).locator("dt")).toHaveText(["Contexto", "Solução", "Arquitetura", "Minha atuação", "Estratégia de testes", "Tecnologias", "Documentação e demonstração"]);
  }
});
