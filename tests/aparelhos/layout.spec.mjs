import { test, expect } from "@playwright/test";
import { porAparelho, abrirPagina, esperarImagens } from "./perfis.mjs";

porAparelho(({ aparelho, largura }) => {
  test("não tem rolagem horizontal", async ({ page }) => {
    await abrirPagina(page);
    await esperarImagens(page);
    const medidas = await page.evaluate(() => ({ pagina: document.documentElement.scrollWidth, corpo: document.body.scrollWidth, tela: window.innerWidth }));
    expect(medidas.pagina).toBeLessThanOrEqual(medidas.tela);
    expect(medidas.corpo).toBeLessThanOrEqual(medidas.tela);
  });

  test("nenhum texto, imagem ou botão ultrapassa a largura da tela", async ({ page }) => {
    await abrirPagina(page);
    await esperarImagens(page);
    const fora = await page.evaluate(() => {
      const decorativo = "#ceu, .nebulosa, .palco-orbe, .sr, .pular, [hidden], [aria-hidden='true']";
      return [...document.querySelectorAll("h1, h2, h3, p, li, a, b, button, img, figcaption, dt, dd")]
        .filter((e) => !e.closest(decorativo) && getComputedStyle(e).visibility === "visible")
        .filter((e) => e.getBoundingClientRect().width > 0)
        .filter((e) => {
          const r = e.getBoundingClientRect();
          const textoVaza = getComputedStyle(e).display !== "inline" && e.scrollWidth > e.clientWidth + 1;
          return r.left < -1 || r.right > window.innerWidth + 1 || textoVaza;
        })
        .map((e) => `${e.tagName.toLowerCase()}.${e.className} "${e.textContent.trim().slice(0, 40)}"`);
    });
    expect(fora).toEqual([]);
  });

  test("Sobre, Competências, Experiência, Projetos e Contato usam as colunas corretas", async ({ page }) => {
    await abrirPagina(page);
    const colunas = await page.evaluate(() => {
      const contar = (seletor) => getComputedStyle(document.querySelector(seletor)).gridTemplateColumns.split(" ").length;
      return { sobre: contar("#sobre"), competencias: contar(".competencias"), experiencia: contar("#experiencia .marco"), projetos: contar(".projetos-lista"), contato: contar(".contato-lista") };
    });
    const esperadas = {
      sobre: largura <= 720 && !aparelho.paisagem ? 1 : 2,
      competencias: largura <= 720 ? 1 : largura <= 1100 ? 2 : 3,
      experiencia: largura <= 720 ? 1 : 2,
      projetos: largura <= 1100 ? 1 : 2,
    };
    expect({ sobre: colunas.sobre, competencias: colunas.competencias, experiencia: colunas.experiencia, projetos: colunas.projetos }).toEqual(esperadas);
    if (largura > 1100) expect(colunas.contato).toBe(3);
    if (largura <= 480) expect(colunas.contato).toBe(1);
  });

  test("retrato fica dentro da tela e sem deformar", async ({ page }) => {
    await abrirPagina(page);
    await esperarImagens(page);
    const retrato = await page.evaluate(() => {
      const imagem = document.getElementById("retrato-img");
      const caixa = imagem.getBoundingClientRect();
      const figura = document.getElementById("retrato").getBoundingClientRect();
      return {
        carregou: imagem.complete && imagem.naturalWidth > 0,
        proporcao: caixa.width / caixa.height,
        encaixe: getComputedStyle(imagem).objectFit,
        dentroDaFigura: caixa.left >= figura.left - 1 && caixa.right <= figura.right + 1,
        dentroDaTela: caixa.left >= 0 && caixa.right <= window.innerWidth,
      };
    });
    expect(retrato.carregou).toBe(true);
    expect(retrato.proporcao).toBeCloseTo(4 / 5, 1);
    expect(retrato.encaixe).toBe("cover");
    expect(retrato.dentroDaFigura).toBe(true);
    expect(retrato.dentroDaTela).toBe(true);
  });

});
