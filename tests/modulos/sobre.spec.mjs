import { test, expect } from "@playwright/test";
import { abrir } from "../suporte/abrir.mjs";

test("Sobre mostra só o texto, em uma coluna de leitura", { tag: "@webkit" }, async ({ page }) => {
  await abrir(page, 1366);
  await expect(page.locator("#sobre img")).toHaveCount(0);
  const largura = await page.locator("#sobre .sobre-corpo").evaluate((e) => e.getBoundingClientRect().width);
  expect(largura).toBeLessThanOrEqual(42 * 16 + 1);
});
