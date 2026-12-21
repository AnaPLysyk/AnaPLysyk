import { test, expect } from "@playwright/test";
import { abrir } from "../suporte/abrir.mjs";

test("projetos: só Prumo QA e Prumo G3, em desenvolvimento, com objetivo, arquitetura, contribuição, testes, tecnologias e documentação", async ({ page }) => {
  await abrir(page);
  const projetos = page.locator("#projetos .projeto");
  await expect(projetos).toHaveCount(2);
  await expect(projetos.locator("h3")).toHaveText(["Prumo QA", "Prumo G3"]);
  await expect(projetos.locator(".projeto-status")).toHaveText([/Em desenvolvimento/, /Em desenvolvimento/]);
  const ultimoCampo = ["Documentação", "Código e acesso"];
  for (let i = 0; i < 2; i++) {
    await expect(projetos.nth(i).locator("dt")).toHaveText(["Contexto", "Solução", "Arquitetura", "Minha atuação", "Estratégia de testes", "Tecnologias", ultimoCampo[i]]);
  }
  // por enquanto sem demonstração nem apresentação técnica nos projetos
  await expect(page.locator("#projetos")).not.toContainText("Apresentação técnica");
  await expect(page.locator("#projetos a[href*='demo.html']")).toHaveCount(0);
  await expect(projetos.nth(0).locator("a[href='https://prumo-qa-docs.onrender.com/']")).toHaveCount(1);
  await expect(projetos.nth(0).locator("a[href='https://prumo-qa-docs.onrender.com/versoes.html']")).toHaveCount(1);
});
