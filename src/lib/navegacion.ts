/**
 * Enlaces del menú que se muestran de verdad: los de src/config/site.ts menos las
 * páginas que aún no están publicadas. Es una función pura (la usan la cabecera en el
 * build y el modo terminal en el navegador) y se prueba con `npm test`.
 */
import type { EnlaceNav } from '../config/site.ts';

/** Qué secciones opcionales están publicadas. */
export interface Publicacion {
  /** "publicar" en src/content/retos.json. */
  readonly retos: boolean;
  /** Hay al menos una entrada del blog sin `draft`. */
  readonly blog: boolean;
}

/** Ruta de cada sección opcional. */
export const RUTAS_OPCIONALES = { retos: '/retos', blog: '/blog' } as const;

export function filtrarNavegacion(enlaces: readonly EnlaceNav[], publicacion: Publicacion): EnlaceNav[] {
  const ocultas = new Set<string>();
  if (!publicacion.retos) ocultas.add(RUTAS_OPCIONALES.retos);
  if (!publicacion.blog) ocultas.add(RUTAS_OPCIONALES.blog);
  return enlaces.filter((enlace) => !ocultas.has(enlace.href));
}
