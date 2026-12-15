// Textes fixes de l'interface, par langue (hors contenus de src/content et menus de src/data/menus).
// Les textes français marqués « nouveau » sont apparus avec la migration (pages de mots-clés et 404 traduites).
export default {
    fr: {
        skip: 'Aller au contenu',
        menu: 'Menu',
        languages: { fr: 'Français', en: 'English' },
        tags: 'Mots-clés', // nouveau (« Tags »)
        tagHeader: (count, tag) => `${count} nouvelle${count > 1 ? 's' : ''} avec le mot-clé « ${tag} »`, // nouveau
        allTags: 'Voir tous les mots-clés', // nouveau
        notFoundTitle: 'Page introuvable', // nouveau
        notFoundText: "La page demandée n'existe pas ou a été déplacée.", // nouveau
        notFoundLink: "Retour à l'accueil", // nouveau
        home: 'Accueil',
    },
    en: {
        skip: 'Skip to content',
        menu: 'Menu',
        languages: { fr: 'Français', en: 'English' },
        tags: 'Tags',
        tagHeader: (count, tag) => `${count} post${count === 1 ? '' : 's'} tagged with “${tag}”`,
        allTags: 'Browse all tags',
        notFoundTitle: 'Page not found',
        notFoundText: 'The requested page does not exist or has been moved.',
        notFoundLink: 'Back to the home page',
        home: 'Home',
    },
}
