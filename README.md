# www.boa-research.com

Site Web du logiciel d'architecture **BoA** (BoA Research SARL) : présentation du logiciel, versions, documentation, téléchargements, tarifs et nouvelles.

Statut : [![Netlify Status](https://api.netlify.com/api/v1/badges/a6dc8d97-908e-47c1-85fa-463f521a9256/deploy-status)](https://app.netlify.com/projects/www-boa-research-com/deploys)

- Site statique généré par **Astro 7** (pages HTML, très peu de JavaScript), styles en **CSS natif** reproduisant la présentation du site d'origine (Gatsby et Bulma, remplacés en décembre 2026).
- Bilingue : français à la racine (`/`), anglais sous `/en/`. Les anciennes adresses `/fr/…` sont redirigées (301) vers la même adresse sans `/fr/`.
- Contenus en Markdown dans `src/content/{fr,en}/` ; fichiers téléchargeables, manuels et images des contenus dans `public/boa/`, publiés tels quels.
- Hébergement **Netlify** : production sur `master`, recette sur `recette`, aperçus des pull requests.
- Aucune mesure d'audience ni cookie.

## Prérequis

| Outil | Version |
|---|---|
| Node.js | 26.x (`nvm install 26 && nvm use 26`) |
| npm | fourni avec Node 26 |
| Git | 2.x |

## Installation

```bash
git clone https://github.com/MostSignificantBytes/www.boa-research.com.git
cd www.boa-research.com
npm ci
```

Toujours installer avec `npm ci` (versions exactes de `package-lock.json`). Le dépôt contient les archives des versions de BoA (environ 500 Mo) : le premier clonage est long.

## Commandes

| Commande | Usage |
|---|---|
| `npm run dev` | Serveur de développement : http://localhost:4321 (FR), /en/ (EN) |
| `npm run build` | Génération de production dans `dist/` (puis `scripts/postbuild.mjs` : sitemap.xml, retrait d'un fichier temporaire vide de BoA 4.3) |
| `npm run preview` | Sert `dist/` : http://localhost:4321 |
| `npm run format` | Formatage du code avec Prettier |
| `npm test` | Après un build : contrôle des fichiers de `dist/` puis tests d'accessibilité, de navigation et de sécurité (Chromium : `npx playwright install chromium` la première fois) |
| `npm run test:visual -- <dist-avant> <dist-après>` | Compare au pixel les pages de deux builds (375, 800, 1 280 px) ; rapport et captures dans `rapport-visuel/` |
| `node scripts/check-redirects.mjs <adresse>` | Après un build : contrôle des redirections et des statuts sur un site déployé (aperçu, recette ou production) |

## Organisation du dépôt

| Chemin | Rôle |
|---|---|
| `astro.config.mjs` | Configuration : site statique, langues, sitemap, politique de sécurité du contenu (CSP), rendu Markdown |
| `src/content.config.js` | Collection des contenus et schéma vérifié au build (`templateKey`, titre, date, mots-clés) |
| `src/content/{fr,en}/` | Contenus Markdown, un dossier par langue ; l'adresse de la page est celle du fichier (`fr/boa/downloads/index.md` → `/boa/downloads/`) |
| `src/pages/[...path].astro` | Génération de toutes les pages et des pages de mot-clé ; `404.astro` : page d'erreur bilingue |
| `src/layouts/Layout.astro` | En-tête HTML (titre, canonical, hreflang, Open Graph, noindex hors production), navigation, pied de page |
| `src/templates/` | Gabarits de page (un par `templateKey`) |
| `src/components/` | Barre de navigation, sélecteur de langue, pied de page |
| `src/data/menus/` | Menus et pied de page en français et en anglais |
| `src/styles/` | Styles : `tokens.css` (couleurs, police), `base.css`, `layout.css`, `navbar.css`, `content.css`, `footer.css` |
| `src/utils/` | Langues, calcul des adresses (`paths.js`), libellés, traitement Markdown (`remark.mjs`) |
| `src/assets/img/` | Logo et drapeaux |
| `public/` | Fichiers publiés tels quels : `boa/` (téléchargements, manuels, images des contenus), icônes, manifeste, robots.txt |
| `scripts/` | Étapes après le build, génération des icônes, contrôles du site construit et des redirections |
| `tests/` | Tests Playwright (`site.spec.mjs` : accessibilité axe WCAG 2.1 AA, navigation, langues, sécurité ; `utils.spec.mjs`), comparaison visuelle (`visual.mjs`), serveur statique de test (`serve.mjs`) |
| `.github/` | Vérifications automatiques des pull requests (`workflows/tests.yml`), Dependabot |
| `netlify.toml` | Build, redirections et en-têtes HTTP Netlify |

## Ajouter une nouvelle

Créer `src/content/fr/blog/AAAA-MM-JJ-<identifiant>.md` et sa traduction `src/content/en/blog/AAAA-MM-JJ-<identifiant>.md` (même nom de fichier), avec l'en-tête :

```yaml
---
templateKey: blog-post
title: Titre
date: 2026-12-15T00:00:00.000Z
description: Résumé
tags:
  - BoA
---
```

Le texte placé avant `<!-- excerpt -->` sert d'extrait sur la page d'accueil.

## Déploiement (Netlify)

- Build : `npm run build`, dossier publié `dist`, Node 26 (`netlify.toml`).
- Circuit : branche de travail `evol/…` → pull request vers `recette` (aperçu Netlify) → recette → pull request `recette` → `master` (production). Aucun commit direct sur `recette` ni sur `master`.
- Vérifications GitHub à chaque pull request vers `recette` ou `master` : « Construction, accessibilité et navigation » (bloquante) et « Comparaison visuelle » (informative : résumé dans l'onglet Checks, captures en artefact).
- Hors production (aperçus, recette), les pages portent une balise `noindex` (variable `CONTEXT` de Netlify).
- Dependabot propose chaque mois une pull request groupée vers `recette` pour les paquets npm et les actions GitHub.

## Licence

MIT (fichier `LICENSE`, hérité du modèle Gatsby de départ).
