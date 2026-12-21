import { test, expect } from "@playwright/test";
import { abrir } from "../suporte/abrir.mjs";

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
