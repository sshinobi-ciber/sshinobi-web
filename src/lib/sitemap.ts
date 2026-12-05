/**
 * Qué rutas quedan fuera del sitemap (lógica pura, la usa astro.config.mjs y se prueba
 * con `npm test`). El blog no aparece aquí: sus rutas solo existen si hay entradas
 * publicadas, así que nunca llega al sitemap una página vacía.
 */

export interface EstadoSitemap {
  /** legal.indexable en src/config/legal.ts. */
  readonly legalIndexable: boolean;
  /** "publicar" en src/content/retos.json. */
  readonly retosPublicados: boolean;
}

/**
 * - /404: página de error.
 * - /terminal: indexable, pero es otra forma de ver el mismo contenido.
 * - /aviso-legal y /privacidad mientras estén en preparación.
 * - /retos mientras no se publique.
 */
export function rutasFueraDelSitemap(estado: EstadoSitemap): string[] {
  return [
    '/404',
    '/terminal',
    ...(estado.legalIndexable ? [] : ['/aviso-legal', '/privacidad']),
    ...(estado.retosPublicados ? [] : ['/retos']),
  ];
}

/** Filtro para @astrojs/sitemap: true = la página entra en el sitemap. */
export function filtroSitemap(fuera: readonly string[]): (pagina: string) => boolean {
  const rutas = new Set(fuera);
  return (pagina) => !rutas.has(new URL(pagina).pathname.replace(/\/$/, '') || '/');
}
