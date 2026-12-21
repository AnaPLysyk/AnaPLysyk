import { test, expect } from "@playwright/test";
import { abrir } from "../suporte/abrir.mjs";

test("orbe fica atrás da página e, ao rolar, só desliza e esmaece, sem girar, oscilar nem mudar de forma", { tag: "@webkit" }, async ({ page }) => {
  await abrir(page);
  const estilo = await page.locator(".palco-orbe").evaluate((e) => { const s = getComputedStyle(e); return { posicao: s.position, camada: s.zIndex, cliques: s.pointerEvents }; });
  expect(estilo).toEqual({ posicao: "fixed", camada: "-1", cliques: "none" });
  const forma = () => page.evaluate(() => ({
    aneis: ["anel-azul", "anel-branco", "anel-vermelho"].map((id) => document.getElementById(id).getAttribute("transform")),
    mascote: document.getElementById("mascote-orbe").getAttribute("transform"),
    escala: getComputedStyle(document.querySelector(".palco-orbe")).transform.split(",").slice(0, 4).join(",")
  }));
  const antes = await forma();
  const posicaoAntes = await page.locator(".palco-orbe").evaluate((e) => e.style.getPropertyValue("--orbe-x"));
  for (const y of [600, 1500, 2600]) {
    await page.evaluate((y) => { document.documentElement.style.scrollBehavior = "auto"; window.scrollTo(0, y); }, y);
    await page.waitForTimeout(150);
    expect(await forma()).toEqual(antes);
  }
  expect(await page.locator(".palco-orbe").evaluate((e) => e.style.getPropertyValue("--orbe-x"))).not.toBe(posicaoAntes);
  expect(Number(await page.locator(".palco-orbe").evaluate((e) => getComputedStyle(e).opacity))).toBeLessThan(.3);
  expect(await page.locator("#anel-azul .particula").count()).toBeGreaterThan(0);
});

test("com reduzir movimento o orbe não gira nem se desloca", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await abrir(page);
  const antes = await page.evaluate(() => [document.getElementById("anel-azul").getAttribute("transform"), document.querySelector(".palco-orbe").style.getPropertyValue("--orbe-x")]);
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; window.scrollTo(0, 1500); });
  await page.waitForTimeout(500);
  const depois = await page.evaluate(() => [document.getElementById("anel-azul").getAttribute("transform"), document.querySelector(".palco-orbe").style.getPropertyValue("--orbe-x")]);
  expect(depois).toEqual(antes);
});
