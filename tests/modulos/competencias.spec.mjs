import { test, expect } from "@playwright/test";
import { abrir } from "../suporte/abrir.mjs";

test("competências: seis itens, cada um com ícone, título e descrição", async ({ page }) => {
  await abrir(page);
  const itens = page.locator("#competencias .competencias li");
  await expect(itens).toHaveCount(6);
  for (let i = 0; i < 6; i++) {
    await expect(itens.nth(i).locator("svg")).toHaveCount(1);
    await expect(itens.nth(i).locator("b")).not.toHaveText("");
    await expect(itens.nth(i).locator("span")).not.toHaveText("");
  }
});

test("competências: seis categorias técnicas e a IA como apoio, de forma discreta e com validação humana", async ({ page }) => {
  await abrir(page);
  await expect(page.locator("#competencias .competencias li b")).toHaveText(["Automação de testes", "Testes de API", "Banco de dados", "Testes funcionais e exploratórios", "Gestão de qualidade", "CI/CD"]);
  const ia = page.locator("#competencias .competencia-ia");
  await expect(ia).toContainText("Inteligência artificial aplicada ao desenvolvimento");
  await expect(ia.locator("h3, li")).toHaveCount(0);
  expect(await ia.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
  await expect(ia).toContainText("revisão de código, execução de testes e validação dos resultados");
  await expect(ia).not.toContainText("programo com IA");
});
