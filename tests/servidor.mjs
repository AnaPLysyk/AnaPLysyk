// Servidor estático mínimo para os testes: serve docs/ em http://127.0.0.1:8793 (sem dependências).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "docs");
const porta = Number(process.env.PORTA || 8793);
const tipos = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".json": "application/json", ".txt": "text/plain" };

http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  let arquivo = path.resolve(raiz, "." + path.sep + decodeURIComponent(url.pathname));
  if (arquivo !== raiz && !arquivo.startsWith(raiz + path.sep)) { res.writeHead(403).end(); return; }
  if (url.pathname.endsWith("/")) arquivo = path.join(arquivo, "index.html");
  fs.readFile(arquivo, (erro, dados) => {
    if (erro) { res.writeHead(404).end("não encontrado"); return; }
    res.writeHead(200, { "content-type": tipos[path.extname(arquivo)] || "application/octet-stream" }).end(dados);
  });
}).listen(porta, "127.0.0.1", () => console.log("docs/ em http://127.0.0.1:" + porta));
