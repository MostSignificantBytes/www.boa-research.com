// Fonctions communes aux gabarits.
import { getCollection } from 'astro:content'
import { languageOfEntry, pathOfEntry } from './paths.js'

export const SITE_URL = 'https://www.boa-research.com'
export const SITE_NAME = 'BoA'

// Toutes les pages de contenu, avec leur langue et leur adresse.
let cache
export const getPages = async () => {
    if (!cache) {
        const entries = await getCollection('pages')
        cache = entries.map((entry) => ({ ...entry, language: languageOfEntry(entry.id), path: pathOfEntry(entry.id) }))
    }
    return cache
}

export const getHome = async (language) => (await getPages()).find((p) => p.language === language && p.data.templateKey === 'index-page')

// Nouvelles d'une langue, de la plus récente à la plus ancienne.
export const getPosts = async (language) =>
    (await getPages())
        .filter((page) => page.data.templateKey === 'blog-post' && page.language === language)
        .sort((a, b) => (b.data.date?.getTime() ?? 0) - (a.data.date?.getTime() ?? 0))

// Dates affichées comme sous Gatsby (« DD MMMM YYYY » en français, « MMMM DD, YYYY » en anglais) :
// « 08 décembre 2016 », « December 08, 2016 » (UTC).
const MONTHS = {
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
}
export const formatDate = (date, language) => {
    if (!date) return ''
    const d = String(date.getUTCDate()).padStart(2, '0')
    const m = date.getUTCMonth()
    const y = date.getUTCFullYear()
    return language === 'fr' ? `${d} ${MONTHS.fr[m]} ${y}` : `${MONTHS.en[m]} ${d}, ${y}`
}
