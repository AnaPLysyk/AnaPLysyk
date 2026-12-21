import { test, expect } from "@playwright/test";

async function abrir(page, largura = 1284, altura = 800) {
  await page.setViewportSize({ width: largura, height: altura });
  await page.goto("/index.html");
  await page.waitForLoadState("load");
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
    document.getElementById("jogo-area").scrollIntoView({ block: "center" });
  });
  await page.waitForTimeout(400);
}
const fase = (page) => page.locator("#jogo-area").getAttribute("data-estado");
const colidir = (page) => page.evaluate(async () => {
  const { jogo } = await import("/modulos/minigame/estado.js");
  jogo.y = jogo.chao - jogo.tam / 2;
  jogo.vy = 0;
  const corpo = { tipo: "asteroide", deslocamento: 0, raio: 30, altura: 25.5, voando: false, fase: 0, pontos: [1, 1, 1, 1, 1, 1, 1, 1], giro: 0, cor: "140,196,255" };
  jogo.obstaculos.push({ x: jogo.x - 10, largura: 60, corpos: [corpo] });
});
const aguardarFase = (page, esperada, tempo = 40000) =>
  expect.poll(() => fase(page), { timeout: tempo }).toBe(esperada);

test.describe("minigame espacial", () => {
  test.setTimeout(60000);
  test("a faixa fica entre a abertura e o Sobre e começa parada", { tag: "@webkit" }, async ({ page }) => {
    await abrir(page);
    const ordem = await page.evaluate(() => {
      const topo = (s) => document.querySelector(s).getBoundingClientRect().top + scrollY;
      return [topo("#inicio"), topo("#jogo-area"), topo("#sobre")];
    });
    expect(ordem[0]).toBeLessThan(ordem[1]);
    expect(ordem[1]).toBeLessThan(ordem[2]);
    expect(await fase(page)).toBe("parado");
    await expect(page.locator("#jogo-dica")).toContainText("pressione espaço");
    const caixa = await page.locator("#jogo-area").boundingBox();
    expect(caixa.height).toBeLessThanOrEqual(310);
  });

  test("inicia com clique, salta e mostra a distância", { tag: "@webkit" }, async ({ page }) => {
    await abrir(page);
    await page.locator("#jogo-area").click({ position: { x: 200, y: 60 } });
    expect(await fase(page)).toBe("jogando");
    await expect(page.locator("#jogo-pausa")).toBeVisible();
    await expect(page.locator("#jogo-dica")).toBeHidden();
    await expect.poll(() => page.locator("#jogo-placar").textContent()).not.toBe("Nível 1 · 0 m");
  });

  test("sobe de nível a cada 60 m, aumenta a velocidade e avisa o nível", async ({ page }) => {
    await abrir(page);
    await page.locator("#jogo-area").click({ position: { x: 200, y: 60 } });
    const velocidadeInicial = await page.evaluate(async () => (await import("/modulos/minigame/estado.js")).jogo.velocidade);
    await page.evaluate(async () => { (await import("/modulos/minigame/estado.js")).jogo.distancia = 125; });
    await expect(page.locator("#jogo-placar")).toContainText("Nível 3");
    await expect(page.locator("#jogo-dica")).toHaveText("Nível 3");
    await expect.poll(() => page.evaluate(async () => (await import("/modulos/minigame/estado.js")).jogo.velocidade)).toBeGreaterThan(velocidadeInicial);
  });

  test("inicia com a barra de espaço quando a faixa tem foco, sem rolar a página", async ({ page }) => {
    await abrir(page);
    await page.locator("#jogo-area").focus();
    const antes = await page.evaluate(() => scrollY);
    await page.keyboard.press("Space");
    expect(await fase(page)).toBe("jogando");
    expect(await page.evaluate(() => scrollY)).toBe(antes);
  });

  test("inicia com a barra de espaço sem foco na faixa, enquanto ela está na tela", async ({ page }) => {
    await abrir(page);
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    const antes = await page.evaluate(() => scrollY);
    await page.keyboard.press("Space");
    expect(await fase(page)).toBe("jogando");
    expect(await page.evaluate(() => scrollY)).toBe(antes);
    await page.keyboard.press("Space");
    await expect.poll(() => page.evaluate(async () => (await import("/modulos/minigame/estado.js")).jogo.noChao)).toBe(false);
  });

  test("obstáculos voam em três alturas acima do chão e são de formas espaciais variadas", async ({ page }) => {
    await abrir(page);
    const sorteio = await page.evaluate(async () => {
      const { jogo } = await import("/modulos/minigame/estado.js");
      const { novoObstaculo } = await import("/modulos/minigame/obstaculos.js");
      jogo.nivel = 12;
      const corpos = Array.from({ length: 600 }, () => novoObstaculo().corpos).flat();
      const voadores = corpos.filter((c) => c.voando);
      const alturas = [...new Set(voadores.map((c) => Math.round((c.altura - jogo.tam / 2) / jogo.salto * 10) / 10))].sort();
      return { alturas, tipos: [...new Set(corpos.map((c) => c.tipo))].sort(), noChao: corpos.filter((c) => !c.voando).length };
    });
    expect(sorteio.alturas).toEqual([.1, .4, .6]);
    expect(sorteio.tipos).toEqual(["asteroide", "buraco-branco", "buraco-negro", "cometa", "cristal", "galaxia", "lua", "ovni", "planeta", "satelite"]);
    expect(sorteio.noChao).toBeGreaterThan(0);
  });

  test("obstáculo voador deixa passar por baixo quem está no chão e atinge quem salta", async ({ page }) => {
    await abrir(page);
    await page.locator("#jogo-area").click({ position: { x: 200, y: 60 } });
    const colocar = (noChao) => page.evaluate(async (noChao) => {
      const { jogo } = await import("/modulos/minigame/estado.js");
      jogo.obstaculos = [];
      jogo.y = noChao ? jogo.chao - jogo.tam / 2 : jogo.chao - jogo.tam / 2 - jogo.salto * .4;
      jogo.vy = 0;
      jogo.noChao = noChao;
      const raio = jogo.altura * .06;
      const corpo = { tipo: "cometa", deslocamento: 0, raio, altura: jogo.tam / 2 + jogo.salto * .4, voando: true, fase: 0, pontos: [1], giro: 0, cor: "140,196,255" };
      jogo.obstaculos.push({ x: jogo.x - raio, largura: raio * 2, corpos: [corpo] });
    }, noChao);
    await colocar(true);
    await page.waitForTimeout(150);
    expect(await fase(page)).toBe("jogando");
    await colocar(false);
    await aguardarFase(page, "fim", 5000);
  });

  test("buraco negro puxa a mascote para ele; buraco branco leva adiante e limpa o caminho, sem explodir", async ({ page }) => {
    await abrir(page);
    await page.locator("#jogo-area").click({ position: { x: 200, y: 60 } });
    const resultado = await page.evaluate(async () => {
      const { jogo } = await import("/modulos/minigame/estado.js");
      const { puxaoDoBuracoNegro, atravessouBuracoBranco, colidiu } = await import("/modulos/minigame/obstaculos.js");
      const raio = jogo.altura * .08;
      const montar = (tipo, deslocamento, alturaDoCorpo) => ({
        x: jogo.x - raio + deslocamento, largura: raio * 2,
        corpos: [{ tipo, deslocamento: 0, raio, altura: alturaDoCorpo, voando: true, fase: 0, pontos: [1], giro: 0, cor: "140,196,255" }]
      });
      jogo.y = jogo.chao - jogo.tam / 2; jogo.vy = 0;
      const acima = montar("buraco-negro", raio * 1.2, jogo.tam / 2 + jogo.salto * .3);
      const abaixo = montar("buraco-negro", raio * 1.2, jogo.tam / 2 - 1);
      const branco = montar("buraco-branco", 0, jogo.tam / 2 + (jogo.chao - jogo.tam / 2 - jogo.y));
      return { paraCima: puxaoDoBuracoNegro(acima) < 0, longe: puxaoDoBuracoNegro(montar("buraco-negro", raio * 30, jogo.tam / 2)) === 0, semPuxaoDoBranco: puxaoDoBuracoNegro(branco) === 0, atravessa: atravessouBuracoBranco(branco), naoExplode: colidiu(branco), abaixoDefinido: typeof puxaoDoBuracoNegro(abaixo) === "number" };
    });
    expect(resultado).toEqual({ paraCima: true, longe: true, semPuxaoDoBranco: true, atravessa: true, naoExplode: false, abaixoDefinido: true });

    await page.evaluate(async () => {
      const { jogo } = await import("/modulos/minigame/estado.js");
      const raio = jogo.altura * .08;
      jogo.y = jogo.chao - jogo.tam / 2; jogo.vy = 0; jogo.noChao = true;
      window.__antes = jogo.distancia;
      const branco = { x: jogo.x - raio, largura: raio * 2, corpos: [{ tipo: "buraco-branco", deslocamento: 0, raio, altura: jogo.tam / 2, voando: true, fase: 0, pontos: [1], giro: 0, cor: "140,196,255" }] };
      const adiante = { x: jogo.largura * .8, largura: 40, corpos: [{ tipo: "asteroide", deslocamento: 0, raio: 20, altura: 17, voando: false, fase: 0, pontos: [1], giro: 0, cor: "140,196,255" }] };
      jogo.obstaculos = [adiante, branco];
    });
    await page.waitForTimeout(120);
    const depois = await page.evaluate(async () => { const { jogo } = await import("/modulos/minigame/estado.js"); return { fase: jogo.fase, ganho: jogo.distancia - window.__antes, adianteRestou: jogo.obstaculos.some((o) => o.largura === 40) }; });
    expect(depois.fase).toBe("jogando");
    expect(depois.ganho).toBeGreaterThanOrEqual(30);
    expect(depois.adianteRestou).toBe(false);
  });

  test("nenhum grupo de obstáculos é largo demais para um salto, mesmo no nível mais alto", async ({ page }) => {
    await abrir(page);
    const sobra = await page.evaluate(async () => {
      const { jogo } = await import("/modulos/minigame/estado.js");
      const { novoObstaculo, distanciaMinima } = await import("/modulos/minigame/obstaculos.js");
      jogo.nivel = 20;
      jogo.velocidade = Math.max(240, jogo.largura * .3) * (1 + .14 * 19 + .12 * 11);
      const janela = jogo.velocidade * 2 * jogo.impulso / jogo.gravidade;
      const grupos = Array.from({ length: 800 }, () => novoObstaculo());
      return { maiorGrupo: Math.max(...grupos.map((g) => g.corpos.length > 1 ? g.largura : 0)) / janela, menorFolga: Math.min(...grupos.map((g) => g.folga)) };
    });
    expect(sobra.maiorGrupo).toBeLessThanOrEqual(.45);
    expect(sobra.menorFolga).toBeGreaterThanOrEqual(.7);
  });

  test("ao tocar o buraco negro a mascote é engolida e depois vem o fim de jogo", async ({ page }) => {
    await abrir(page);
    await page.locator("#jogo-area").click({ position: { x: 200, y: 60 } });
    await page.evaluate(async () => {
      const { jogo } = await import("/modulos/minigame/estado.js");
      const raio = jogo.altura * .08;
      jogo.y = jogo.chao - jogo.tam / 2; jogo.vy = 0; jogo.noChao = true;
      const corpo = { tipo: "buraco-negro", deslocamento: 0, raio, altura: jogo.tam / 2, voando: true, fase: 0, pontos: [1], giro: 0, cor: "140,196,255" };
      jogo.obstaculos = [{ x: jogo.x - raio, largura: raio * 2, corpos: [corpo] }];
    });
    await aguardarFase(page, "explodindo", 2000);
    expect(await page.evaluate(async () => Boolean((await import("/modulos/minigame/estado.js")).jogo.engolido))).toBe(true);
    await aguardarFase(page, "fim", 3000);
  });

  test("o recorde aparece no placar, sobe junto com uma partida melhor e fica guardado", async ({ page }) => {
    await page.addInitScript(() => { if (!localStorage.getItem("jogo-recorde")) localStorage.setItem("jogo-recorde", "50"); });
    await abrir(page);
    const placar = page.locator("#jogo-placar");
    await expect(placar).toContainText("Recorde 50 m");
    await page.locator("#jogo-area").click({ position: { x: 200, y: 60 } });
    await page.evaluate(async () => { const { jogo } = await import("/modulos/minigame/estado.js"); jogo.distancia = 120; });
    await expect(placar).toHaveText(/Recorde 12\d m/);
    await page.evaluate(async () => {
      const { jogo } = await import("/modulos/minigame/estado.js");
      const raio = jogo.altura * .06;
      jogo.y = jogo.chao - jogo.tam / 2 - jogo.salto * .4; jogo.vy = 0; jogo.noChao = false;
      jogo.obstaculos = [{ x: jogo.x - raio, largura: raio * 2, corpos: [{ tipo: "cometa", deslocamento: 0, raio, altura: jogo.tam / 2 + jogo.salto * .4, voando: true, fase: 0, pontos: [1], giro: 0, cor: "140,196,255" }] }];
    });
    await aguardarFase(page, "fim", 5000);
    // a distância continua subindo até a colisão, então o valor guardado é o da partida que terminou (120 ou pouco mais)
    const guardado = await page.evaluate(async () => ({ noNavegador: Number(localStorage.getItem("jogo-recorde")), noJogo: (await import("/modulos/minigame/estado.js")).jogo.recorde }));
    expect(guardado.noNavegador).toBe(guardado.noJogo);
    expect(guardado.noNavegador).toBeGreaterThanOrEqual(120);
    expect(guardado.noNavegador).toBeLessThan(130);
  });

  test("Enter inicia e salta, sem foco na faixa, enquanto ela está na tela", async ({ page }) => {
    await abrir(page);
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    await page.keyboard.press("Enter");
    expect(await fase(page)).toBe("jogando");
    await page.waitForTimeout(350);
    await page.evaluate(async () => { const { jogo } = await import("/modulos/minigame/estado.js"); jogo.y = jogo.chao - jogo.tam / 2; jogo.vy = 0; jogo.noChao = true; });
    await page.keyboard.press("Enter");
    await expect.poll(() => page.evaluate(async () => (await import("/modulos/minigame/estado.js")).jogo.noChao)).toBe(false);
  });

  test("Enter em um botão continua acionando o botão, não o salto", async ({ page }) => {
    await abrir(page);
    await page.locator("#jogo-area").click({ position: { x: 200, y: 60 } });
    await page.locator("#jogo-pausa").focus();
    await page.keyboard.press("Enter");
    expect(await fase(page)).toBe("pausado");
  });

  test("segurar espaço, seta para cima ou Enter durante o jogo não rola a página", async ({ page }) => {
    await abrir(page);
    await page.locator("#jogo-area").click({ position: { x: 200, y: 60 } });
    const antes = await page.evaluate(() => scrollY);
    for (const tecla of ["Space", "ArrowUp", "Enter"]) {
      for (let i = 0; i < 12; i++) await page.keyboard.down(tecla);
      await page.keyboard.up(tecla);
    }
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => scrollY)).toBe(antes);
    expect(await fase(page)).toBe("jogando");
  });

  test("inicia com a seta para cima", async ({ page }) => {
    await abrir(page);
    await page.locator("#jogo-area").focus();
    await page.keyboard.press("ArrowUp");
    expect(await fase(page)).toBe("jogando");
  });

  test("a barra de espaço com a faixa fora da tela continua rolando a página", async ({ page }) => {
    await page.setViewportSize({ width: 1284, height: 800 });
    await page.goto("/index.html");
    await page.waitForLoadState("load");
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = "auto";
      document.getElementById("competencias").scrollIntoView();
    });
    await page.waitForTimeout(400);
    const antes = await page.evaluate(() => scrollY);
    await page.keyboard.press("Space");
    await page.waitForTimeout(500);
    expect(await fase(page)).toBe("parado");
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(antes);
  });

  test("responde ao toque no celular", { tag: "@webkit" }, async ({ browser }) => {
    const contexto = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await contexto.newPage();
    await page.goto("/index.html");
    await page.waitForLoadState("load");
    await page.evaluate(() => document.getElementById("jogo-area").scrollIntoView({ block: "center" }));
    await page.waitForTimeout(400);
    await page.locator("#jogo-area").tap({ position: { x: 150, y: 60 } });
    expect(await fase(page)).toBe("jogando");
    const semRolagemLateral = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    expect(semRolagemLateral).toBe(true);
    await contexto.close();
  });

  test("colisão explode o mascote, mostra o fim de jogo e reinicia", { tag: "@webkit" }, async ({ page }) => {
    await abrir(page);
    await page.locator("#jogo-area").click({ position: { x: 200, y: 60 } });
    await colidir(page);
    await aguardarFase(page, "fim");
    await expect(page.locator("#jogo-fim")).toBeVisible();
    await expect(page.locator("#jogo-resultado")).toContainText(" m");
    await expect(page.locator("#jogo-status")).toContainText("Fim de jogo");
    await page.locator("#jogo-reiniciar").click();
    expect(await fase(page)).toBe("jogando");
    await expect(page.locator("#jogo-fim")).toBeHidden();
  });

  test("pausa pelo botão e continua com o espaço", async ({ page }) => {
    await abrir(page);
    await page.locator("#jogo-area").click({ position: { x: 200, y: 60 } });
    await page.locator("#jogo-pausa").click();
    expect(await fase(page)).toBe("pausado");
    await page.locator("#jogo-area").focus();
    await page.keyboard.press("Space");
    expect(await fase(page)).toBe("jogando");
  });

  test("pausa sozinho quando a faixa sai da tela", async ({ page }) => {
    await abrir(page);
    await page.locator("#jogo-area").click({ position: { x: 200, y: 60 } });
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await expect.poll(() => fase(page)).toBe("pausado");
  });

  test("com movimento reduzido não há partículas e o jogo ainda funciona", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await abrir(page);
    await page.locator("#jogo-area").click({ position: { x: 200, y: 60 } });
    await colidir(page);
    await aguardarFase(page, "fim");
    await expect(page.locator("#jogo-fim")).toBeVisible();
  });

  test("não gera erros no console nem altera as outras seções", async ({ page }) => {
    const erros = [];
    page.on("console", (m) => { if (["error", "warning"].includes(m.type())) erros.push(m.text()); });
    page.on("pageerror", (e) => erros.push(e.message));
    await abrir(page);
    await page.locator("#jogo-area").click({ position: { x: 200, y: 60 } });
    await colidir(page);
    await aguardarFase(page, "fim");
    for (const id of ["sobre", "competencias", "experiencia", "formacao", "projetos", "contato"]) {
      await expect(page.locator("#" + id)).toHaveCount(1);
    }
    expect(erros).toEqual([]);
  });

  test("o céu não desenha rede de linhas entre as estrelas (só a cauda dos cometas)", async ({ page }) => {
    await abrir(page, 1284);
    await page.evaluate(() => scrollTo(0, 0));
    const maximoPorQuadro = await page.evaluate(async () => {
      const ctx = document.getElementById("ceu").getContext("2d");
      let atual = 0, maximo = 0;
      const linha = ctx.lineTo.bind(ctx), limpar = ctx.clearRect.bind(ctx);
      ctx.lineTo = (...a) => { atual++; maximo = Math.max(maximo, atual); return linha(...a); };
      ctx.clearRect = (...a) => { atual = 0; return limpar(...a); };
      await new Promise((r) => setTimeout(r, 9000));
      return maximo;
    });
    expect(maximoPorQuadro).toBeLessThanOrEqual(2);
  });
});
