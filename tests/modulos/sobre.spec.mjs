import { test, expect } from "@playwright/test";
import { abrir } from "../suporte/abrir.mjs";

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
