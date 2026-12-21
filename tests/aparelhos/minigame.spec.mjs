import { test, expect } from "@playwright/test";
import { porAparelho, abrirPagina, esperarRolagemParar } from "./perfis.mjs";

porAparelho(({ largura, hasTouch }) => {
  test("faixa do minigame aparece por inteiro", async ({ page }) => {
    await abrirPagina(page);
    await page.evaluate(() => document.getElementById("jogo-area").scrollIntoView({ block: "center" }));
    await esperarRolagemParar(page);
    const faixa = await page.evaluate(() => {
      const r = document.getElementById("jogo-area").getBoundingClientRect();
      const tela = document.getElementById("jogo-tela").getBoundingClientRect();
      return { esquerda: r.left, direita: r.right, topo: r.top, base: r.bottom, larguraDaTela: tela.width, alturaDaTela: tela.height, topoBase: document.querySelector(".topo").getBoundingClientRect().bottom, janela: { largura: window.innerWidth, altura: window.innerHeight } };
    });
    expect(faixa.esquerda).toBeGreaterThanOrEqual(0);
    expect(faixa.direita).toBeLessThanOrEqual(faixa.janela.largura);
    expect(faixa.topo).toBeGreaterThanOrEqual(faixa.topoBase - 1);
    expect(faixa.base).toBeLessThanOrEqual(faixa.janela.altura);
    expect(faixa.larguraDaTela).toBeGreaterThan(0);
    expect(faixa.alturaDaTela).toBeGreaterThan(0);
  });

  if (hasTouch) {
    test("minigame inicia com toque", async ({ page }) => {
      await abrirPagina(page);
      await page.evaluate(() => document.getElementById("jogo-area").scrollIntoView({ block: "center" }));
      await esperarRolagemParar(page);
      await page.locator("#jogo-area").tap();
      await expect(page.locator("#jogo-area")).toHaveAttribute("data-estado", "jogando");
    });
  } else {
    test("minigame inicia com clique", async ({ page }) => {
      await abrirPagina(page);
      await page.evaluate(() => document.getElementById("jogo-area").scrollIntoView({ block: "center" }));
      await esperarRolagemParar(page);
      await page.locator("#jogo-area").click();
      await expect(page.locator("#jogo-area")).toHaveAttribute("data-estado", "jogando");
    });

    test("minigame inicia com a barra de espaço", async ({ page }) => {
      await abrirPagina(page);
      await page.locator("#jogo-area").focus();
      await page.keyboard.press("Space");
      await expect(page.locator("#jogo-area")).toHaveAttribute("data-estado", "jogando");
    });
  }

});
