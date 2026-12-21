// Acessibilidade automatizada com axe-core (WCAG 2.0/2.1/2.2 A e AA) em desktop e celular.
// O axe cobre só parte das regras de acessibilidade; não substitui teste manual com leitor de tela.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const TELAS = [
  { nome: "desktop 1366x768", viewport: { width: 1366, height: 768 } },
  { nome: "celular 390x844", viewport: { width: 390, height: 844 } },
];

for (const tela of TELAS) {
  test.describe(tela.nome, () => {
    test.use({ viewport: tela.viewport });

    test("axe-core não encontra violações A/AA", async ({ page }) => {
      await page.goto("/index.html");
      await page.waitForLoadState("load");
      await page.evaluate(() => document.fonts.ready);
      // as seções aparecem com fade ao entrar na tela; medir contraste no meio da animação dá falso positivo.
      // Leva cada bloco visível à tela e espera a opacidade chegar a 1 (blocos em abas fechadas ficam de fora).
      await page.evaluate(async () => {
        document.documentElement.style.scrollBehavior = 'auto'; // o site rola com animação; sem isso a próxima rolagem interrompe a anterior
        for (const e of document.querySelectorAll('.revela')) {
          if (e.getClientRects().length === 0) continue;
          e.scrollIntoView({ block: 'center' });
          await new Promise((r) => setTimeout(r, 80));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForFunction(() => [...document.querySelectorAll('.revela')].filter((e) => e.getClientRects().length > 0).every((e) => getComputedStyle(e).opacity === '1'), null, { timeout: 10_000 });
      await page.waitForTimeout(1000);
      const resultado = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      const resumo = resultado.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} elemento(s), ex.: ${v.nodes[0].target.join(" ")}`);
      expect(resumo).toEqual([]);
    });
  });
}

test("axe-core com o desafio aberto, após errar e após acertar (celular)", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/index.html");
  await page.waitForLoadState("load");
  await page.evaluate(() => document.fonts.ready);
  const analisar = async () => (await new AxeBuilder({ page }).include("#desafio").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze())
    .violations.map((v) => `${v.id} (${v.impact}): ${v.nodes[0].target.join(" ")}`);
  await page.locator("#desafio-comecar").click();
  expect(await analisar()).toEqual([]);
  await page.locator('.pedido[data-defeito="nao"]').first().click();
  expect(await analisar()).toEqual([]);
  await page.locator('.pedido[data-defeito="sim"]').click();
  await page.waitForTimeout(1200);
  expect(await analisar()).toEqual([]);
});

test("hierarquia: um único h1 e nenhum salto de nível de título", async ({ page }) => {
  await page.goto("/index.html");
  const niveis = await page.evaluate(() => [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((h) => Number(h.tagName[1])));
  expect(niveis.filter((n) => n === 1)).toHaveLength(1);
  const saltos = niveis.filter((n, i) => i > 0 && n - niveis[i - 1] > 1);
  expect(saltos).toEqual([]);
});

test("toda imagem tem atributo alt (vazio só para decorativas)", async ({ page }) => {
  await page.goto("/index.html");
  const semAlt = await page.evaluate(() => [...document.querySelectorAll("img")].filter((i) => !i.hasAttribute("alt")).map((i) => i.getAttribute("src")));
  expect(semAlt).toEqual([]);
});
