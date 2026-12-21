// Matriz de aparelhos emulados (viewport, pixel ratio e toque). Rodar: npx playwright test matriz
import { test, expect, devices } from "@playwright/test";

const emular = (nome) => {
  const { defaultBrowserType: _motor, ...perfil } = devices[nome];
  return perfil;
};
const celularDeitado = (largura, altura) => ({ viewport: { width: largura, height: altura }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
const computador = (largura, altura) => ({ viewport: { width: largura, height: altura }, deviceScaleFactor: 1, isMobile: false, hasTouch: false });

const APARELHOS = [
  { nome: "iPhone SE", perfil: emular("iPhone SE"), webkit: true },
  { nome: "iPhone 14", perfil: emular("iPhone 14"), webkit: true },
  { nome: "iPhone 14 Pro Max", perfil: emular("iPhone 14 Pro Max"), webkit: true },
  { nome: "Pixel 7", perfil: emular("Pixel 7"), webkit: false },
  { nome: "Galaxy S9+", perfil: emular("Galaxy S9+"), webkit: false },
  { nome: "iPad Mini", perfil: emular("iPad Mini"), webkit: true },
  { nome: "iPad Pro 11", perfil: emular("iPad Pro 11"), webkit: true },
  { nome: "celular deitado 844x390", perfil: celularDeitado(844, 390), webkit: true, paisagem: true },
  { nome: "celular deitado 667x375", perfil: celularDeitado(667, 375), webkit: true, paisagem: true },
  { nome: "notebook 1366x768", perfil: computador(1366, 768), webkit: true },
  { nome: "desktop 1920x1080", perfil: computador(1920, 1080), webkit: true },
];

const SECOES = ["#sobre", "#competencias", "#experiencia", "#projetos", "#contato"];

async function abrirPagina(page) {
  await page.goto("/index.html");
  await page.waitForLoadState("load");
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = "auto";
    await document.fonts.ready;
  });
}

async function esperarImagens(page) {
  await page.evaluate(async () => {
    for (const img of document.querySelectorAll("img")) {
      if (img.closest("[hidden]")) continue;
      img.scrollIntoView({ block: "center" });
      if (!img.complete) await new Promise((ok) => { img.onload = ok; img.onerror = ok; });
    }
    window.scrollTo(0, 0);
  });
}

async function esperarRolagemParar(page) {
  await page.evaluate(() => new Promise((ok) => {
    let ultimo = -1, iguais = 0;
    const quadro = () => {
      iguais = window.scrollY === ultimo ? iguais + 1 : 0;
      ultimo = window.scrollY;
      iguais >= 3 ? ok() : requestAnimationFrame(quadro);
    };
    requestAnimationFrame(quadro);
  }));
}

for (const aparelho of APARELHOS) {
  const { viewport, hasTouch } = aparelho.perfil;
  const largura = viewport.width;
  const menuEmPainel = largura < 900;

  test.describe(aparelho.nome, { tag: aparelho.webkit ? ["@webkit"] : [] }, () => {
    test.use(aparelho.perfil);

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
}
