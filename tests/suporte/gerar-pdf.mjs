import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const servidor = spawn(process.execPath, ["tests/suporte/servidor.mjs"], { cwd: raiz });
await new Promise((pronto) => setTimeout(pronto, 1500));
try {
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage({ viewport: { width: 1280, height: 2500 } });
  await pagina.goto("http://127.0.0.1:8793/index.html");
  await pagina.waitForLoadState("load");
  await pagina.evaluate(() => document.fonts.ready);
  await pagina.emulateMedia({ media: "print" });
  await pagina.pdf({ path: path.join(raiz, "docs", "ana-paula-lysyk-portfolio.pdf"), preferCSSPageSize: true, printBackground: true });
  await navegador.close();
} finally {
  servidor.kill();
}
