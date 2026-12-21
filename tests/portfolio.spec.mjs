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
    expect(await page.locator("#lista-projetos").count()).toBe(1);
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

  test("registro do depoimento na Arena TC tem título e contexto antes do cartão", async ({ page }) => {
    await abrir(page);
    const bloco = page.locator("#arena-tc .arena-registros");
    await expect(bloco.getByRole("heading", { level: 3, name: "Depoimento na Testing Company" })).toBeVisible();
    await expect(bloco.locator(".arena-registros-intro p").last()).toContainText("relato da minha trajetória profissional");
    const ordem = await bloco.evaluate((b) => b.firstElementChild.className);
    expect(ordem).toBe("arena-registros-intro");
  });

  test("abertura: LinkedIn e GitHub visíveis na primeira tela, sem missão obrigatória", async ({ page }) => {
    for (const [w, h] of [[360, 800], [390, 844], [768, 1024], [1366, 768]]) {
      await page.setViewportSize({ width: w, height: h });
      await page.goto("/index.html");
      await page.waitForLoadState("load");
      const linkedin = page.locator(".heroi .acoes a", { hasText: "Ver perfil no LinkedIn" });
      await expect(linkedin).toHaveAttribute("href", "https://www.linkedin.com/in/ana-lysyk/");
      await expect(linkedin).toBeInViewport();
      await expect(page.locator(".heroi .acoes a", { hasText: "Ver projetos no GitHub" })).toHaveAttribute("href", "https://github.com/AnaPLysyk");
      expect(await page.locator('.heroi a[href^="#missao"]').count(), "a abertura não leva às missões").toBe(0);
    }
  });

  test("navegação principal tem 6 itens e o laboratório vem depois do contato", async ({ page }) => {
    await abrir(page);
    expect(await page.locator(".secoes-faixa a").count()).toBe(6);
    expect(await page.locator("header.topo nav.progresso").count()).toBe(0);
    const ordem = await page.evaluate(() => ["#perfil", "#missoes"].map((s) => document.querySelector(s).getBoundingClientRect().top + scrollY));
    expect(ordem[0]).toBeLessThan(ordem[1]);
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
    expect(versoes.length).toBeGreaterThanOrEqual(6);
    expect(new Set(versoes).size).toBe(1);
    expect(versoes[0]).toBeTruthy();
  });

  test("trilha 01–04 com nome acessível e navegação rotulada", async ({ page }) => {
    await abrir(page);
    await expect(page.locator("nav.progresso")).toHaveAttribute("aria-label", /.+/);
    const rotulos = await page.locator("#trilha a").evaluateAll((as) => as.map((a) => a.getAttribute("aria-label")));
    expect(rotulos).toHaveLength(4);
    rotulos.forEach((r, i) => expect(r).toMatch(new RegExp(`^Missão 0${i + 1}: `)));
    await expect(page.locator("main#conteudo")).toHaveAttribute("tabindex", "-1");
    await expect(page.locator("#missoes")).toHaveAttribute("tabindex", "-1");
    await expect(page.locator('a.pular[href="#conteudo"]')).toHaveCount(1);
  });

  test("texto visível sem termos proibidos nem seção #apresentacoes", async ({ page }) => {
    await abrir(page);
    const texto = (await page.evaluate(() => document.body.innerText)).toLowerCase();
    for (const t of PROIBIDOS) expect(texto, `termo proibido: ${t}`).not.toContain(t.toLowerCase());
    expect(await page.locator("#apresentacoes").count()).toBe(0);
    // nenhum texto provisório visível: pendência vai para a lista de confirmação, não para a página
    expect(texto).not.toContain("a detalhar");
  });

  test("texto visível depois da Missão 1 continua sem termos proibidos (exceção documentada: o h4 técnico 'Hipótese a confirmar' do laudo)", async ({ page }) => {
    await abrir(page);
    const n = await page.locator("#casos button").count();
    for (let i = 0; i < n; i++) {
      await page.locator("#casos button").nth(i).click();
      await page.locator(`#caso-${i} .evidencia`).first().click();
    }
    // Decisão do coordenador: "Hipótese a confirmar" é um título técnico legítimo de QA; só esse trecho é removido antes da checagem.
    const texto = (await page.evaluate(() => document.body.innerText)).replace(/Hipótese a confirmar/gi, "").toLowerCase();
    for (const t of PROIBIDOS) expect(texto, t).not.toContain(t.toLowerCase());
  });

  test("links externos têm rel noopener (inclusive os criados por JavaScript)", async ({ page }) => {
    await abrir(page);
    await page.locator("#aba-g3").click(); // missão 2 gera links dinamicamente
    await page.locator("#aba-qa").click();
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
      await page.locator(".video-miniatura").scrollIntoViewIfNeeded();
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

  for (const w of [1101, 1150, 1199, 1284, 1440]) {
    test(`header desktop em uma linha em ${w}px (menu + LinkedIn)`, async ({ page }) => {
      await abrir(page, w);
      expect(await page.locator(".secoes-topo").isVisible()).toBe(true);
      expect(await page.locator(".secoes-faixa").isVisible()).toBe(false);
      expect(await alturaTopo(page)).toBeLessThanOrEqual(80);
    });
  }

  for (const w of [320, 375, 768, 1024]) {
    test(`faixa de pílulas rolável com alvos de 44px em ${w}px`, async ({ page }) => {
      await abrir(page, w);
      expect(await page.locator(".secoes-topo").isVisible()).toBe(false);
      const alturas = await page.locator(".secoes-faixa a").evaluateAll((as) => as.map((a) => Math.round(a.getBoundingClientRect().height)));
      expect(alturas).toHaveLength(6);
      alturas.forEach((h) => expect(h).toBeGreaterThanOrEqual(44));
    });
  }

  test("<details> abertos ≥900px e recolhidos abaixo, inclusive ao redimensionar", async ({ page }) => {
    const abertos = () => page.evaluate(() => [...document.querySelectorAll("details.recolhe")].map((d) => d.open));
    await abrir(page, 899);
    expect(await page.locator("details.recolhe").count()).toBe(1); // o estudo de caso do Prumo G3
    expect((await abertos()).every((x) => x === false)).toBe(true);
    await page.setViewportSize({ width: 900, height: 800 });
    await page.waitForTimeout(150);
    expect((await abertos()).every((x) => x === true)).toBe(true);
    await page.setViewportSize({ width: 375, height: 800 });
    await page.waitForTimeout(150);
    expect((await abertos()).every((x) => x === false)).toBe(true);
  });
});

