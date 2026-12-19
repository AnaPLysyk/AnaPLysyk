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
      await page.waitForTimeout(500);
      const resultado = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      const resumo = resultado.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} elemento(s), ex.: ${v.nodes[0].target.join(" ")}`);
      expect(resumo).toEqual([]);
    });
  });
}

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
