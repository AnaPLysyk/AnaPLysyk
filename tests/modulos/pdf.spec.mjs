import { test, expect } from "@playwright/test";
import { abrir } from "../suporte/abrir.mjs";

test("botão baixa o portfólio em PDF, que existe e tem páginas", async ({ page }) => {
  await abrir(page);
  const botao = page.locator(".heroi .acoes a", { hasText: "Baixar em PDF" });
  await expect(botao).toHaveAttribute("href", "ana-paula-lysyk-portfolio.pdf");
  await expect(botao).toHaveAttribute("download", "");
  const resposta = await page.request.get("/ana-paula-lysyk-portfolio.pdf");
  expect(resposta.status()).toBe(200);
  expect(resposta.headers()["content-type"]).toContain("application/pdf");
  const corpo = await resposta.body();
  expect(corpo.subarray(0, 5).toString()).toBe("%PDF-");
  expect(corpo.length).toBeGreaterThan(100000);
  expect(corpo.toString("latin1").match(/\/Type\s*\/Page[^s]/g).length).toBeGreaterThanOrEqual(2);
});

test("na impressão não há jogo, céu animado, menu nem o botão de PDF, e todo o conteúdo aparece", async ({ page }) => {
  await abrir(page);
  await page.emulateMedia({ media: "print" });
  for (const seletor of [".faixa-jogo", "#ceu", ".menu", ".menu-botao", ".baixar-pdf", ".rolar"]) {
    await expect(page.locator(seletor).first(), seletor).toBeHidden();
  }
  const escondidos = await page.evaluate(() => [...document.querySelectorAll(".revela")].filter((e) => getComputedStyle(e).opacity !== "1").length);
  expect(escondidos).toBe(0);
  await expect(page.locator("#formacao")).toBeVisible();
  await expect(page.locator("#contato")).toBeVisible();
  const topo = await page.locator(".topo").evaluate((e) => getComputedStyle(e).position);
  expect(topo).toBe("static");
});
