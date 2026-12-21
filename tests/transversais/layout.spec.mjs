import { test, expect } from "@playwright/test";
import { abrir } from "../suporte/abrir.mjs";

test("Sobre e Experiência usam uma coluna em 390px", async ({ page }) => {
  await abrir(page, 390);
  const colunas = await page.evaluate(() => {
    const n = (sel) => getComputedStyle(document.querySelector(sel)).gridTemplateColumns.split(" ").length;
    return { sobre: n("#sobre"), marco: n("#experiencia .marco") };
  });
  expect(colunas).toEqual({ sobre: 1, marco: 1 });
  const texto = await page.locator("#sobre .sobre-corpo").boundingBox();
  expect(texto.width).toBeGreaterThan(280);
});
