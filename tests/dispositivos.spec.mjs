// Verifica o portfólio em perfis de tela de desktop, Android, iPhone e tablet.
// É emulação de viewport, pixel ratio e toque no Chromium; nenhum aparelho físico é usado.
import { test, expect } from "@playwright/test";

const PERFIS = [
  { nome: "desktop-1366x768", viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1, toque: false },
  { nome: "android-360x800", viewport: { width: 360, height: 800 }, deviceScaleFactor: 3, toque: true },
  { nome: "android-412x915", viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, toque: true },
  { nome: "iphone-390x844", viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, toque: true },
  { nome: "iphone-430x932", viewport: { width: 430, height: 932 }, deviceScaleFactor: 3, toque: true },
  { nome: "tablet-768x1024", viewport: { width: 768, height: 1024 }, deviceScaleFactor: 2, toque: true },
];

const SECOES = ["#sobre", "#competencias", "#experiencia", "#projetos", "#contato"];

// Rola a página inteira para disparar as imagens preguiçosas e as animações de entrada.
async function rolarAteOFim(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const passo = Math.max(300, window.innerHeight * 0.8);
    for (let y = 0; y < document.documentElement.scrollHeight; y += passo) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(300);
}

for (const perfil of PERFIS) {
  test.describe(perfil.nome, { tag: "@webkit" }, () => {
    test.use({ viewport: perfil.viewport, deviceScaleFactor: perfil.deviceScaleFactor, isMobile: perfil.toque, hasTouch: perfil.toque });

    test("carrega sem erro de console, sem 404 local e sem rolagem horizontal", async ({ page }, info) => {
      const problemas = [];
      page.on("console", (m) => ["error", "warning"].includes(m.type()) && problemas.push(`console ${m.type()}: ${m.text()}`));
      page.on("pageerror", (e) => problemas.push(`erro de página: ${e.message}`));
      page.on("response", (r) => r.url().startsWith("http://127.0.0.1") && r.status() >= 400 && problemas.push(`${r.status()} ${r.url()}`));

      await page.goto("/index.html");
      await page.waitForLoadState("load");
      await rolarAteOFim(page);

      expect(problemas).toEqual([]);
      const { rolagem, largura } = await page.evaluate(() => ({ rolagem: document.documentElement.scrollWidth, largura: window.innerWidth }));
      expect(rolagem, "a página não pode rolar na horizontal").toBeLessThanOrEqual(largura);

      await page.screenshot({ path: info.outputPath(`${perfil.nome}-pagina-inteira.png`), fullPage: true, scale: "css" });
    });

    test("imagens locais carregam e não ficam deformadas", async ({ page }) => {
      await page.goto("/index.html");
      await rolarAteOFim(page);
      // as imagens usam loading=lazy: leva cada imagem à tela e espera carregar
      await page.evaluate(async () => {
        for (const i of document.querySelectorAll('img')) {
          if (!i.currentSrc.startsWith(location.origin) || i.closest('[hidden]')) continue;
          i.scrollIntoView({ block: 'center' });
          for (let t = 0; t < 30 && !i.complete; t++) await new Promise((r) => setTimeout(r, 100));
        }
      });
      const defeituosas = await page.evaluate(() =>
        [...document.querySelectorAll("img")]
          .filter((i) => i.currentSrc.startsWith(location.origin) && i.getBoundingClientRect().width > 0)
          .map((i) => {
            const caixa = i.getBoundingClientRect();
            const estilo = getComputedStyle(i);
            const proporcaoNatural = i.naturalWidth / i.naturalHeight;
            const proporcaoNaTela = caixa.width / caixa.height;
            const deformada = estilo.objectFit === "fill" && Math.abs(proporcaoNatural - proporcaoNaTela) / proporcaoNatural > 0.03;
            return { src: i.getAttribute("src"), carregou: i.complete && i.naturalWidth > 0, deformada };
          })
          .filter((i) => !i.carregou || i.deformada));
      expect(defeituosas).toEqual([]);
    });

    test("nenhum texto é cortado dentro de caixas com overflow oculto", async ({ page }) => {
      await page.goto("/index.html");
      await rolarAteOFim(page);
      const cortados = await page.evaluate(() =>
        [...document.querySelectorAll("h1,h2,h3,p,li,a,button,summary,figcaption,span,b")]
          .filter((e) => e.getBoundingClientRect().width > 0 && !e.closest("[hidden],.sr"))
          .filter((e) => {
            const s = getComputedStyle(e);
            const escondeX = ["hidden", "clip"].includes(s.overflowX);
            return escondeX && e.scrollWidth > e.clientWidth + 1 && s.textOverflow !== "";
          })
          .map((e) => `${e.tagName.toLowerCase()}.${e.className}: ${e.textContent.trim().slice(0, 50)}`));
      expect(cortados).toEqual([]);
    });

    test("cada atalho do menu leva a uma seção que não fica sob o header fixo", async ({ page }) => {
      const seletorMenu = perfil.viewport.width >= 1100 ? ".secoes-topo a" : ".secoes-faixa a";
      await page.goto("/index.html");
      await page.waitForLoadState("load");
      const hrefs = await page.locator(seletorMenu).evaluateAll((as) => as.map((a) => a.getAttribute("href")));
      expect(hrefs).toEqual(SECOES);
      for (const href of SECOES) {
        await page.goto("/index.html");
        await page.waitForLoadState("load");
        await page.locator(`${seletorMenu}[href="${href}"]`).evaluate((a) => a.scrollIntoView({ inline: "center", block: "nearest" }));
        await page.locator(`${seletorMenu}[href="${href}"]`).click();
        // espera a rolagem suave parar (tempo fixo falhava em runner lento)
        await page.waitForFunction(() => {
          const parada = window.__ultimoY === window.scrollY;
          window.__ultimoY = window.scrollY;
          return parada;
        }, null, { polling: 200, timeout: 8000 });
        const medida = await page.evaluate((h) => {
          const secao = document.querySelector(h);
          const cabecalho = (secao.querySelector("h2,h3,p") || secao).getBoundingClientRect().top;
          return { cabecalho, topo: document.querySelector(".topo").getBoundingClientRect().bottom };
        }, href);
        expect(medida.cabecalho, `${href}: início da seção coberto pelo header`).toBeGreaterThanOrEqual(medida.topo - 1);
      }
    });

    if (perfil.toque) {
      test("controles principais têm área de toque de pelo menos 44px", async ({ page }) => {
        await page.goto("/index.html");
        await rolarAteOFim(page);
        const pequenos = await page.evaluate(() =>
          [...document.querySelectorAll(".secoes-faixa a, .botao, button, summary")]
            .filter((e) => e.getBoundingClientRect().width > 0 && !e.closest("[hidden]"))
            .map((e) => ({ alvo: `${e.tagName.toLowerCase()}.${e.className} "${e.textContent.trim().slice(0, 30)}"`, altura: Math.round(e.getBoundingClientRect().height) }))
            .filter((e) => e.altura < 44));
        expect(pequenos).toEqual([]);
      });
    }

    test("teclado: Tab percorre os primeiros controles com foco visível", async ({ page, browserName }) => {
      await page.goto("/index.html");
      await page.waitForLoadState("load");
      await page.waitForTimeout(400);
      // o foco rola a página; com rolagem suave a distância longa estoura a espera. Aqui interessa o foco, não a animação.
      await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; });
      const semFoco = [];
      let paradas = 0;
      for (let i = 0; i < 12; i++) {
        await page.keyboard.press("Tab");
        // WebKit com as preferências do Safari só pára em botões (não em links): se a ordem acabar antes de 12 paradas, o foco volta ao body
        if (await page.evaluate(() => document.activeElement === document.body)) break;
        paradas++;
        // o foco rola a página com rolagem suave: espera o elemento chegar à tela; se não chegar, a asserção abaixo reporta
        await page.waitForFunction(() => { const r = document.activeElement.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; }, null, { timeout: 4000 }).catch(() => {});
        const foco = await page.evaluate(() => {
          const e = document.activeElement;
          const s = getComputedStyle(e);
          const r = e.getBoundingClientRect();
          return {
            alvo: `${e.tagName.toLowerCase()} "${(e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 30)}"`,
            visivel: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 || s.boxShadow !== "none",
            naTela: r.bottom > 0 && r.top < window.innerHeight,
          };
        });
        if (!foco.visivel || !foco.naTela) semFoco.push(foco);
      }
      expect(semFoco).toEqual([]);
      // WebKit (preferências do Safari) pula links: restam só a faixa do minigame e seus botões
      const minimo = browserName === "webkit" ? 1 : 6;
      expect(paradas, "o teclado precisa alcançar os controles").toBeGreaterThanOrEqual(minimo);
    });
  });
}
