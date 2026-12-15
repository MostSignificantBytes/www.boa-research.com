// Calcul centralisé des adresses : à partir de l'emplacement du fichier de contenu.
// fr/index → « / » ; fr/boa/downloads/index → « /boa/downloads/ » ; en/blog/2018-11-21-2018 → « /en/blog/2018-11-21-2018/ ».
import { LANGUAGES, prefix } from './languages.mjs'
import kebabCase from './kebabCase.js'

export const languageOfEntry = (id) => {
    const language = id.split('/')[0]
    if (!LANGUAGES.includes(language)) {
        throw new Error(`Fichier de contenu hors d'un dossier de langue (${LANGUAGES.join(', ')}) : src/content/${id}.md`)
    }
    return language
}

export const pathOfEntry = (id) => {
    const parts = id.split('/')
    const language = parts.shift()
    if (parts[parts.length - 1] === 'index') parts.pop()
    return prefix(language) + '/' + parts.map((p) => p + '/').join('')
}

// Pages de mots-clés par langue (D7) : /tags/<mot-clé>/ en français, /en/tags/<mot-clé>/ en anglais.
// kebabCase reproduit celui de lodash 4.17 : les adresses françaises actuelles sont conservées.
export const tagsPath = (language) => prefix(language) + '/tags/'
export const tagPath = (language, tag) => tagsPath(language) + kebabCase(tag) + '/'

// Lien interne d'un contenu ou d'un menu vers sa nouvelle adresse (D1) : « /fr/contact » → « /contact/ »,
// « /en/pricing » → « /en/pricing/ ». Les fichiers (extension) et les adresses externes sont inchangés.
export const normalizeLink = (href) => {
    if (!href || !href.startsWith('/') || href.startsWith('//')) return href
    const match = href.match(/^([^?#]*)(.*)$/)
    let [, path, rest] = match
    if (/\.[a-z0-9]+$/i.test(path)) return href
    if (path === '/fr' || path === '/fr/') path = '/'
    else if (path.startsWith('/fr/')) path = path.slice(3)
    if (!path.endsWith('/')) path += '/'
    return path + rest
}
