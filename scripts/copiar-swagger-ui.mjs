// Copia os arquivos do Swagger UI (swagger-ui-dist, Apache-2.0) para docs/swagger/vendor/.
// O site não faz requisições a CDNs, então o Swagger UI é servido junto com o portfólio. Uso: npm run swagger:copiar
import { copyFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const origem = fileURLToPath(new URL('../node_modules/swagger-ui-dist/', import.meta.url))
const destino = fileURLToPath(new URL('../docs/swagger/vendor/', import.meta.url))
mkdirSync(destino, { recursive: true })
for (const arquivo of ['swagger-ui.css', 'swagger-ui-bundle.js', 'LICENSE', 'NOTICE']) copyFileSync(join(origem, arquivo), join(destino, arquivo))
console.log('Swagger UI copiado para docs/swagger/vendor/')
