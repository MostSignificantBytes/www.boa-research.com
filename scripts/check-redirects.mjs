// Contrôle des redirections sur un site déployé (aperçu Netlify, recette ou production) : node scripts/check-redirects.mjs <adresse>
// Les anciennes adresses (/fr/…, /fr/products/, /en/products/) mènent en une seule redirection 301 à la nouvelle
// adresse (D1, D6), avec ou sans « / » final, qui répond 200. Les pages publiées répondent 200 sans redirection.
// Netlify applique les redirections de netlify.toml : ce contrôle ne peut pas se faire sur dist/ en local.
import fs from 'node:fs'
import path from 'node:path'

const base = (process.argv[2] || '').replace(/\/$/, '')
if (!base) {
    console.error('Usage : node scripts/check-redirects.mjs <adresse du site, par exemple https://recette--<site>.netlify.app>')
    process.exit(2)
}
const DIST = 'dist'
const pages = fs.readdirSync(DIST, { recursive: true })
    .filter((f) => f.endsWith('index.html'))
    .map((f) => '/' + f.replace(/\\/g, '/').replace(/index\.html$/, ''))
    .filter((p) => p !== '/404/')
const errors = []
const get = (url) => fetch(base + url, { redirect: 'manual' })

const cases = [['/fr/', '/'], ['/fr', '/'], ['/fr/products/', '/'], ['/en/products/', '/en/']]
for (const p of pages) if (!p.startsWith('/en/') && p !== '/') cases.push(['/fr' + p, p], ['/fr' + p.slice(0, -1), p])

for (const p of pages) {
    const res = await get(p)
    if (res.status !== 200) errors.push(`${p} : statut ${res.status} (200 attendu)`)
}
for (const [from, to] of cases) {
    const res = await get(from)
    const location = res.headers.get('location')?.replace(base, '')
    if (res.status !== 301) errors.push(`${from} : statut ${res.status} (301 attendu)`)
    // « /fr/boa » mène à « /boa » (règle /fr/* → /:splat), que Netlify sert directement (200, adresse canonique /boa/)
    else if (location !== to && location + '/' !== to) errors.push(`${from} : redirigé vers ${location} (${to} attendu)`)
    else if ((await get(location)).status !== 200) errors.push(`${from} : la cible ${location} ne répond pas 200`)
}
const notFound = await get('/page-inexistante/')
if (notFound.status !== 404) errors.push(`/page-inexistante/ : statut ${notFound.status} (404 attendu)`)

console.log(`${pages.length} pages, ${cases.length} redirections contrôlées sur ${base}`)
if (errors.length) {
    console.error(errors.map((e) => '✗ ' + e).join('\n'))
    process.exit(1)
}
console.log('✓ redirections conformes')
