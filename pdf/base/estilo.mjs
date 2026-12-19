// Peças comuns dos documentos: página A4, fonte padrão do PDF (Helvetica, sem embutir fonte,
// o que mantém o texto selecionável e legível por sistemas ATS) e blocos de título e lista.
import PDFDocument from 'pdfkit'
import { createWriteStream } from 'node:fs'

const COR = { texto: '#1a1a1a', suave: '#555555', destaque: '#1d4ed8' }

export function criarDocumento(arquivo, { titulo, autor, data }) {
  const doc = new PDFDocument({
    size: 'A4', margin: 56, compress: false, // sem compressão: o texto fica visível e a saída é estável
    info: { Title: titulo, Author: autor, CreationDate: new Date(`${data}T12:00:00Z`), ModDate: new Date(`${data}T12:00:00Z`), Producer: 'pdfkit' },
    lang: 'pt-BR', displayTitle: true,
  })
  const fim = new Promise((ok, erro) => { const s = createWriteStream(arquivo); doc.pipe(s); s.on('finish', ok); s.on('error', erro) })
  return { doc, fim }
}

export function titulo(doc, texto) { doc.font('Helvetica-Bold').fontSize(20).fillColor(COR.texto).text(texto).moveDown(0.2) }
export function subtitulo(doc, texto) { doc.font('Helvetica').fontSize(11).fillColor(COR.suave).text(texto).moveDown(0.8) }
export function secao(doc, texto) {
  doc.moveDown(0.6).font('Helvetica-Bold').fontSize(12).fillColor(COR.destaque).text(texto.toUpperCase())
  doc.moveTo(doc.x, doc.y + 1).lineTo(doc.page.width - 56, doc.y + 1).strokeColor('#cccccc').lineWidth(0.5).stroke()
  doc.moveDown(0.5).fillColor(COR.texto)
}
export function paragrafo(doc, texto) { doc.font('Helvetica').fontSize(10.5).fillColor(COR.texto).text(texto, { lineGap: 2 }).moveDown(0.4) }
export function negrito(doc, texto) { doc.font('Helvetica-Bold').fontSize(10.5).fillColor(COR.texto).text(texto, { lineGap: 2 }) }
export function marcadores(doc, itens) {
  doc.font('Helvetica').fontSize(10.5).fillColor(COR.texto)
  for (const i of itens) doc.text(`- ${i}`, { indent: 8, lineGap: 2 })
  doc.moveDown(0.3)
}
