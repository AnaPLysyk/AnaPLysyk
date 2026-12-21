export async function abrir(page, largura = 1284, hash = "") {
  await page.setViewportSize({ width: largura, height: 800 });
  await page.goto("/index.html" + hash);
  await page.waitForLoadState("load");
  await page.waitForTimeout(400);
}

export const alturaTopo = (page) => page.evaluate(() => document.querySelector(".topo").getBoundingClientRect().bottom);
