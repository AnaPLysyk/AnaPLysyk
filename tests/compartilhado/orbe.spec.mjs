import { test, expect } from "@playwright/test";
import { abrir } from "../suporte/abrir.mjs";

test("orbe fica atrás da página, mantém o dinamismo (órbitas giram e ele passeia) e o robô não gira nem oscila", { tag: "@webkit" }, async ({ page }) => {
  await abrir(page);
  const estilo = await page.locator(".palco-orbe").evaluate((e) => { const s = getComputedStyle(e); return { posicao: s.position, camada: s.zIndex, cliques: s.pointerEvents }; });
  expect(estilo).toEqual({ posicao: "fixed", camada: "-1", cliques: "none" });
  const giros = () => page.evaluate(() => ["anel-azul", "anel-branco", "anel-vermelho"].map((id) => document.getElementById(id).getAttribute("transform")));
  const antes = await giros();
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; window.scrollTo(0, 1500); });
  await page.waitForFunction((a) => document.getElementById("anel-azul").getAttribute("transform") !== a, antes[0]);
  const depois = await giros();
  antes.forEach((valor, i) => expect(depois[i], `anel ${i + 1} deve girar`).not.toBe(valor));
  expect(await page.locator("#anel-azul .particula").count()).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.getElementById("mascote-orbe").getAttribute("transform"))).toBeNull();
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
