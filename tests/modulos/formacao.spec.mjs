import { test, expect } from "@playwright/test";
import { abrir } from "../suporte/abrir.mjs";

test("formação acadêmica lista os dois cursos na Etep, entre Experiência e Projetos", async ({ page }) => {
  await abrir(page);
  const secao = page.locator("#formacao");
  await expect(secao.locator("h2")).toHaveText("Formação acadêmica");
  await expect(secao.locator(".marco h3")).toHaveText([
    "Análise e Desenvolvimento de Sistemas · Etep Centro Universitário",
    "Inteligência Artificial · Etep Centro Universitário"
  ]);
  await expect(secao.locator(".marco-periodo")).toHaveText(["out 2026 — nov 2028", "out 2026 — nov 2028"]);
  const ordem = await page.evaluate(() => ["#experiencia", "#formacao", "#projetos"].map((s) => document.querySelector(s).getBoundingClientRect().top + scrollY));
  expect(ordem[0]).toBeLessThan(ordem[1]);
  expect(ordem[1]).toBeLessThan(ordem[2]);
});
