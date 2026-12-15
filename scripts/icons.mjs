// Production des icônes du site à partir du logo existant (src/assets/img/logoBoA.svg et logoBoAtitre.svg) :
// favicon.ico (16, 32, 48 px), favicon.svg, apple-touch-icon (180 px), icônes du manifeste (192, 512 px,
// et « maskable » avec marge), image de partage Open Graph (1 200 × 630 px).
// À relancer seulement si le logo change : node scripts/icons.mjs (les fichiers produits sont versionnés).
import sharp from 'sharp'
import fs from 'node:fs'

const LOGO = 'src/assets/img/logoBoA.svg'
const TITLE = 'src/assets/img/logoBoAtitre.svg'
const OUT = 'public/img'
fs.mkdirSync(OUT, { recursive: true })
const svg = fs.readFileSync(LOGO)

const square = (size, padding = 0, background = { r: 255, g: 255, b: 255, alpha: 0 }) =>
    sharp(svg, { density: 600 })
        .resize(size - 2 * padding, size - 2 * padding, { fit: 'contain', background })
        .extend({ top: padding, bottom: padding, left: padding, right: padding, background })
        .png()
        .toBuffer()

const WHITE = { r: 255, g: 255, b: 255, alpha: 1 }
fs.copyFileSync(LOGO, `${OUT}/favicon.svg`)
fs.writeFileSync(`${OUT}/apple-touch-icon.png`, await square(180, 14, WHITE))
fs.writeFileSync(`${OUT}/icon-192.png`, await square(192))
fs.writeFileSync(`${OUT}/icon-512.png`, await square(512))
fs.writeFileSync(`${OUT}/icon-maskable-512.png`, await square(512, 80, WHITE))

// favicon.ico : images PNG intégrées (format accepté par tous les navigateurs actuels)
const sizes = [16, 32, 48]
const pngs = await Promise.all(sizes.map((s) => square(s)))
const header = Buffer.alloc(6 + 16 * sizes.length)
header.writeUInt16LE(0, 0)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(sizes.length, 4)
let offset = header.length
sizes.forEach((s, i) => {
    const e = 6 + 16 * i
    header.writeUInt8(s, e)
    header.writeUInt8(s, e + 1)
    header.writeUInt16LE(1, e + 4)
    header.writeUInt16LE(32, e + 6)
    header.writeUInt32LE(pngs[i].length, e + 8)
    header.writeUInt32LE(offset, e + 12)
    offset += pngs[i].length
})
fs.writeFileSync('public/favicon.ico', Buffer.concat([header, ...pngs]))

// Image de partage : logo avec titre, centré sur fond blanc
const title = await sharp(fs.readFileSync(TITLE), { density: 600 }).resize(900, 420, { fit: 'inside' }).png().toBuffer()
await sharp({ create: { width: 1200, height: 630, channels: 4, background: WHITE } })
    .composite([{ input: title, gravity: 'center' }])
    .png()
    .toFile(`${OUT}/og-image.png`)
console.log('icônes produites dans public/ et public/img/')
