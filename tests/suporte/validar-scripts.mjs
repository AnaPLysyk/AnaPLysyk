import { readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";

function listarScripts(pasta) {
  return readdirSync(pasta, { withFileTypes: true }).flatMap((item) => {
    const caminho = path.join(pasta, item.name);
    if (item.isDirectory()) return listarScripts(caminho);
    return caminho.endsWith(".js") ? [caminho] : [];
  });
}

listarScripts("docs").forEach((script) => execFileSync(process.execPath, ["--check", script], { stdio: "inherit" }));
console.log("scripts válidos");
