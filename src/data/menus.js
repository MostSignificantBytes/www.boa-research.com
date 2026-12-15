// Menus par langue (src/data/menus/<langue>.json, modifiables par le back-office à la livraison 2).
// Les liens y sont notés sans préfixe de langue (« /boa/ ») ; le préfixe est ajouté ici.
import { LANGUAGES, prefix } from '../utils/languages.mjs'
import fr from './menus/fr.json'
import en from './menus/en.json'

const FILES = { fr, en }

const withPrefix = (language, item) => {
    if (!item || item.divider) return item
    const href = !item.link || item.external || !item.link.startsWith('/') ? item.link : prefix(language) + item.link
    return {
        ...item,
        href,
        children: item.children?.map((child) => withPrefix(language, child)),
        title: item.title ? withPrefix(language, item.title) : undefined,
        items: item.items?.map((child) => withPrefix(language, child)),
    }
}

export default Object.fromEntries(
    LANGUAGES.map((language) => {
        const data = FILES[language]
        if (!data) throw new Error(`Menus absents pour la langue « ${language} » (src/data/menus/${language}.json)`)
        return [
            language,
            {
                start: data.start.map((i) => withPrefix(language, i)),
                end: data.end.map((i) => withPrefix(language, i)),
                footer: {
                    columns: data.footer.columns.map((c) => withPrefix(language, c)),
                    links: data.footer.links.map((i) => withPrefix(language, i)),
                    legal: withPrefix(language, data.footer.legal),
                    copyright: data.footer.copyright,
                },
            },
        ]
    })
)
