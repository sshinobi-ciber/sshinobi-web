/**
 * Enlaces del menú que se muestran de verdad: los de src/config/site.ts menos
 * las páginas que aún no están publicadas.
 */
import { site, type EnlaceNav } from '../config/site';
import { retos } from './retos';

/** Rutas ocultas mientras no se publiquen. */
const rutasOcultas = new Set<string>([...(retos.publicar ? [] : ['/retos'])]);

export const navegacionVisible: EnlaceNav[] = site.navegacion.filter((enlace) => !rutasOcultas.has(enlace.href));
