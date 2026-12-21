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
