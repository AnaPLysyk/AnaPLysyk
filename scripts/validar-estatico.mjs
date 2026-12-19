// Validação estática do portfólio, sem navegador: todo arquivo local referenciado pelas
// páginas .html existe e todo módulo JavaScript tem sintaxe válida. Falha com código 1 se algo estiver errado.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const docs = fileURLToPath(new URL('../docs/', import.meta.url))
const problemas = []

// Toda página .html de docs/ só pode referenciar arquivos locais que existam.
for (const pagina of readdirSync(docs).filter((n) => n.endsWith('.html'))) {
  const html = readFileSync(join(docs, pagina), 'utf8')
  for (const exigido of ['rel="icon" href="favicon.ico"', 'rel="icon" href="favicon.svg"', 'rel="apple-touch-icon"', 'rel="manifest"', 'viewport-fit=cover']) {
    if (!html.includes(exigido)) problemas.push(`${pagina} não declara ${exigido}`)
  }
  for (const [, caminho] of html.matchAll(/(?:href|src)="([^"#?]+)(?:[?#][^"]*)?"/g)) {
    if (/^(https?:|mailto:|data:)/.test(caminho)) continue
    if (!existsSync(join(docs, caminho))) problemas.push(`${pagina} referencia "${caminho}", que não existe em docs/`)
  }
}

function arquivosJs(pasta) {
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome)
    if (statSync(caminho).isDirectory()) return arquivosJs(caminho)
    return caminho.endsWith('.js') ? [caminho] : []
  })
}
for (const arquivo of arquivosJs(docs)) {
  const modulo = arquivo.includes(`${join(docs, 'js')}`)
  const r = spawnSync(process.execPath, modulo ? ['--check', '--input-type=module'] : ['--check', arquivo], { input: modulo ? readFileSync(arquivo) : undefined, encoding: 'utf8' })
  if (r.status !== 0) problemas.push(`Erro de sintaxe em ${arquivo.replace(docs, 'docs/')}:\n${r.stderr}`)
}

// Imports relativos dos módulos precisam apontar para arquivos existentes.
for (const arquivo of arquivosJs(join(docs, 'js'))) {
  for (const [, destino] of readFileSync(arquivo, 'utf8').matchAll(/from "(\.[^"]+)"/g)) {
    if (!existsSync(join(dirname(arquivo), destino))) problemas.push(`${arquivo.replace(docs, 'docs/')} importa "${destino}", que não existe`)
  }
}

if (problemas.length) { console.error(problemas.join('\n')); process.exit(1) }
console.log('Validação estática: OK')
