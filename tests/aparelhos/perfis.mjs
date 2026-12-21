import { test, devices } from "@playwright/test";

const emular = (nome) => {
  const { defaultBrowserType: _motor, ...perfil } = devices[nome];
  return perfil;
};
const celularDeitado = (largura, altura) => ({ viewport: { width: largura, height: altura }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
const computador = (largura, altura) => ({ viewport: { width: largura, height: altura }, deviceScaleFactor: 1, isMobile: false, hasTouch: false });

export const APARELHOS = [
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

export const SECOES = ["#sobre", "#competencias", "#experiencia", "#formacao", "#projetos", "#contato"];

export async function abrirPagina(page) {
  await page.goto("/index.html");
  await page.waitForLoadState("load");
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = "auto";
    await document.fonts.ready;
  });
}

export async function esperarImagens(page) {
  await page.evaluate(async () => {
    for (const img of document.querySelectorAll("img")) {
      if (img.closest("[hidden]")) continue;
      img.scrollIntoView({ block: "center" });
      if (!img.complete) await new Promise((ok) => { img.onload = ok; img.onerror = ok; });
    }
    window.scrollTo(0, 0);
  });
}

export async function esperarRolagemParar(page) {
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

export function porAparelho(definir) {
  for (const aparelho of APARELHOS) {
    const { viewport, hasTouch } = aparelho.perfil;
    test.describe(aparelho.nome, { tag: aparelho.webkit ? ["@webkit"] : [] }, () => {
      test.use(aparelho.perfil);
      definir({ aparelho, largura: viewport.width, hasTouch, menuEmPainel: viewport.width < 900 });
    });
  }
}
