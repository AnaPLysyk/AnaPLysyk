// Testes do portfólio estático (docs/index.html). Rodar: npx playwright test
// Emulação de viewport apenas (nenhum aparelho físico).
import { test, expect } from "@playwright/test";

const LARGURAS = [320, 375, 768, 1024, 1284, 1440];
const PROIBIDOS = ["a confirmar", "a anexar", "consegui consultar", "material consultado", "exige login", "Período a confirmar", "certificaç", "iPhone", "Android", "testado em"];

async function abrir(page, largura = 1284, hash = "") {
  await page.setViewportSize({ width: largura, height: 800 });
  await page.goto("/index.html" + hash);
  await page.waitForLoadState("load");
  await page.waitForTimeout(400);
}
const alturaTopo = (page) => page.evaluate(() => document.querySelector(".topo").getBoundingClientRect().bottom);

test.describe("estrutura e conteúdo", () => {
  test("ids únicos e sem id duplicado 'projetos'", async ({ page }) => {
    await abrir(page);
    const dups = await page.evaluate(() => {
      const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
      return ids.filter((x, i) => ids.indexOf(x) !== i);
    });
    expect(dups).toEqual([]);
    expect(await page.locator("#projetos").count()).toBe(1);
  });

  test("Sobre mim mostra o retrato da Ana ao lado do texto, sem deformar", { tag: "@webkit" }, async ({ page }) => {
    await abrir(page, 1366);
    const foto = page.locator("#retrato-img");
    await foto.scrollIntoViewIfNeeded();
    await expect(foto).toHaveAttribute("src", "img/ana-perfil.webp");
    await expect(foto).toHaveAttribute("alt", /Ana Paula Lysyk/);
    await page.waitForFunction(() => document.querySelector("#retrato-img").complete);
    const medida = await page.evaluate(() => {
      const i = document.querySelector("#retrato-img"), c = i.getBoundingClientRect(), t = document.querySelector(".sobre-corpo").getBoundingClientRect();
      return { carregou: i.naturalWidth > 0, objectFit: getComputedStyle(i).objectFit, fotoAEsquerda: c.right <= t.left };
    });
    expect(medida).toEqual({ carregou: true, objectFit: "cover", fotoAEsquerda: true });
  });

  test("orbe fica atrás da página e as órbitas giram quando a página rola", { tag: "@webkit" }, async ({ page }) => {
    await abrir(page);
    const estilo = await page.locator(".palco-orbe").evaluate((e) => { const s = getComputedStyle(e); return { posicao: s.position, camada: s.zIndex, cliques: s.pointerEvents }; });
    expect(estilo).toEqual({ posicao: "fixed", camada: "-1", cliques: "none" });
    const giros = () => page.evaluate(() => ["anel-azul", "anel-branco", "anel-vermelho"].map((id) => document.getElementById(id).getAttribute("transform")));
    const antes = await giros();
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; window.scrollTo(0, 1500); });
    await page.waitForFunction((a) => document.getElementById("anel-azul").getAttribute("transform") !== a, antes[0]);
    const depois = await giros();
    antes.forEach((valor, i) => expect(depois[i], `anel ${i + 1} deve girar`).not.toBe(valor));
    expect(await page.locator("#anel-azul .particula").count()).toBeGreaterThan(0); // as partículas giram junto com o anel
  });

  test("com reduzir movimento o orbe não gira nem se desloca", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await abrir(page);
    const antes = await page.evaluate(() => [document.getElementById("anel-azul").getAttribute("transform"), document.querySelector(".palco-orbe").style.getPropertyValue("--orbe-x")]);
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; window.scrollTo(0, 1500); });
    await page.waitForTimeout(500);
    const depois = await page.evaluate(() => [document.getElementById("anel-azul").getAttribute("transform"), document.querySelector(".palco-orbe").style.getPropertyValue("--orbe-x")]);
    expect(depois).toEqual(antes);
  });

  test("reconhecimentos ficam dentro da experiência na Testing Company, sem menu próprio", async ({ page }) => {
    await abrir(page);
    const bloco = page.locator("#experiencia .no-periodo");
    await expect(bloco).toContainText("1º lugar no TC Awards 2025");
    await expect(bloco).toContainText("protótipo demonstrativo");
    await expect(bloco).not.toContainText("adquirid");
    await expect(bloco.locator('a[href="https://www.youtube.com/watch?v=h5PbhC7EE7s"]')).toHaveCount(1);
    expect(await page.locator("#reconhecimento, #arena-tc, #api, #g3").count()).toBe(0);
    expect((await page.locator("header.topo").innerText()).toLowerCase()).not.toMatch(/reconhecimento|evid[êe]ncias/);
  });

  test("competências: seis itens, cada um com ícone, título e descrição", async ({ page }) => {
    await abrir(page);
    const itens = page.locator("#competencias .competencias li");
    await expect(itens).toHaveCount(6);
    for (let i = 0; i < 6; i++) {
      await expect(itens.nth(i).locator("svg")).toHaveCount(1);
      await expect(itens.nth(i).locator("b")).not.toHaveText("");
      await expect(itens.nth(i).locator("span")).not.toHaveText("");
    }
  });

  test("projetos: só Prumo QA e Prumo G3, em desenvolvimento, com objetivo e tecnologias", async ({ page }) => {
    await abrir(page);
    const projetos = page.locator("#projetos .projeto");
    await expect(projetos).toHaveCount(2);
    await expect(projetos.locator("h3")).toHaveText(["Prumo QA", "Prumo G3"]);
    await expect(projetos.locator(".projeto-status")).toHaveText([/Em desenvolvimento/, /Em desenvolvimento/]);
    for (let i = 0; i < 2; i++) {
      await expect(projetos.nth(i).locator("dt")).toHaveText(["Objetivo", "Usei"]);
    }
  });

  test("contato: LinkedIn, GitHub e e-mail como links com ícone", async ({ page }) => {
    await abrir(page);
    const links = page.locator("#contato .contato-lista a");
    await expect(links).toHaveCount(3);
    await expect(links.nth(0)).toHaveAttribute("href", "https://www.linkedin.com/in/ana-lysyk/");
    await expect(links.nth(1)).toHaveAttribute("href", "https://github.com/AnaPLysyk");
    await expect(links.nth(2)).toHaveAttribute("href", "mailto:lysykana@gmail.com");
    for (let i = 0; i < 3; i++) await expect(links.nth(i).locator("svg")).toHaveCount(1);
    expect(await page.locator("#contato h2").evaluate((e) => parseFloat(getComputedStyle(e).fontSize))).toBeLessThanOrEqual(46);
  });

  test("abertura: LinkedIn e GitHub visíveis na primeira tela, sem jogo nem missão", async ({ page }) => {
    for (const [w, h] of [[360, 800], [390, 844], [768, 1024], [1366, 768]]) {
      await page.setViewportSize({ width: w, height: h });
      await page.goto("/index.html");
      await page.waitForLoadState("load");
      const linkedin = page.locator(".heroi .acoes a", { hasText: "Ver perfil no LinkedIn" });
      await expect(linkedin).toHaveAttribute("href", "https://www.linkedin.com/in/ana-lysyk/");
      await expect(linkedin).toBeInViewport();
      await expect(page.locator(".heroi .acoes a", { hasText: "Ver projetos no GitHub" })).toHaveAttribute("href", "https://github.com/AnaPLysyk");
      expect(await page.locator('.heroi a[href^="#desafio"]').count(), "a abertura não leva a jogo").toBe(0);
    }
  });

  test("navegação principal tem 5 itens, sem Missões, Evidências nem progresso", async ({ page }) => {
    await abrir(page);
    expect(await page.locator(".menu a").count()).toBe(5);
    expect(await page.locator("header.topo nav.progresso, header.topo .contador, header.topo .trilha").count()).toBe(0);
    expect(((await page.locator("header.topo").innerText()).toLowerCase())).not.toContain("miss");
    const ordem = await page.evaluate(() => ["#sobre", "#competencias", "#experiencia", "#projetos", "#contato"].map((s) => document.querySelector(s).getBoundingClientRect().top + scrollY));
    expect([...ordem].sort((a, b) => a - b)).toEqual(ordem);
    expect(await page.locator("#desafio ~ footer, footer").count()).toBeGreaterThan(0);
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
    // nenhum texto provisório visível: pendência vai para a lista de confirmação, não para a página
    expect(texto).not.toContain("a detalhar");
  });

  test("links externos têm rel noopener (inclusive os criados por JavaScript)", async ({ page }) => {
    await abrir(page);
    await page.waitForTimeout(500); // CI/evidências
    const sem = await page.evaluate(() =>
      [...document.querySelectorAll("a[href]")].filter((a) => /^https?:/.test(a.getAttribute("href")) && !/noopener/.test(a.rel)).map((a) => a.getAttribute("href")));
    expect(sem).toEqual([]);
  });
});

