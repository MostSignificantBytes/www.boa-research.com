// Contenus du site : fichiers Markdown de src/content/<langue>/ (langue déduite du dossier).
// Le schéma est vérifié à la construction : un fichier invalide l'arrête avec un message explicite.
import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

export const TEMPLATES = ['index-page', 'about-page', 'blog-post', 'tags-page', 'legal-page']

const pages = defineCollection({
    // Identifiant = chemin du fichier sans extension (ex. « fr/blog/2018-11-21-2018 », « en/boa/index »)
    loader: glob({
        pattern: '**/*.md',
        base: './src/content',
        generateId: ({ entry }) => entry.replace(/\.md$/, ''),
    }),
    schema: z.looseObject({
        templateKey: z.enum(TEMPLATES, { error: 'champ « templateKey » absent ou inconnu' }),
        title: z.string({ error: 'champ « title » absent' }),
        date: z.coerce.date().optional(),
        // « description: » sans valeur dans les nouvelles : null accepté
        description: z.string().nullish(),
        tags: z.array(z.string()).optional(),
    }),
})

export const collections = { pages }
