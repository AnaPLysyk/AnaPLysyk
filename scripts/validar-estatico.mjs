// Validação estática do portfólio, sem navegador: todo arquivo local referenciado pelo
// index.html existe e todo módulo JavaScript tem sintaxe válida. Falha com código 1 se algo estiver errado.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { spawnSync } from 'node:child_process'

const docs = new URL('../docs/', import.meta.url).pathname
const html = readFileSync(join(docs, 'index.html'), 'utf8')
const problemas = []

for (const [, caminho] of html.matchAll(/(?:href|src)="([^"#?]+)(?:[?#][^"]*)?"/g)) {
  if (/^(https?:|mailto:|data:)/.test(caminho)) continue
  if (!existsSync(join(docs, caminho))) problemas.push(`index.html referencia "${caminho}", que não existe em docs/`)
}

function arquivosJs(pasta) {
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome)
    return statSync(caminho).isDirectory() ? arquivosJs(caminho) : caminho.endsWith('.js') ? [caminho] : []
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
