// Étapes après « astro build » :
// 1. plan du site publié aussi sous /sitemap.xml (adresse actuelle, déclarée dans robots.txt et la Search Console) ;
// 2. fichier vide parasite des archives retiré du site publié (anomalie A13) ; il reste dans le dépôt (D3).
import fs from 'node:fs'
import path from 'node:path'

const DIST = 'dist'
fs.copyFileSync(path.join(DIST, 'sitemap-index.xml'), path.join(DIST, 'sitemap.xml'))
fs.rmSync(path.join(DIST, 'boa/releases/boa-4.3/20120630/TEDEVTemporaryFile1247853912Zx'), { force: true })
console.log('postbuild : sitemap.xml copié, fichier parasite retiré')
