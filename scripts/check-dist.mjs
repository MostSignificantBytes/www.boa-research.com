// Contrôles du site construit (dist/), sans navigateur : lancé par « npm test » et à chaque pull request.
// Adapté de scripts/check-dist.mjs du site MSB (www.msbytes.com).
// - chaque page a une langue, un titre, une adresse canonique, une zone principale et un seul titre h1 ;
// - chaque lien, image ou fichier interne mène à un fichier publié (pas de lien cassé) ;
// - fichiers techniques présents (plan du site, robots.txt, manifeste, icônes) ;
// - le plan du site liste toutes les pages publiées, et seulement elles ;
// - aucune mesure d'audience (Google Analytics, Google Tag Manager, décision D4) ni ressource de l'ancien CDN ;
// - fichiers de public/boa/ publiés à l'identique, sauf le fichier temporaire vide de BoA 4.3.
import fs from 'node:fs'
import path from 'node:path'

const DIST = 'dist'
const SITE = 'https://www.boa-research.com'
const errors = []
const fail = (msg) => errors.push(msg)

const all = fs.readdirSync(DIST, { recursive: true }).map((f) => path.join(DIST, f))
const pages = all.filter((f) => f.endsWith('.html'))

const exists = (urlPath) => {
    const file = path.join(DIST, decodeURIComponent(urlPath))
    if (!fs.existsSync(file)) return false
    return fs.statSync(file).isDirectory() ? fs.existsSync(path.join(file, 'index.html')) : true
}

const pageUrl = (file) => '/' + path.relative(DIST, file).replace(/\\/g, '/').replace(/index\.html$/, '')

let links = 0
for (const file of pages) {
    const url = pageUrl(file)
    const html = fs.readFileSync(file, 'utf8')
    if (!/<html lang="(fr|en)"/.test(html)) fail(`${url} : attribut lang absent ou inattendu`)
    if (!/<title>[^<]+<\/title>/.test(html)) fail(`${url} : titre absent`)
    // Le site de production ne doit jamais être exclu des moteurs de recherche (noindex réservé à la recette et aux aperçus)
    const production = !process.env.CONTEXT || process.env.CONTEXT === 'production'
    const noindex = /<meta name="robots" content="[^"]*noindex/.test(html)
    if (production && noindex && !url.startsWith('/404')) fail(`${url} : balise noindex dans un build de production`)
    if (!production && !noindex) fail(`${url} : balise noindex absente hors production`)
    if (/chrome-extension:|moz-extension:/.test(html)) fail(`${url} : référence à une extension de navigateur`)
    if (/googletagmanager|google-analytics|gtag\(|GTM-WP7BBXN|UA-133486167/.test(html)) fail(`${url} : mesure d'audience Google encore présente (D4)`)
    if (/cloudfront\.net/.test(html)) fail(`${url} : ressource servie par l'ancien CDN (cloudfront.net)`)
    if (!/<main[\s>]/.test(html)) fail(`${url} : zone principale <main> absente`)
    const h1 = (html.match(/<h1[\s>]/g) || []).length
    if (h1 !== 1) fail(`${url} : ${h1} titres h1 (1 attendu)`)
    if (!url.startsWith('/404') && !html.includes(`<link rel="canonical" href="${SITE}${url}"`)) fail(`${url} : adresse canonique absente ou fausse`)

    for (const [, attr, value] of html.matchAll(/\s(href|src|srcset)="([^"]+)"/g)) {
        for (const candidate of attr === 'srcset' ? value.split(',').map((s) => s.trim().split(/\s+/)[0]) : [value]) {
            if (!candidate.startsWith('/') || candidate.startsWith('//')) continue
            links++
            const target = candidate.split('#')[0].split('?')[0]
            if (target && !exists(target)) fail(`${url} : lien interne cassé ${candidate}`)
        }
    }
}

for (const f of ['sitemap.xml', 'sitemap-0.xml', 'robots.txt', 'manifest.webmanifest', '404.html', 'favicon.ico',
    'img/favicon.svg', 'img/apple-touch-icon.png', 'img/og-image.png']) {
    if (!fs.existsSync(path.join(DIST, f))) fail(`fichier absent : ${f}`)
}

// Manifeste : chaque icône déclarée existe, et les usages « any » et « maskable » sont déclarés séparément
const manifest = JSON.parse(fs.readFileSync(path.join(DIST, 'manifest.webmanifest'), 'utf8'))
for (const icon of manifest.icons) {
    if (!fs.existsSync(path.join(DIST, icon.src))) fail(`manifeste : icône absente ${icon.src}`)
    if (/\s/.test(icon.purpose || '')) fail(`manifeste : usages combinés « ${icon.purpose} » pour ${icon.src}`)
}

// Plan du site : toutes les pages publiées (hors 404) et seulement elles
const sitemap = fs.readFileSync(path.join(DIST, 'sitemap-0.xml'), 'utf8')
const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, ''))
const published = pages.map(pageUrl).filter((u) => !u.startsWith('/404'))
for (const u of published) if (!listed.includes(u)) fail(`plan du site : ${u} absent`)
for (const u of listed) if (!published.includes(u)) fail(`plan du site : ${u} ne correspond à aucune page`)

// Fichiers téléchargeables (public/boa/) : publiés à l'identique (même taille), sauf le fichier temporaire vide
// de BoA 4.3, conservé dans le dépôt (D3) mais retiré du site par scripts/postbuild.mjs
const TEMPORAIRE = 'boa/releases/boa-4.3/20120630/TEDEVTemporaryFile1247853912Zx'
let files = 0
for (const f of fs.readdirSync(path.join('public', 'boa'), { recursive: true })) {
    const rel = path.join('boa', f)
    const src = path.join('public', rel)
    if (fs.statSync(src).isDirectory()) continue
    const out = path.join(DIST, rel)
    if (rel.replace(/\\/g, '/') === TEMPORAIRE) {
        if (fs.existsSync(out)) fail(`fichier temporaire publié : ${TEMPORAIRE}`)
        continue
    }
    files++
    if (!fs.existsSync(out)) fail(`fichier absent : ${rel}`)
    else if (fs.statSync(out).size !== fs.statSync(src).size) fail(`fichier modifié à la publication : ${rel}`)
}

console.log(`${pages.length} pages, ${links} liens internes, ${listed.length} adresses dans le plan du site, ${files} fichiers sous /boa/`)
if (errors.length) {
    console.error(errors.map((e) => '✗ ' + e).join('\n'))
    console.error(`${errors.length} erreur(s)`)
    process.exit(1)
}
console.log('✓ site construit conforme')