test.describe("carregamento", () => {
  for (const w of [375, 1284]) {
    test(`sem erro/aviso no console nem resposta ≥400 e sem sondar ana.webp (${w}px)`, async ({ page }) => {
      const problemas = [];
      page.on("console", (m) => { if (["error", "warning"].includes(m.type())) problemas.push(m.type() + ": " + m.text()); });
      page.on("pageerror", (e) => problemas.push("pageerror " + e.message));
      page.on("response", (r) => { if (r.status() >= 400) problemas.push(r.status() + " " + r.url()); });
      const pedidos = [];
      page.on("request", (r) => pedidos.push(r.url()));
      await abrir(page, w);
      await page.locator("#contato").scrollIntoViewIfNeeded();
      await page.waitForTimeout(1500);
      expect(problemas).toEqual([]);
      expect(pedidos.filter((u) => /ana\.webp/.test(u))).toEqual([]);
    });
  }
});

test.describe("layout responsivo", () => {
  for (const w of [320, 375, 768, 1284]) {
    test(`sem rolagem horizontal em ${w}px`, async ({ page }) => {
      await abrir(page, w);
      const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
      expect(sw).toBeLessThanOrEqual(cw);
    });
  }

  for (const w of [320, 375, 768, 1024, 1101, 1150, 1199, 1284, 1440]) {
    test(`hero não fica sob o header fixo em ${w}px`, async ({ page }) => {
      await abrir(page, w);
      const topo = await alturaTop(page);
      const eyebrow = await page.locator(".heroi .rotulo").first().evaluate((e) => e.getBoundingClientRect().top);
      expect(eyebrow).toBeGreaterThanOrEqual(topo);
    });
  }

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
      expect(alturas).toHaveLength(5);
      alturas.forEach((h) => expect(h).toBeGreaterThanOrEqual(44));
      await page.keyboard.press("Escape");
      await expect(botao).toHaveAttribute("aria-expanded", "false");
      await expect(page.locator(".menu")).toBeHidden();
    });
  }

  test("painel do menu fecha ao tocar fora e ao escolher uma seção", async ({ page }) => {
    await abrir(page, 375);
    await page.locator("#menu-botao").click();
    await page.mouse.click(3, 650); // margem da página: fora do painel e sem link
    await expect(page.locator(".menu")).toBeHidden();
    await page.locator("#menu-botao").click();
    await page.locator('.menu a[href="#projetos"]').click();
    await expect(page.locator(".menu")).toBeHidden();
    await expect(page.locator("#menu-botao")).toHaveAttribute("aria-expanded", "false");
  });

});

