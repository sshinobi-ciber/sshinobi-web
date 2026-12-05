/**
 * Colecciones de contenido de Astro. De momento, solo el blog (src/content/blog/*.md).
 * El esquema se valida en cada build: si falta un campo, sobra uno o tiene otro
 * formato, el build falla y dice qué entrada y qué campo es.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { ETIQUETA, LARGO_MAXIMO_DESCRIPCION, LARGO_MAXIMO_TITULO } from './lib/blog';

const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: z.strictObject({
    /** Título (h1 y <title>). */
    title: z.string().trim().min(1).max(LARGO_MAXIMO_TITULO),
    /** Resumen: meta description, listado del blog y RSS. */
    description: z.string().trim().min(1).max(LARGO_MAXIMO_DESCRIPCION),
    /** Fecha de publicación, AAAA-MM-DD. */
    date: z.coerce.date(),
    /** Etiquetas en minúsculas y con guiones. */
    tags: z.array(z.string().regex(ETIQUETA, 'minúsculas, números y guiones')).max(8).default([]),
    /** true = borrador: no se publica en producción. */
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
