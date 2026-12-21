import { test, expect } from "@playwright/test";
import { abrir, alturaTopo } from "../suporte/abrir.mjs";

test("navegação principal tem 6 itens, sem Missões, Evidências nem progresso", async ({ page }) => {
  await abrir(page);
  expect(await page.locator(".menu a").count()).toBe(6);
  expect(await page.locator("header.topo nav.progresso, header.topo .contador, header.topo .trilha").count()).toBe(0);
  expect(((await page.locator("header.topo").innerText()).toLowerCase())).not.toContain("miss");
  const ordem = await page.evaluate(() => ["#sobre", "#competencias", "#experiencia", "#formacao", "#projetos", "#contato"].map((s) => document.querySelector(s).getBoundingClientRect().top + scrollY));
  expect([...ordem].sort((a, b) => a - b)).toEqual(ordem);
  expect(await page.locator("#desafio ~ footer, footer").count()).toBeGreaterThan(0);
});

for (const w of [900, 1024, 1284, 1440]) {
  test(`topo em uma linha com menu de texto e sem LinkedIn em ${w}px`, async ({ page }) => {
    await abrir(page, w);
    await expect(page.locator(".menu")).toBeVisible();
    await expect(page.locator("#menu-botao")).toBeHidden();
    expect(await page.locator("header.topo a[href*=linkedin]").count()).toBe(0);
    expect(await alturaTopo(page)).toBeLessThanOrEqual(72);
  });
}

for (const w of [320, 375, 768, 899]) {
  test(`topo com botão de menu e painel com alvos de 44px em ${w}px`, async ({ page }) => {
    await abrir(page, w);
    const botao = page.locator("#menu-botao");
    await expect(botao).toBeVisible();
    await expect(page.locator(".menu")).toBeHidden();
    expect(await alturaTopo(page)).toBeLessThanOrEqual(72);
    const caixa = await botao.boundingBox();
    expect(caixa.width).toBeGreaterThanOrEqual(44);
    expect(caixa.height).toBeGreaterThanOrEqual(44);
    await botao.click();
    await expect(botao).toHaveAttribute("aria-expanded", "true");
    const alturas = await page.locator(".menu a").evaluateAll((as) => as.map((a) => Math.round(a.getBoundingClientRect().height)));
    expect(alturas).toHaveLength(6);
    alturas.forEach((h) => expect(h).toBeGreaterThanOrEqual(44));
    await page.keyboard.press("Escape");
    await expect(botao).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator(".menu")).toBeHidden();
  });
}

test("painel do menu fecha ao tocar fora e ao escolher uma seção", async ({ page }) => {
  await abrir(page, 375);
  await page.locator("#menu-botao").click();
  await page.mouse.click(3, 650);
  await expect(page.locator(".menu")).toBeHidden();
  await page.locator("#menu-botao").click();
  await page.locator('.menu a[href="#projetos"]').click();
  await expect(page.locator(".menu")).toBeHidden();
  await expect(page.locator("#menu-botao")).toHaveAttribute("aria-expanded", "false");
});

for (const [w, seletor] of [[375, ".menu a"], [1284, ".menu a"]]) {
  test(`cada atalho do menu leva a uma seção visível abaixo do header (${w}px)`, { tag: "@webkit" }, async ({ page }) => {
    await abrir(page, w);
    const hrefs = await page.locator(seletor).evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    expect(hrefs).toEqual(["#sobre", "#competencias", "#experiencia", "#formacao", "#projetos", "#contato"]);
    for (const h of hrefs) {
      await abrir(page, w);
      if (w < 900) await page.locator("#menu-botao").click();
      await page.locator(`${seletor}[href="${h}"]`).click();
      await page.waitForFunction((h) => {
        const parada = window.__ultimoY === window.scrollY;
        window.__ultimoY = window.scrollY;
        return parada && [...document.querySelector(h).querySelectorAll('.revela')].every((x) => getComputedStyle(x).opacity === '1');
      }, h, { polling: 200, timeout: 8000 });
      const r = await page.evaluate((h) => {
        const e = document.querySelector(h);
        const t = document.querySelector(".topo").getBoundingClientRect().bottom;
        const cab = (e.querySelector("h2,h3,p") || e).getBoundingClientRect();
        const ocultos = [...e.querySelectorAll(".revela")].filter((x) => getComputedStyle(x).opacity !== "1").length;
        return { cab: cab.top, t, op: getComputedStyle(e).opacity, ocultos };
      }, h);
      expect(r.cab, `${h}: início da seção coberto pelo header`).toBeGreaterThanOrEqual(r.t - 1);
      expect(r.op, `${h}: seção invisível`).toBe("1");
      expect(r.ocultos, `${h}: filhos ainda invisíveis`).toBe(0);
    }
  });
}
