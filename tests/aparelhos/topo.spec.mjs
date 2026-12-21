import { test, expect } from "@playwright/test";
import { porAparelho, SECOES, abrirPagina, esperarRolagemParar } from "./perfis.mjs";

porAparelho(({ largura, hasTouch, menuEmPainel }) => {
  test("topo fica em uma linha com no máximo 72px", async ({ page }) => {
    await abrirPagina(page);
    const topo = await page.evaluate(() => {
      const caixa = document.querySelector(".topo").getBoundingClientRect();
      const linhas = [...document.querySelectorAll(".marca span, .menu a")]
        .filter((e) => getComputedStyle(e).visibility === "visible" && e.getBoundingClientRect().width > 0)
        .map((e) => {
          const estilo = getComputedStyle(e);
          const alturaDaLinha = parseFloat(estilo.lineHeight) || parseFloat(estilo.fontSize) * 1.3;
          const interno = parseFloat(estilo.paddingTop) + parseFloat(estilo.paddingBottom);
          return (e.getBoundingClientRect().height - interno) / alturaDaLinha;
        });
      return { altura: caixa.height, topo: caixa.top, linhasMaximas: Math.max(...linhas) };
    });
    expect(topo.altura).toBeLessThanOrEqual(72);
    expect(topo.topo).toBe(0);
    expect(topo.linhasMaximas).toBeLessThan(1.5);
  });

  test(menuEmPainel ? "menu em botão abre um painel abaixo do topo" : "menu de texto aparece direto no topo", async ({ page }) => {
    await abrirPagina(page);
    const botao = page.locator("#menu-botao");
    const links = page.locator(".menu a");
    expect(await links.evaluateAll((as) => as.map((a) => a.getAttribute("href")))).toEqual(SECOES);
    if (menuEmPainel) {
      await expect(botao).toBeVisible();
      await expect(page.locator("#menu-secoes")).toBeHidden();
      await botao.click();
      await expect(botao).toHaveAttribute("aria-expanded", "true");
      await expect(links).toHaveCount(5);
      await expect(page.locator("#menu-secoes")).toHaveCSS("transform", "none");
      for (const link of await links.all()) await expect(link).toBeVisible();
      const posicao = await page.evaluate(() => ({
        topoBase: document.querySelector(".topo").getBoundingClientRect().bottom,
        painelTopo: document.querySelector("#menu-secoes").getBoundingClientRect().top,
        painelLargura: document.querySelector("#menu-secoes").getBoundingClientRect().width,
        tela: window.innerWidth,
      }));
      expect(posicao.painelTopo).toBeGreaterThanOrEqual(posicao.topoBase - 1);
      expect(posicao.painelLargura).toBeLessThanOrEqual(posicao.tela);
    } else {
      await expect(botao).toBeHidden();
      for (const link of await links.all()) await expect(link).toBeVisible();
    }
  });

  test("cada atalho leva à seção sem ficar sob o topo", async ({ page }) => {
    await abrirPagina(page);
    for (const href of SECOES) {
      if (menuEmPainel) await page.locator("#menu-botao").click();
      await page.locator(`.menu a[href="${href}"]`).click();
      await esperarRolagemParar(page);
      const medida = await page.evaluate((destino) => {
        const titulo = document.querySelector(`${destino} h2`).getBoundingClientRect();
        return { tituloTopo: titulo.top, tituloBase: titulo.bottom, topoBase: document.querySelector(".topo").getBoundingClientRect().bottom, tela: window.innerHeight };
      }, href);
      expect(medida.tituloTopo, `${href}: título coberto pelo topo`).toBeGreaterThanOrEqual(medida.topoBase - 1);
      expect(medida.tituloBase, `${href}: título fora da tela`).toBeLessThanOrEqual(medida.tela);
    }
  });

  if (hasTouch) {
    test("alvos de toque têm pelo menos 44px", async ({ page }) => {
      await abrirPagina(page);
      if (menuEmPainel) await page.locator("#menu-botao").click();
      const pequenos = await page.evaluate(() =>
        [...document.querySelectorAll(".marca, .menu-botao, .menu a, .botao, .botao-fantasma, .contato-lista a, .rodape a, .rolar, button, summary")]
          .filter((e) => !e.closest("[hidden]") && getComputedStyle(e).visibility === "visible" && e.getBoundingClientRect().width > 0)
          .map((e) => ({ alvo: `${e.tagName.toLowerCase()}.${e.className} "${e.textContent.trim().slice(0, 30)}"`, largura: Math.round(e.getBoundingClientRect().width), altura: Math.round(e.getBoundingClientRect().height) }))
          .filter((e) => e.altura < 44 || e.largura < 44));
      expect(pequenos).toEqual([]);
    });
  }

});
