/**
 * Líneas de salida del terminal: datos, no HTML.
 * La vista (src/scripts/terminal/consola.ts) las convierte en nodos con textContent,
 * así que ningún texto se interpreta nunca como HTML.
 */

export type Linea =
  | { readonly tipo: 'texto' | 'tenue' | 'error' | 'titulo' | 'eco'; readonly texto: string }
  /** href siempre sale de la configuración o del contenido, nunca de lo que escribe el usuario. */
  | { readonly tipo: 'enlace'; readonly texto: string; readonly href: string; readonly externo?: boolean }
  /** Botones que ejecutan un comando (p. ej., las entradas de `ls`). */
  | { readonly tipo: 'opciones'; readonly elementos: readonly { readonly texto: string; readonly comando: string }[] };

export const texto = (t: string): Linea => ({ tipo: 'texto', texto: t });
export const tenue = (t: string): Linea => ({ tipo: 'tenue', texto: t });
export const error = (t: string): Linea => ({ tipo: 'error', texto: t });
export const titulo = (t: string): Linea => ({ tipo: 'titulo', texto: t });
export const enlace = (t: string, href: string, externo = false): Linea =>
  externo ? { tipo: 'enlace', texto: t, href, externo } : { tipo: 'enlace', texto: t, href };
/** Línea en blanco. */
export const vacia = (): Linea => ({ tipo: 'texto', texto: '' });
