// Gera os ícones do site a partir do robô (docs/img/mascote.webp). Uso: npm run favicons:gerar
// Saídas em docs/: favicon.ico (16/32/48), favicon.png, favicon.svg (com animação discreta),
// apple-touch-icon.png (iOS), icon-192.png, icon-512.png, icon-maskable-512.png (Android) e site.webmanifest.
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const docs = fileURLToPath(new URL('../docs/', import.meta.url))
const origem = join(docs, 'img/mascote.webp')
const FUNDO = { r: 5, g: 7, b: 13, alpha: 1 } // --fundo do design system (#05070d)

// Robô centralizado, ocupando "proporcao" do lado; "fundo" opcional (iOS e ícones maskable não aceitam transparência).
async function icone(lado, { proporcao = 1, fundo } = {}) {
  const miolo = Math.round(lado * proporcao)
  const robo = await sharp(origem).resize(miolo, miolo, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer()
  const base = sharp({ create: { width: lado, height: lado, channels: 4, background: fundo ?? { r: 0, g: 0, b: 0, alpha: 0 } } })
  return base.composite([{ input: robo, gravity: 'centre' }]).png().toBuffer()
}

// ICO pode guardar PNG dentro: cabeçalho de 6 bytes + 16 por imagem, depois os PNGs.
function montarIco(imagens) {
  const cabecalho = Buffer.alloc(6); cabecalho.writeUInt16LE(1, 2); cabecalho.writeUInt16LE(imagens.length, 4)
  let deslocamento = 6 + 16 * imagens.length
  const entradas = imagens.map(({ lado, png }) => {
    const e = Buffer.alloc(16)
    e.writeUInt8(lado, 0); e.writeUInt8(lado, 1); e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6)
    e.writeUInt32LE(png.length, 8); e.writeUInt32LE(deslocamento, 12)
    deslocamento += png.length
    return e
  })
  return Buffer.concat([cabecalho, ...entradas, ...imagens.map((i) => i.png)])
}

const ico = await Promise.all([16, 32, 48].map(async (lado) => ({ lado, png: await icone(lado) })))
writeFileSync(join(docs, 'favicon.ico'), montarIco(ico))
writeFileSync(join(docs, 'favicon.png'), await icone(48))
writeFileSync(join(docs, 'apple-touch-icon.png'), await icone(180, { proporcao: 0.8, fundo: FUNDO }))
writeFileSync(join(docs, 'icon-192.png'), await icone(192))
writeFileSync(join(docs, 'icon-512.png'), await icone(512))
writeFileSync(join(docs, 'icon-maskable-512.png'), await icone(512, { proporcao: 0.6, fundo: FUNDO })) // zona segura de 80% para máscaras circulares

// SVG: o robô embutido (sem requisição externa) com um flutuar de 1,5 px. A animação só roda em navegadores
// que animam favicons SVG e só quando a pessoa NÃO pediu movimento reduzido; senão aparece parado.
const robo128 = (await sharp(origem).resize(128, 128).png().toBuffer()).toString('base64')
writeFileSync(join(docs, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <style>
    .robo{transform-origin:32px 32px}
    @media (prefers-reduced-motion:no-preference){.robo{animation:flutuar 4s ease-in-out infinite}}
    @keyframes flutuar{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.5px)}}
  </style>
  <image class="robo" href="data:image/png;base64,${robo128}" x="2" y="2" width="60" height="60"/>
</svg>
`)

writeFileSync(join(docs, 'site.webmanifest'), JSON.stringify({
  name: 'Ana Paula Lysyk, QA Engineer', short_name: 'Ana Lysyk', lang: 'pt-BR', start_url: './index.html', scope: './',
  display: 'standalone', background_color: '#05070d', theme_color: '#05070d',
  icons: [
    { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 2) + '\n')
console.log('Ícones gerados em docs/')
