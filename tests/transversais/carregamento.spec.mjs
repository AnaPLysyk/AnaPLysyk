import { test, expect } from "@playwright/test";
import { abrir } from "../suporte/abrir.mjs";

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
