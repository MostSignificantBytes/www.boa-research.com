// Extensions remark appliquées au Markdown des contenus.
import path from 'node:path'
import { normalizeLink } from './paths.js'

const PUBLIC_DIR = path.resolve('public')
const SPACE_NODES = new Set(['paragraph', 'heading', 'tableCell', 'break', 'listItem'])
const SEPARATOR = /^<!--\s*excerpt\s*-->$/

// Parcours en profondeur (ordre du document) ; `enter` renvoie false pour arrêter.
const walk = (node, enter) => {
    if (enter(node) === false) return false
    for (const child of node.children || []) {
        if (walk(child, enter) === false) return false
    }
    return true
}

// « prune » de underscore.string, utilisé par Gatsby : coupe sans laisser de mot tronqué.
export const prune = (str, length, pruneStr = '…') => {
    if (str.length <= length) return str
    const tmpl = (c) => (c.toUpperCase() !== c.toLowerCase() ? 'A' : ' ')
    let template = str.slice(0, length + 1).replace(/.(?=\W*\w*$)/g, tmpl)
    if (template.slice(template.length - 2).match(/\w\w/)) template = template.replace(/\s*\S+$/, '')
    else template = template.slice(0, template.length - 1).trimEnd()
    return (template + pruneStr).length > str.length ? str : str.slice(0, template.length) + pruneStr
}

// Extrait des nouvelles, comme gatsby-transformer-remark (excerpt_separator « <!-- excerpt --> ») :
// texte brut placé avant le séparateur s'il existe, sinon 400 premiers caractères.
// Exposé dans remarkPluginFrontmatter.excerpt.
export function remarkExcerpt() {
    return (tree, file) => {
        const parts = []
        let separated = false
        walk(tree, (node) => {
            if (node.type === 'html' && SEPARATOR.test(node.value.trim())) {
                separated = true
                return false
            }
            if (node.type === 'html') {
                // Séparateur dans un paragraphe (« Nouvelles en 2018\n<!-- excerpt --> ») : texte qui le précède
                const index = node.value.search(/<!--\s*excerpt\s*-->/)
                if (index >= 0) {
                    parts.push(node.value.slice(0, index))
                    separated = true
                    return false
                }
            }
            if (node.type === 'text' || node.type === 'inlineCode') parts.push(node.value)
            else if (SPACE_NODES.has(node.type)) parts.push(' ')
        })
        const text = parts.join('').replace(/^\s+/, '')
        file.data.astro ??= {}
        file.data.astro.frontmatter ??= {}
        file.data.astro.frontmatter.excerpt = separated ? text : prune(text.trim(), 400, '…')
    }
}

// Liens internes vers les nouvelles adresses (D1, sans modifier les textes) : « /fr/contact » → « /contact/ ».
export function remarkInternalLinks() {
    return (tree) => {
        walk(tree, (node) => {
            if ((node.type === 'link' || node.type === 'definition') && node.url) node.url = normalizeLink(node.url)
        })
    }
}

// Images des pages (« /boa/img/… », servies telles quelles depuis public/) : rattachées au fichier de public/
// pour être optimisées par Astro (astro:assets : AVIF, WebP, plusieurs largeurs). L'adresse d'origine reste servie.
export function remarkImagePaths() {
    return (tree, file) => {
        const source = file.path || (file.history && file.history[0])
        if (!source) return
        walk(tree, (node) => {
            if (node.type === 'image' && node.url && node.url.startsWith('/boa/img/')) {
                const target = path.join(PUBLIC_DIR, decodeURIComponent(node.url))
                let relative = path.relative(path.dirname(source), target).split(path.sep).join('/')
                if (!relative.startsWith('.')) relative = './' + relative
                node.url = relative
            }
        })
    }
}