async function alturaTop(page) { return alturaTopo(page); }

test.describe("âncoras", () => {
  for (const [w, seletor] of [[375, ".menu a"], [1284, ".menu a"]]) {
    test(`cada atalho do menu leva a uma seção visível abaixo do header (${w}px)`, { tag: "@webkit" }, async ({ page }) => {
      await abrir(page, w);
      const hrefs = await page.locator(seletor).evaluateAll((as) => as.map((a) => a.getAttribute("href")));
      expect(hrefs).toEqual(["#sobre", "#competencias", "#experiencia", "#projetos", "#contato"]);
      for (const h of hrefs) {
        await abrir(page, w);
        if (w < 900) await page.locator("#menu-botao").click();
        await page.locator(`${seletor}[href="${h}"]`).click();
        // espera a rolagem suave parar e os blocos da seção terminarem o fade (tempo fixo falhava em runner lento)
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
});

// Contraste WCAG (≥4,5:1) dos pares texto/fundo do DOM.
test("contraste de texto ≥ 4,5:1", async ({ page }) => {
  await abrir(page);
  const falhas = await page.evaluate(() => {
    const lum = (c) => { const a = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
    const out = []; const vistos = new Set();
    document.querySelectorAll("body *").forEach((e) => {
      if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return;
      const cs = getComputedStyle(e);
      if (cs.display === "none" || cs.visibility === "hidden") return;
      let bg = [5, 7, 13], n = e;
      while (n) { const m = getComputedStyle(n).backgroundColor.match(/[\d.]+/g).map(Number); if (m.length < 4 || m[3] > 0.5) { bg = m; break; } n = n.parentElement; }
      const fg = cs.color.match(/[\d.]+/g).map(Number);
      const k = cs.color + bg + e.className; if (vistos.has(k)) return; vistos.add(k);
      const a = lum(fg), b = lum(bg); const r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      if (r < 4.5) out.push(`${e.tagName}.${e.className} "${e.textContent.trim().slice(0, 25)}" ${r.toFixed(2)}`);
    });
    return out;
  });
  expect(falhas).toEqual([]);
});

test.describe("celular: colunas empilhadas", () => {
  test("Sobre e Experiência usam uma coluna em 390px", async ({ page }) => {
    await abrir(page, 390);
    const colunas = await page.evaluate(() => {
      const n = (sel) => getComputedStyle(document.querySelector(sel)).gridTemplateColumns.split(" ").length;
      return { sobre: n("#sobre"), marco: n("#experiencia .marco") };
    });
    expect(colunas).toEqual({ sobre: 1, marco: 1 });
    const texto = await page.locator("#sobre .sobre-corpo").boundingBox();
    expect(texto.width).toBeGreaterThan(280);
  });
});

test.describe("rodada 2", () => {
  test("alvos de toque ≥44px em 375px (marca, rodapé, menu, botões)", async ({ page }) => {
    await abrir(page, 375);
    const pequenos = await page.evaluate(() => {
      const out = [];
      document.querySelectorAll(".marca, .rodape a, .menu-botao, summary, .botao, .video-play").forEach((e) => {
        const r = e.getBoundingClientRect(); if (!r.width) return;
        if (r.width < 43.5 || r.height < 43.5) out.push(`${e.tagName}.${e.className} "${e.textContent.trim().slice(0, 15)}" ${r.width.toFixed(0)}x${r.height.toFixed(0)}`);
      });
      return out;
    });
    expect(pequenos).toEqual([]);
  });

  for (const w of [320, 360, 375, 480]) {
    test(`LinkedIn acessível e sem rolagem horizontal em ${w}px`, async ({ page }) => {
      await abrir(page, w);
      // LinkedIn alcançável em outro ponto da página (resumo, contato e rodapé), mesmo se o botão do header sumir
      const visiveis = await page.locator('a[href*="linkedin.com/in/ana-lysyk"]').evaluateAll((as) => as.filter((a) => a.getClientRects().length > 0).length);
      expect(visiveis).toBeGreaterThanOrEqual(3);
      const sw = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(sw).toBeLessThanOrEqual(0);
    });
  }
});
