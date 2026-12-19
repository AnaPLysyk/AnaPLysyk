// Central de aprendizado: mantém os capítulos (docs/aprendizado/capitulos/*.json) honestos.
//   node scripts/aprendizado.mjs atualizar   copia os trechos de código dos arquivos reais (campo "trecho") e refaz o índice
//   node scripts/aprendizado.mjs verificar   falha se faltar seção, se um arquivo citado não existir ou se um trecho divergir do código
// Os repositórios: "portfolio" é este; "api" é o qa-api-node-playwright (pasta irmã, ou APRENDIZADO_API_DIR).
// Se a pasta da API não existir, os itens dela são pulados com aviso, nunca aprovados em silêncio.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = fileURLToPath(new URL('../', import.meta.url))
const pasta = join(raiz, 'docs/aprendizado/capitulos')
const bases = { portfolio: raiz, api: process.env.APRENDIZADO_API_DIR ?? join(raiz, '../qa-api-node-playwright') }
const SECOES = ['conceito', 'objetivo', 'quandoUsar', 'exemploReal', 'arquivos', 'codigo', 'comoExecutar', 'resultadoEsperado', 'errosComuns', 'exercicio', 'perguntas']
const modo = process.argv[2]
const problemas = []
const avisos = new Set()

function ler(repo, arquivo) {
  const caminho = join(bases[repo], arquivo)
  if (!existsSync(bases[repo])) { avisos.add(`repositório "${repo}" não encontrado em ${bases[repo]}: itens dele não foram conferidos`); return null }
  if (!existsSync(caminho)) return undefined
  return readFileSync(caminho, 'utf8').replaceAll('\r\n', '\n')
}

const arquivos = readdirSync(pasta).filter((n) => n.endsWith('.json')).sort()
const indice = []
for (const nome of arquivos) {
  const cap = JSON.parse(readFileSync(join(pasta, nome), 'utf8'))
  const id = `capítulo ${nome}`
  for (const s of SECOES) {
    const v = cap[s]
    if (v == null || v === '' || (Array.isArray(v) && v.length === 0)) problemas.push(`${id}: seção "${s}" vazia ou ausente`)
  }
  if (nome.slice(0, 2) !== String(cap.numero).padStart(2, '0')) problemas.push(`${id}: o número ${cap.numero} não bate com o nome do arquivo`)
  for (const a of cap.arquivos ?? []) {
    const c = ler(a.repo, a.caminho)
    if (c === undefined) problemas.push(`${id}: arquivo citado não existe: ${a.repo}:${a.caminho}`)
  }
  for (const item of cap.codigo ?? []) {
    const c = ler(item.repo, item.arquivo)
    if (c === undefined) { problemas.push(`${id}: arquivo de código não existe: ${item.repo}:${item.arquivo}`); continue }
    if (c === null) continue
    const [ini, fim] = item.linhas
    const real = c.split('\n').slice(ini - 1, fim).join('\n')
    if (modo === 'atualizar') item.trecho = real
    else if (item.trecho !== real) problemas.push(`${id}: o trecho de ${item.arquivo}:${ini}-${fim} mudou no código. Rode: npm run aprendizado:atualizar`)
  }
  if (modo === 'atualizar') writeFileSync(join(pasta, nome), JSON.stringify(cap, null, 2) + '\n')
  indice.push({ numero: cap.numero, slug: cap.slug, titulo: cap.titulo, resumo: cap.resumo, grupo: cap.grupo })
}
if (modo === 'atualizar') writeFileSync(join(raiz, 'docs/aprendizado/indice.json'), JSON.stringify(indice, null, 2) + '\n')
else {
  const atual = existsSync(join(raiz, 'docs/aprendizado/indice.json')) ? readFileSync(join(raiz, 'docs/aprendizado/indice.json'), 'utf8') : ''
  if (atual.replaceAll('\r\n', '\n') !== JSON.stringify(indice, null, 2) + '\n') problemas.push('docs/aprendizado/indice.json está desatualizado. Rode: npm run aprendizado:atualizar')
  if (indice.length !== 29) problemas.push(`esperados 29 capítulos, encontrados ${indice.length}`)
}
for (const a of avisos) console.warn(`Aviso: ${a}`)
if (problemas.length) { console.error(problemas.join('\n')); process.exit(1) }
console.log(`Central de aprendizado: ${indice.length} capítulos ${modo === 'atualizar' ? 'atualizados' : 'verificados'}`)
