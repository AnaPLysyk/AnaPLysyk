import { test, expect } from "@playwright/test";
import { abrir } from "../suporte/abrir.mjs";

test("reconhecimentos ficam dentro da experiência na Testing Company, sem menu próprio", async ({ page }) => {
  await abrir(page);
  const bloco = page.locator("#experiencia .no-periodo");
  await expect(bloco).toContainText("1º lugar no TC Awards 2025");
  await expect(bloco).toContainText("protótipo demonstrativo");
  await expect(bloco).not.toContainText("adquirid");
  await expect(bloco.locator('a[href="https://www.youtube.com/watch?v=h5PbhC7EE7s"]')).toHaveCount(1);
  expect(await page.locator("#reconhecimento, #arena-tc, #api, #g3").count()).toBe(0);
  expect((await page.locator("header.topo").innerText()).toLowerCase()).not.toMatch(/reconhecimento|evid[êe]ncias/);
});
