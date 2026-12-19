// Confere que os PDFs publicados em docs/pdf/ (1) estão atualizados em relação a perfil.json,
// (2) têm texto vetorial (operadores de texto) e (3) não contêm imagens, ou seja, não são capturas de tela.
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..')
const perfil = JSON.parse(readFileSync(join(raiz, 'docs/dados/perfil.json'), 'utf8'))
const temp = mkdtempSync(join(tmpdir(), 'pdf-'))
const gerar = spawnSync(process.execPath, [join(raiz, 'pdf/gerar-documentos.mjs')], { env: { ...process.env, PDF_SAIDA: temp }, encoding: 'utf8' })
if (gerar.status !== 0) { console.error(gerar.stderr); process.exit(1) }

const problemas = []
for (const d of perfil.documentos) {
  const publicado = readFileSync(join(raiz, 'docs', d.arquivo))
  const novo = readFileSync(join(temp, d.arquivo))
  const texto = publicado.toString('latin1')
  if (!publicado.equals(novo)) problemas.push(`${d.arquivo} está desatualizado: rode "npm run pdf:gerar"`)
  if (!texto.startsWith('%PDF-')) problemas.push(`${d.arquivo} não é um PDF`)
  if (!/\bBT\b/.test(texto) || !/\bTj\b|\bTJ\b/.test(texto)) problemas.push(`${d.arquivo} não tem texto vetorial selecionável`)
  if (/\/Subtype\s*\/Image/.test(texto)) problemas.push(`${d.arquivo} contém imagem; o texto deve ser vetorial`)
}
if (problemas.length) { console.error(problemas.join('\n')); process.exit(1) }
console.log(`PDFs verificados: ${perfil.documentos.length} documentos atualizados, com texto selecionável e sem imagens`)