async function alturaTop(page) { return alturaTopo(page); }

test.describe("âncoras", () => {
  for (const [w, seletor] of [[375, ".secoes-faixa a"], [1284, ".secoes-topo a"]]) {
    test(`cada atalho do menu leva a uma seção visível abaixo do header (${w}px)`, { tag: "@webkit" }, async ({ page }) => {
      await abrir(page, w);
      const hrefs = await page.locator(seletor).evaluateAll((as) => as.map((a) => a.getAttribute("href")));
      expect(hrefs).toEqual(["#sobre", "#experiencia", "#projetos", "#api", "#reconhecimento", "#contato"]);
      for (const h of hrefs) {
        await abrir(page, w);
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

test.describe("interações", () => {
  test("vídeo: miniatura carrega e, sem mouse por cima, nenhum player é carregado", { tag: "@webkit" }, async ({ page }) => {
    await abrir(page);
    const mini = page.locator(".video-miniatura");
    await mini.scrollIntoViewIfNeeded();
    await expect.poll(() => mini.evaluate((i) => i.naturalWidth)).toBeGreaterThan(0);
    await expect(page.locator(".video iframe")).toHaveCount(0);
    await expect(page.locator("dialog.modal-video")).toHaveCount(0);
  });

  test("vídeo: clicar abre o modal com o player completo; Esc fecha, para o vídeo e devolve o foco ao botão", { tag: "@webkit" }, async ({ page }) => {
    await abrir(page);
    await page.locator(".video-play").scrollIntoViewIfNeeded();
    await page.locator(".video-play").click();
    const modal = page.locator("dialog.modal-video");
    await expect(modal).toHaveAttribute("open", "");
    const f = modal.locator("iframe");
    await expect(f).toHaveCount(1);
    const src = await f.getAttribute("src");
    expect(src).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/h5PbhC7EE7s\?/);
    expect(src).toContain("autoplay=1");
    expect(src, "o vídeo completo abre com som").not.toContain("mute=1");
    expect((await f.getAttribute("title")).length).toBeGreaterThan(5);
    await expect(modal.getByRole("button", { name: "Fechar vídeo" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(modal).not.toHaveAttribute("open", "");
    await expect(modal.locator("iframe")).toHaveCount(0);
    await expect(page.locator(".video-play")).toBeFocused();
  });

  test("vídeo: o modal fecha pelo botão × e pelo fundo escuro", async ({ page }) => {
    await abrir(page);
    await page.locator(".video-play").scrollIntoViewIfNeeded();
    const modal = page.locator("dialog.modal-video");
    await page.locator(".video-play").click();
    await modal.getByRole("button", { name: "Fechar vídeo" }).click();
    await expect(modal).not.toHaveAttribute("open", "");
    await page.locator(".video-play").click();
    await expect(modal).toHaveAttribute("open", "");
    await page.mouse.click(5, 5); // fora do conteúdo: fundo escuro do modal
    await expect(modal).not.toHaveAttribute("open", "");
  });

  test("vídeo: no mouse, passar por cima roda a prévia muda e sair a remove; o clique abre o modal", { tag: "@webkit" }, async ({ page }) => {
    await abrir(page, 1366);
    await page.locator(".video").scrollIntoViewIfNeeded();
    await page.locator(".video").hover();
    const previa = page.locator(".video iframe.video-previa");
    await expect(previa).toHaveCount(1);
    const src = await previa.getAttribute("src");
    expect(src).toContain("mute=1");
    expect(src).toContain("controls=0");
    await expect(previa).toHaveAttribute("aria-hidden", "true");
    await page.mouse.move(2, 2);
    await expect(previa).toHaveCount(0);
    await page.locator(".video").hover();
    await expect(previa).toHaveCount(1);
    await page.locator(".video-play").click();
    await expect(previa).toHaveCount(0);
    await expect(page.locator("dialog.modal-video")).toHaveAttribute("open", "");
  });

  test("depoimento: o link aponta para o post certo do Instagram e o clique abre o Reel num modal vertical", { tag: "@webkit" }, async ({ page }) => {
    await abrir(page, 1366);
    const links = await page.locator('a[href*="instagram.com/p/"]').evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    expect(links).toEqual(Array(links.length).fill("https://www.instagram.com/p/DMXw4iyOtz7/"));
    expect(links.length).toBeGreaterThanOrEqual(1);
    await page.locator(".registro-video").scrollIntoViewIfNeeded();
    await page.locator(".registro-video").click();
    const modal = page.locator("dialog.modal-video");
    await expect(modal).toHaveAttribute("open", "");
    await expect(modal).toHaveClass(/modal-video-vertical/);
    expect(await modal.locator("iframe").getAttribute("src")).toBe("https://www.instagram.com/p/DMXw4iyOtz7/embed/");
    const medida = await modal.evaluate((m) => { const r = m.getBoundingClientRect(); return { dentro: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, centrado: Math.abs((r.left + r.right) / 2 - innerWidth / 2) < 2 }; });
    expect(medida).toEqual({ dentro: true, centrado: true });
    await page.keyboard.press("Escape");
    await expect(modal.locator("iframe")).toHaveCount(0);
    await expect(page.locator(".registro-video")).toBeFocused();
  });

  test("vídeo: com reduzir movimento a prévia não roda, mas o modal continua funcionando", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await abrir(page, 1366);
    await page.locator(".video").scrollIntoViewIfNeeded();
    await page.locator(".video").hover();
    await page.waitForTimeout(900);
    await expect(page.locator(".video iframe")).toHaveCount(0);
    await page.locator(".video-play").click();
    await expect(page.locator("dialog.modal-video")).toHaveAttribute("open", "");
  });

  test.describe("sem mouse (toque)", () => {
    test.use({ hasTouch: true, isMobile: true });
    test("depoimento: tocar abre o post do Instagram em outra aba, sem modal", async ({ page }) => {
      await page.context().route("https://www.instagram.com/**", (rota) => rota.fulfill({ body: "ok", contentType: "text/html" }));
      await abrir(page, 390);
      await page.locator(".registro-video").scrollIntoViewIfNeeded();
      const [aba] = await Promise.all([page.waitForEvent("popup"), page.locator(".registro-video").tap()]);
      expect(aba.url()).toBe("https://www.instagram.com/p/DMXw4iyOtz7/");
      await expect(page.locator("dialog.modal-video[open]")).toHaveCount(0);
    });

    test("vídeo: tocar abre direto o modal, sem prévia", { tag: "@webkit" }, async ({ page }) => {
      await abrir(page, 390);
      await page.locator(".video-play").scrollIntoViewIfNeeded();
      await page.locator(".video-play").tap();
      await expect(page.locator("dialog.modal-video")).toHaveAttribute("open", "");
      await expect(page.locator(".video iframe.video-previa")).toHaveCount(0);
      const medida = await page.locator(".modal-video").evaluate((m) => { const r = m.getBoundingClientRect(); return { cabe: r.left >= 0 && r.right <= window.innerWidth && r.top >= 0 && r.bottom <= window.innerHeight }; });
      expect(medida.cabe, "modal inteiro dentro da tela").toBe(true);
    });
  });
  test("teclado (375px): Tab alcança o menu, um <summary> e o botão do vídeo, com foco visível", { tag: "@webkit" }, async ({ page }) => {
    await abrir(page, 375);
    const achados = { menu: false, summary: false, video: false };
    for (let i = 0; i < 150 && !(achados.menu && achados.summary && achados.video); i++) {
      await page.keyboard.press("Tab");
      const d = await page.evaluate(() => {
        const e = document.activeElement; const cs = getComputedStyle(e);
        return { tag: e.tagName, cls: e.className, inFaixa: !!e.closest(".secoes-faixa"), visivel: cs.outlineStyle !== "none" || cs.boxShadow !== "none" };
      });
      if (d.inFaixa) { achados.menu = true; expect(d.visivel).toBe(true); }
      if (d.tag === "SUMMARY") { achados.summary = true; expect(d.visivel).toBe(true); }
      if (/video-play/.test(d.cls)) { achados.video = true; expect(d.visivel).toBe(true); }
    }
    expect(achados).toEqual({ menu: true, summary: true, video: true });
  });

  test("jogo: concluir a Missão 1 atualiza contador e trilha", { tag: "@webkit" }, async ({ page }) => {
    await abrir(page);
    const n = await page.locator("#casos button").count();
    for (let i = 0; i < n; i++) {
      await page.locator("#casos button").nth(i).click();
      await page.locator(`#caso-${i} .evidencia`).first().click();
    }
    await expect(page.locator("#contador")).toHaveText("1/4");
    await expect(page.locator("#trilha a[data-feito]")).toHaveCount(1);
    await expect(page.locator("#trilha a").first()).toHaveAttribute("aria-label", /concluída/);
  });

  test("jogo: Missão 4 conclui ao tocar 3 competências", { tag: "@webkit" }, async ({ page }) => {
    await abrir(page);
    for (const i of [0, 1, 2]) await page.locator(".comp").nth(i).click();
    await expect(page.locator("#contador")).toHaveText("1/4");
    await expect(page.locator("#status-4")).toContainText("Missão concluída");
  });
});

// Contraste WCAG (≥4,5:1) dos pares texto/fundo do DOM. Exceção documentada: .btn-sim[data-off] é um botão
// desabilitado dentro de uma captura simulada (decorativo) e já existia antes das correções.
test("contraste de texto ≥ 4,5:1", async ({ page }) => {
  await abrir(page);
  const falhas = await page.evaluate(() => {
    const lum = (c) => { const a = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
    const out = []; const vistos = new Set();
    document.querySelectorAll("body *").forEach((e) => {
      if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return;
      if (e.matches(".btn-sim[data-off]")) return;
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

test.describe("rodada 2", () => {
  test("alvos de toque ≥44px em 375px (marca, trilha, rodapé, faixa, summary, botões)", async ({ page }) => {
    await abrir(page, 375);
    const pequenos = await page.evaluate(() => {
      const out = [];
      document.querySelectorAll(".marca, .trilha a, .rodape a, .secoes-faixa a, summary, .topo > .botao-fantasma, .botao, .video-play").forEach((e) => {
        const r = e.getBoundingClientRect(); if (!r.width) return;
        if (r.width < 43.5 || r.height < 43.5) out.push(`${e.tagName}.${e.className} "${e.textContent.trim().slice(0, 15)}" ${r.width.toFixed(0)}x${r.height.toFixed(0)}`);
      });
      return out;
    });
    expect(pequenos).toEqual([]);
  });

  test("0 avisos no console ao abrir o vídeo no modal", async ({ page }) => {
    const msgs = [];
    // Avisos gerados DENTRO do iframe do YouTube (ex.: WebGPU do Chromium headless no Windows) não são do site e são ignorados (mensagens de WebGPU sem URL de origem são filtradas por texto).
    page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/youtube|google|gstatic|ytimg/.test(m.location().url) && !/powerPreference|No available adapters/.test(m.text())) msgs.push(m.text() + " @" + m.location().url); });
    await abrir(page);
    await page.locator(".video-play").scrollIntoViewIfNeeded();
    await page.locator(".video-play").click();
    await page.waitForTimeout(2500);
    expect(msgs).toEqual([]);
  });

  for (const w of [320, 360, 375, 480]) {
    test(`progresso do laboratório continua visível e LinkedIn acessível em ${w}px`, async ({ page }) => {
      await abrir(page, w);
      // LinkedIn alcançável em outro ponto da página (resumo, contato e rodapé), mesmo se o botão do header sumir
      const visiveis = await page.locator('a[href*="linkedin.com/in/ana-lysyk"]').evaluateAll((as) => as.filter((a) => a.getClientRects().length > 0).length);
      expect(visiveis).toBeGreaterThanOrEqual(3);
      // completa a Missão 4 e confere que o progresso aparece sem o contador
      for (const i of [0, 1, 2]) await page.locator(".comp").nth(i).click();
      await expect(page.locator("#trilha a[data-feito]")).toHaveCount(1);
      await expect(page.locator("#trilha a").nth(3)).toHaveAttribute("aria-label", /^Missão 04: .*\(concluída\)$/);
      await expect(page.locator("#resumo-conquistas")).toHaveText("1/4");
      const alvo = await page.locator("#trilha a").nth(3).boundingBox();
      expect(alvo.width).toBeGreaterThanOrEqual(43.5);
      const sw = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(sw).toBeLessThanOrEqual(0);
    });
  }
});
