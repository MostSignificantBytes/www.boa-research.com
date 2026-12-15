// Configuration Astro du site www.boa-research.com : site statique, français à la racine, anglais sous /en/.
import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'
import { unified } from '@astrojs/markdown-remark'
import { remarkExcerpt, remarkInternalLinks, remarkImagePaths } from './src/utils/remark.mjs'
import { LANGUAGES, DEFAULT_LANGUAGE } from './src/utils/languages.mjs'

export default defineConfig({
    site: 'https://www.boa-research.com',
    output: 'static',
    // Adresses terminées par « / » (dossier/index.html), comme sous Gatsby
    trailingSlash: 'always',
    build: { format: 'directory' },
    // Styles des composants limités par une classe (.astro-xxxx)
    scopedStyleStrategy: 'class',
    // Liste des langues centralisée (src/utils/languages.mjs) ; les adresses sont calculées par src/utils/paths.js
    i18n: {
        locales: LANGUAGES,
        defaultLocale: DEFAULT_LANGUAGE,
        routing: { prefixDefaultLocale: false },
    },
    // Politique de sécurité du contenu (CSP) : balise <meta> ajoutée à chaque page par Astro, avec les empreintes
    // (sha256) des scripts et styles qu'il produit. Aucun service extérieur. app.netlify.com : barre d'outils
    // ajoutée par Netlify aux aperçus et à la recette.
    security: {
        csp: {
            directives: [
                "default-src 'self'",
                "img-src 'self' data:",
                "font-src 'self'",
                "connect-src 'self'",
                'frame-src https://app.netlify.com',
                "form-action 'self'",
                "base-uri 'self'",
                "object-src 'none'",
            ],
            scriptDirective: { resources: ["'self'"] },
            styleDirective: { resources: ["'self'", { resource: "'unsafe-inline'", kind: 'attribute' }] },
        },
    },
    integrations: [
        sitemap({
            // Pages hors navigation exclues (404)
            filter: (page) => !/\/404\/$/.test(page),
            i18n: { defaultLocale: 'fr', locales: { fr: 'fr', en: 'en' } },
        }),
    ],
    markdown: {
        // Rendu Markdown par remark/rehype (comme gatsby-transformer-remark) : pas de typographie automatique
        // (guillemets, tirets), pas de coloration syntaxique.
        processor: unified({
            gfm: true,
            smartypants: false,
            remarkPlugins: [remarkExcerpt, remarkInternalLinks, remarkImagePaths],
        }),
        syntaxHighlight: false,
    },
})
