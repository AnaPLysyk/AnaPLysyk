import { test, expect } from "@playwright/test";
import { abrir, alturaTopo } from "../suporte/abrir.mjs";

test("abertura: LinkedIn e GitHub visíveis na primeira tela, sem jogo nem missão", async ({ page }) => {
  for (const [w, h] of [[360, 800], [390, 844], [768, 1024], [1366, 768]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/index.html");
    await page.waitForLoadState("load");
    const linkedin = page.locator(".heroi .acoes a", { hasText: "Ver perfil no LinkedIn" });
    await expect(linkedin).toHaveAttribute("href", "https://www.linkedin.com/in/ana-lysyk/");
    await expect(linkedin).toBeInViewport();
    await expect(page.locator(".heroi .acoes a", { hasText: "Ver projetos no GitHub" })).toHaveAttribute("href", "https://github.com/AnaPLysyk");
    expect(await page.locator('.heroi a[href^="#desafio"]').count(), "a abertura não leva a jogo").toBe(0);
  }
});

for (const w of [320, 375, 768, 1024, 1101, 1150, 1199, 1284, 1440]) {
  test(`hero não fica sob o header fixo em ${w}px`, async ({ page }) => {
    await abrir(page, w);
    const topo = await alturaTopo(page);
    const eyebrow = await page.locator(".heroi .rotulo").first().evaluate((e) => e.getBoundingClientRect().top);
    expect(eyebrow).toBeGreaterThanOrEqual(topo);
  });
}

test("abertura mostra a foto da Ana sem moldura, ao lado do nome, sem cobrir a órbita", { tag: "@webkit" }, async ({ page }) => {
  await abrir(page, 1366);
  const foto = page.locator("#foto-ana");
  await expect(foto).toHaveAttribute("src", "img/ana-perfil.webp");
  await expect(foto).toHaveAttribute("alt", /Ana Paula Lysyk/);
  await page.waitForFunction(() => document.getElementById("foto-ana").complete);
  const desktop = await page.evaluate(() => {
    const f = document.getElementById("foto-ana").getBoundingClientRect(), n = document.getElementById("titulo-nome").getBoundingClientRect();
    return { carregou: document.getElementById("foto-ana").naturalWidth > 0, aoLadoDoNome: f.right <= n.left + 1 && Math.abs((f.top + f.bottom) / 2 - (n.top + n.bottom) / 2) < 30, pequena: f.width <= 100, noPrimeiroPlano: f.top >= 0 && f.bottom <= innerHeight };
  });
  expect(desktop).toEqual({ carregou: true, aoLadoDoNome: true, pequena: true, noPrimeiroPlano: true });
  await abrir(page, 390);
  const celular = await page.evaluate(() => {
    const f = document.getElementById("foto-ana").getBoundingClientRect(), n = document.getElementById("titulo-nome").getBoundingClientRect();
    return { aoLadoDoNome: f.right <= n.left + 1, dentroDaTela: f.left >= 0 && f.right <= innerWidth };
  });
  expect(celular).toEqual({ aoLadoDoNome: true, dentroDaTela: true });
});
