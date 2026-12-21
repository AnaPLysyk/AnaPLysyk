import { test, expect } from "@playwright/test";
import { abrir } from "../suporte/abrir.mjs";

const PROIBIDOS = ["a confirmar", "a anexar", "consegui consultar", "material consultado", "exige login", "Período a confirmar", "certificaç", "iPhone", "Android", "testado em"];

test("ids únicos e sem id duplicado 'projetos'", async ({ page }) => {
  await abrir(page);
  const dups = await page.evaluate(() => {
    const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
    return ids.filter((x, i) => ids.indexOf(x) !== i);
  });
  expect(dups).toEqual([]);
  expect(await page.locator("#projetos").count()).toBe(1);
});

test("dados estruturados: ProfilePage com Person, LinkedIn e GitHub", async ({ page }) => {
  await abrir(page);
  const dados = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  expect(dados["@type"]).toBe("ProfilePage");
  expect(dados.mainEntity["@type"]).toBe("Person");
  expect(dados.mainEntity.sameAs).toEqual(["https://www.linkedin.com/in/ana-lysyk/", "https://github.com/AnaPLysyk"]);
});

test("toda âncora interna (#x) aponta para um id existente", async ({ page }) => {
  await abrir(page);
  const quebradas = await page.evaluate(() =>
    [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute("href")).filter((h) => h.length > 1 && !document.getElementById(h.slice(1))));
  expect(quebradas).toEqual([]);
});

test("assets locais com a mesma versão ?v=", async ({ page }) => {
  await abrir(page);
  const versoes = await page.evaluate(() =>
    [...document.querySelectorAll("link[rel=stylesheet],script[src]")].map((e) => (e.getAttribute("href") || e.getAttribute("src")).split("?v=")[1]));
  expect(versoes.length).toBeGreaterThanOrEqual(4);
  expect(new Set(versoes).size).toBe(1);
  expect(versoes[0]).toBeTruthy();
});

test("região principal focalizável e atalho para o conteúdo", async ({ page }) => {
  await abrir(page);
  await expect(page.locator("main#conteudo")).toHaveAttribute("tabindex", "-1");
  await expect(page.locator('a.pular[href="#conteudo"]')).toHaveCount(1);
  expect(await page.locator("#missoes, #desafio, #trilha, #contador, .aviso-missao").count()).toBe(0);
});

test("texto visível sem termos proibidos nem seção #apresentacoes", async ({ page }) => {
  await abrir(page);
  const texto = (await page.evaluate(() => document.body.innerText)).toLowerCase();
  for (const t of PROIBIDOS) expect(texto, `termo proibido: ${t}`).not.toContain(t.toLowerCase());
  expect(await page.locator("#apresentacoes").count()).toBe(0);
  expect(texto).not.toContain("a detalhar");
});

test("links externos têm rel noopener (inclusive os criados por JavaScript)", async ({ page }) => {
  await abrir(page);
  await page.waitForTimeout(500);
  const sem = await page.evaluate(() =>
    [...document.querySelectorAll("a[href]")].filter((a) => /^https?:/.test(a.getAttribute("href")) && !/noopener/.test(a.rel)).map((a) => a.getAttribute("href")));
  expect(sem).toEqual([]);
});
