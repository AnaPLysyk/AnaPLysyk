import { test, expect } from "@playwright/test";
import { porAparelho, abrirPagina } from "./perfis.mjs";

porAparelho(({ aparelho }) => {
  test(aparelho.paisagem ? "abertura: nome, LinkedIn e GitHub a no máximo uma rolagem de tela" : "abertura: nome, LinkedIn e GitHub visíveis sem rolar", async ({ page }) => {
    await abrirPagina(page);
    const abertura = await page.evaluate(() => {
      const medir = (seletor) => {
        const r = document.querySelector(seletor).getBoundingClientRect();
        return { topo: r.top, base: r.bottom };
      };
      return {
        nome: medir("#titulo-nome"),
        linkedin: medir('.heroi .acoes a[href*="linkedin.com/in/ana-lysyk"]'),
        github: medir('.heroi .acoes a[href="https://github.com/AnaPLysyk"]'),
        topoBase: document.querySelector(".topo").getBoundingClientRect().bottom,
        tela: window.innerHeight,
      };
    });
    const limite = aparelho.paisagem ? abertura.tela * 2 : abertura.tela;
    for (const item of ["nome", "linkedin", "github"]) {
      expect(abertura[item].topo, `${item} sob o topo`).toBeGreaterThanOrEqual(abertura.topoBase - 1);
      expect(abertura[item].base, `${item} além do limite de rolagem`).toBeLessThanOrEqual(limite);
    }
  });

});
