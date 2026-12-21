import { test, expect } from "@playwright/test";
import { abrir } from "../suporte/abrir.mjs";

test("orbe fica atrás da página, mantém o dinamismo (órbitas inclinam e ele passeia), sem girar como hélice, e o robô não gira nem oscila", { tag: "@webkit" }, async ({ page }) => {
  await abrir(page);
  const estilo = await page.locator(".palco-orbe").evaluate((e) => { const s = getComputedStyle(e); return { posicao: s.position, camada: s.zIndex, cliques: s.pointerEvents }; });
  expect(estilo).toEqual({ posicao: "fixed", camada: "-1", cliques: "none" });
  const giros = () => page.evaluate(() => ["anel-azul", "anel-branco", "anel-vermelho"].map((id) => document.getElementById(id).getAttribute("transform")));
  const antes = await giros();
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; window.scrollTo(0, 1500); });
  await page.waitForFunction((a) => document.getElementById("anel-azul").getAttribute("transform") !== a, antes[0]);
  const depois = await giros();
  antes.forEach((valor, i) => expect(depois[i], `anel ${i + 1} deve inclinar`).not.toBe(valor));
  const bases = [-6, -59, 47];
  for (const y of [1500, 4000, 9000, 20000]) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(120);
    const angulos = await page.evaluate(() => ["anel-azul", "anel-branco", "anel-vermelho"].map((id) => Number(document.getElementById(id).getAttribute("transform").match(/rotate\((-?[\d.]+)/)[1])));
    angulos.forEach((angulo, i) => expect(Math.abs(angulo - bases[i]), `anel ${i + 1} não pode girar como hélice (rolagem ${y})`).toBeLessThanOrEqual(12));
  }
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

for (const largura of [1337, 1200]) {
  test(`no fim da página o orbe não cobre o título de Contato (${largura}px)`, async ({ page }) => {
    await abrir(page, largura);
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; window.scrollTo(0, document.body.scrollHeight); });
    await page.waitForTimeout(2500);
    const caixas = await page.evaluate(() => {
      const titulo = document.createRange();
      titulo.selectNodeContents(document.getElementById("t-contato"));
      const orbe = document.querySelector(".orbe").getBoundingClientRect();
      return { titulo: [...titulo.getClientRects()].map((r) => ({ esq: r.left, dir: r.right, topo: r.top, base: r.bottom })), orbe: { esq: orbe.left, dir: orbe.right, topo: orbe.top, base: orbe.bottom } };
    });
    // o miolo do desenho (as órbitas ocupam cerca de 80% da largura e 55% da altura do SVG) não pode atravessar o texto do título
    const miolo = { esq: caixas.orbe.esq + (caixas.orbe.dir - caixas.orbe.esq) * .1, dir: caixas.orbe.dir - (caixas.orbe.dir - caixas.orbe.esq) * .1, topo: caixas.orbe.topo + (caixas.orbe.base - caixas.orbe.topo) * .2, base: caixas.orbe.base - (caixas.orbe.base - caixas.orbe.topo) * .2 };
    for (const linha of caixas.titulo) {
      const cruza = linha.esq < miolo.dir && linha.dir > miolo.esq && linha.topo < miolo.base && linha.base > miolo.topo;
      expect(cruza, `linha do título ${JSON.stringify(linha)} x orbe ${JSON.stringify(miolo)}`).toBe(false);
    }
  });
}
