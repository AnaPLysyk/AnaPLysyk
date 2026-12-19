// Servidor estático mínimo para os testes: entrega a pasta docs/ (a mesma que o GitHub Pages publica).
// Sem dependências, só o módulo http do Node. Não é usado em produção.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = resolve(fileURLToPath(new URL('../docs', import.meta.url)))
const porta = Number(process.env.PORTA_DO_PORTFOLIO ?? 4173)
const tipos = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.pdf': 'application/pdf', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json',
}

createServer(async (req, res) => {
  const caminho = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname)
  const arquivo = join(raiz, normalize(caminho === '/' ? '/index.html' : caminho))
  if (!arquivo.startsWith(raiz)) { res.writeHead(403).end(); return } // não sai de docs/
  try {
    const conteudo = await readFile(arquivo)
    res.writeHead(200, { 'content-type': tipos[extname(arquivo)] ?? 'application/octet-stream' }).end(conteudo)
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Não encontrado')
  }
}).listen(porta, '127.0.0.1', () => console.log(`Portfólio em http://127.0.0.1:${porta}`))
