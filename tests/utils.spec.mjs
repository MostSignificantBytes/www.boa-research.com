// Fonctions du site testées sans navigateur.
import { test, expect } from '@playwright/test'
import kebabCase from '../src/utils/kebabCase.js'
import { pathOfEntry, tagPath, normalizeLink } from '../src/utils/paths.js'

// Adresses des pages de mot-clé : mêmes résultats que kebabCase de lodash (adresses de production conservées, D7).
test('kebabCase : adresses des mots-clés', () => {
    const cases = {
        BoA: 'bo-a',
        'BoA 4.2': 'bo-a-4-2',
        'BoA 4.4': 'bo-a-4-4',
        'boa-research.com': 'boa-research-com',
        forum: 'forum',
        'site web': 'site-web',
        website: 'website',
        "l'été": 'lete',
        '  ': '',
    }
    for (const [tag, path] of Object.entries(cases)) expect(kebabCase(tag), tag).toBe(path)
})

test('adresses des pages (D1) : français à la racine, anglais sous /en/', () => {
    expect(pathOfEntry('fr/index')).toBe('/')
    expect(pathOfEntry('en/index')).toBe('/en/')
    expect(pathOfEntry('fr/boa/downloads/index')).toBe('/boa/downloads/')
    expect(pathOfEntry('en/blog/2018-11-21-2018')).toBe('/en/blog/2018-11-21-2018/')
    expect(tagPath('fr', 'site web')).toBe('/tags/site-web/')
    expect(tagPath('en', 'BoA 4.3')).toBe('/en/tags/bo-a-4-3/')
})

test('liens internes des contenus (D1) : /fr/ retiré, barre oblique finale, fichiers inchangés', () => {
    const cases = {
        '/fr/contact': '/contact/',
        '/fr/': '/',
        '/fr': '/',
        '/en/pricing': '/en/pricing/',
        '/fr/boa/downloads#demo': '/boa/downloads/#demo',
        '/boa/releases/boa-4.4/20180405/BoA_DEMO.zip': '/boa/releases/boa-4.4/20180405/BoA_DEMO.zip',
        'https://www.boa-research.com/': 'https://www.boa-research.com/',
        '//example.com/x': '//example.com/x',
    }
    for (const [href, expected] of Object.entries(cases)) expect(normalizeLink(href), href).toBe(expected)
})
