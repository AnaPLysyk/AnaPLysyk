// Gera os PDFs de docs/pdf/ a partir de docs/dados/perfil.json (a mesma fonte do site).
// Uso: npm run pdf:gerar. Texto vetorial e selecionável; nenhuma captura de tela.
import { readFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { criarDocumento } from './base/estilo.mjs'
import { montarCurriculo } from './documentos/curriculo.mjs'
import { montarPortfolioResumido } from './documentos/portfolio-resumido.mjs'
import { montarRelatorioTecnico } from './documentos/relatorio-tecnico.mjs'
import { montarRelatorioQualidade } from './documentos/relatorio-qualidade.mjs'

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..')
// PDF_SAIDA permite gerar em outra pasta (usado por pdf:verificar para comparar sem sobrescrever).
const saida = process.env.PDF_SAIDA ?? join(raiz, 'docs')
const perfil = JSON.parse(readFileSync(join(raiz, 'docs/dados/perfil.json'), 'utf8'))
const pastaFeatures = join(raiz, 'tests/portfolio/features')

const montadores = {
  curriculo: (doc) => montarCurriculo(doc, perfil),
  'portfolio-resumido': (doc) => montarPortfolioResumido(doc, perfil),
  'relatorio-tecnico': (doc) => montarRelatorioTecnico(doc, perfil),
  'relatorio-qualidade': (doc) => montarRelatorioQualidade(doc, perfil, pastaFeatures),
}

mkdirSync(join(saida, 'pdf'), { recursive: true })
for (const d of perfil.documentos) {
  const { doc, fim } = criarDocumento(join(saida, d.arquivo), { titulo: `${d.titulo} - ${perfil.nome}`, autor: perfil.nome, data: perfil.atualizadoEm })
  montadores[d.id](doc)
  doc.end()
  await fim
  console.log(`Gerado ${join(saida, d.arquivo)}`)
}
if (perfil.pendencias.length) console.warn(`Atenção, dados pendentes (seções omitidas): ${perfil.pendencias.join('; ')}`)
