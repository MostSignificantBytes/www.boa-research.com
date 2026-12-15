// Langues du site, dans un seul fichier. Pour ajouter une langue : l'ajouter ici, créer
// src/content/<langue>/, compléter src/data/site.js (menus, accueil) et src/utils/labels.js.
export const LANGUAGES = ['fr', 'en']
export const DEFAULT_LANGUAGE = 'fr'

// Préfixe des adresses d'une langue : '' pour le français (racine), '/en' pour l'anglais.
export const prefix = (language) => (language === DEFAULT_LANGUAGE ? '' : '/' + language)

// Langue d'une adresse (« /en/boa/ » → en ; « /boa/ » → fr).
export const languageOfPath = (path) => {
    const first = path.split('/')[1]
    return LANGUAGES.includes(first) && first !== DEFAULT_LANGUAGE ? first : DEFAULT_LANGUAGE
}

// Adresse sans préfixe de langue (« /en/boa/ » → « /boa/ »).
export const unprefixed = (path) => {
    const language = languageOfPath(path)
    return language === DEFAULT_LANGUAGE ? path : path.slice(language.length + 1)
}
