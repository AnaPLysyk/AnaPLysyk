import { test, expect } from "@playwright/test";
import { abrir } from "../suporte/abrir.mjs";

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

for (const w of [320, 360, 375, 480]) {
  test(`LinkedIn acessível e sem rolagem horizontal em ${w}px`, async ({ page }) => {
    await abrir(page, w);
    const visiveis = await page.locator('a[href*="linkedin.com/in/ana-lysyk"]').evaluateAll((as) => as.filter((a) => a.getClientRects().length > 0).length);
    expect(visiveis).toBeGreaterThanOrEqual(3);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(sw).toBeLessThanOrEqual(0);
  });
}
