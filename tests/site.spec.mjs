// Tests du site public dans un navigateur : accessibilité (axe-core), navigation, langues, sécurité.
// Adapté de tests/site.spec.mjs du site MSB (www.msbytes.com).
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// Pages représentatives de chaque gabarit, en français et en anglais
const PAGES = [
    '/', '/en/', '/boa/', '/en/boa/', '/boa/downloads/', '/en/boa/downloads/', '/documentation/hatching/',
    '/pricing/', '/versions/boa-4_4/', '/blog/2018-11-21-2018/', '/en/blog/2018-11-21-2018/',
    '/tags/', '/tags/forum/', '/en/tags/', '/en/tags/website/', '/legal/', '/en/legal/', '/page-inexistante/',
]
const WIDTHS = { mobile: 375, ordinateur: 1280 }

// Règles WCAG 2.1 niveaux A et AA, et bonnes pratiques d'axe-core
const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']
// Écart hérité du site actuel, désactivé en attendant une décision (rapport de livraison, questions) :
// - heading-order : les contenus Markdown commencent leurs intertitres au niveau 3 (###) sous le titre de page h1.
const EN_ATTENTE = ['heading-order']

for (const [device, width] of Object.entries(WIDTHS)) {
    test.describe(`Accessibilité (${device})`, () => {
        test.use({ viewport: { width, height: 900 } })
        for (const url of PAGES) {
            test(url, async ({ page }) => {
                await page.goto(url)
                const { violations } = await new AxeBuilder({ page }).withTags(RULES).disableRules(EN_ATTENTE).analyze()
                const summary = violations.map((v) => `${v.id} (${v.impact}) : ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`)
                expect(summary, 'alertes axe-core').toEqual([])
            })
        }
    })
}

test.describe('Navigation', () => {
    test('page inconnue : page 404 avec le menu', async ({ page }) => {
        const response = await page.goto('/page-inexistante/')
        expect(response.status()).toBe(404)
        await expect(page.locator('header nav')).toBeVisible()
        await expect(page.locator('main')).toBeVisible()
    })

    test('menu mobile : ouverture et fermeture au clic et au clavier', async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 800 })
        await page.goto('/')
        const burger = page.locator('#navbar-burger')
        const menu = page.locator('#navMenu')
        await expect(burger).toHaveAttribute('aria-expanded', 'false')
        await expect(menu).toBeHidden()
        await burger.click()
        await expect(burger).toHaveAttribute('aria-expanded', 'true')
        await expect(menu).toBeVisible()
        await burger.click()
        await expect(menu).toBeHidden()
        await burger.focus()
        await page.keyboard.press('Enter')
        await expect(menu).toBeVisible()
    })

    test('menu ordinateur : sous-menu ouvert au clavier, page courante signalée', async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 900 })
        await page.goto('/boa/downloads/')
        await expect(page.locator('#navMenu a[aria-current="page"]').first()).toHaveAttribute('href', '/boa/downloads/')
        const parent = page.locator('#navMenu .navbar-start > .has-dropdown').first()
        await parent.locator('> a').focus()
        await expect(parent.locator('.navbar-dropdown')).toBeVisible()
    })

    test('sélecteur de langue : même page dans l\'autre langue', async ({ page }) => {
        await page.goto('/boa/')
        await page.locator('#navMenu a[hreflang="en"]').dispatchEvent('click')
        await expect(page).toHaveURL(/\/en\/boa\/$/)
        await expect(page.locator('html')).toHaveAttribute('lang', 'en')
        await page.locator('#navMenu a[hreflang="fr"]').dispatchEvent('click')
        await expect(page).toHaveURL(/\/boa\/$/)
        await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
    })

    test('sélecteur de langue : mot-clé propre à une langue → liste des mots-clés', async ({ page }) => {
        await page.goto('/tags/site-web/')
        await expect(page.locator('#navMenu a[hreflang="en"]')).toHaveAttribute('href', '/en/tags/')
    })

    test('accueil : nouvelles de la plus récente à la plus ancienne, lien vers la nouvelle', async ({ page }) => {
        await page.goto('/')
        const dates = await page.locator('main article time').evaluateAll((els) => els.map((e) => e.getAttribute('datetime')))
        expect(dates.length).toBeGreaterThan(2)
        expect(dates).toEqual([...dates].sort().reverse())
        const first = page.locator('main article a').first()
        const href = await first.getAttribute('href')
        await first.click()
        await expect(page).toHaveURL(new RegExp(href.replace(/\//g, '\\/') + '$'))
        await expect(page.locator('h1')).toBeVisible()
    })

    test('téléchargements : fichiers servis', async ({ page, request }) => {
        await page.goto('/boa/downloads/')
        const hrefs = await page.locator('main a[href^="/boa/"]').evaluateAll((els) => els.map((e) => e.getAttribute('href')))
        expect(hrefs.length).toBeGreaterThan(5)
        for (const href of hrefs.slice(0, 5)) expect((await request.head(href)).status(), href).toBe(200)
    })
})

test.describe('Sécurité et vie privée', () => {
    test('politique de sécurité du contenu (CSP) : présente et sans violation ; aucun cookie, aucune erreur', async ({ page, context }) => {
        const errors = []
        page.on('console', (msg) => msg.type() === 'error' && errors.push(`${page.url()} : ${msg.text()}`))
        page.on('pageerror', (err) => errors.push(`${page.url()} : ${err.message}`))
        await page.addInitScript(() => {
            window.__cspViolations = []
            document.addEventListener('securitypolicyviolation', (e) => {
                window.__cspViolations.push(`${e.violatedDirective} : ${e.blockedURI || 'inline'}`)
            })
        })
        for (const url of PAGES) {
            await page.goto(url)
            await expect(page.locator('meta[http-equiv="content-security-policy"]'), url).toHaveCount(1)
            await page.waitForLoadState('load')
            expect(await page.evaluate(() => window.__cspViolations), url).toEqual([])
        }
        // Erreur attendue : le statut 404 de la page inexistante
        expect(errors.filter((e) => !/page-inexistante.*404/.test(e))).toEqual([])
        expect(await context.cookies()).toEqual([])
    })
})

test.describe('Lien d\'évitement', () => {
    test('premier élément au clavier, mène à la zone principale', async ({ page }) => {
        await page.goto('/boa/')
        await page.keyboard.press('Tab')
        const skip = page.locator('a.skip-link')
        await expect(skip).toBeFocused()
        await expect(skip).toHaveText('Aller au contenu')
        await expect(skip).toBeInViewport()
        await page.keyboard.press('Enter')
        await expect(page.locator('main#contenu')).toBeFocused()
        await page.goto('/en/boa/')
        await expect(page.locator('a.skip-link')).toHaveText('Skip to content')
    })
})
