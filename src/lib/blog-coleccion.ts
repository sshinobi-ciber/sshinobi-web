/**
 * Acceso a la colección del blog (solo en el build: usa `astro:content`).
 * La lógica pura está en src/lib/blog.ts.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { SLUG, fechaIso, minutosLectura, publicadas, visibles, type EntradaTerminal } from './blog';

export type Entrada = CollectionEntry<'blog'>;

async function todas(): Promise<Entrada[]> {
  const entradas = await getCollection('blog');
  for (const { id } of entradas) {
    if (!SLUG.test(id)) throw new Error(`src/content/blog: «${id}» no vale como nombre de archivo. Usa minúsculas, números y guiones (p. ej. mi-entrada.md).`);
  }
  return entradas;
}

/** Entradas con página: en producción, solo las publicadas; en desarrollo, también los borradores. */
export async function entradasVisibles(): Promise<Entrada[]> {
  return visibles(await todas(), import.meta.env.PROD);
}

/** Entradas publicadas (sin borradores) en cualquier entorno: menú, pie, RSS y terminal. */
export async function entradasPublicadas(): Promise<Entrada[]> {
  return publicadas(await todas());
}

export async function hayBlogPublicado(): Promise<boolean> {
  return (await entradasPublicadas()).length > 0;
}

export function minutos(entrada: Entrada): number {
  return minutosLectura(entrada.body ?? '');
}

/** Ficha de cada entrada publicada para el modo terminal (sin el artículo). */
export async function entradasParaTerminal(): Promise<EntradaTerminal[]> {
  return (await entradasPublicadas()).map((e) => ({
    slug: e.id,
    titulo: e.data.title,
    descripcion: e.data.description,
    fecha: fechaIso(e.data.date),
    etiquetas: e.data.tags,
    minutos: minutos(e),
  }));
}
