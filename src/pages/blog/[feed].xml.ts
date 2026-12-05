/**
 * /blog/rss.xml: feed RSS 2.0 con las entradas publicadas (nunca borradores).
 * Si no hay ninguna, no se genera. Sin dependencias: ver generarRss en src/lib/blog.ts.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { site } from '../../config/site';
import { entradasPublicadas } from '../../lib/blog-coleccion';
import { generarRss } from '../../lib/blog';
import { rss } from '../../content/blog';

export const getStaticPaths = (async () => ((await entradasPublicadas()).length > 0 ? [{ params: { feed: 'rss' } }] : [])) satisfies GetStaticPaths;

export const GET: APIRoute = async () => {
  const entradas = await entradasPublicadas();
  const xml = generarRss({
    titulo: rss.titulo,
    descripcion: rss.descripcion,
    sitio: site.url,
    idioma: site.idioma,
    elementos: entradas.map((e) => ({
      titulo: e.data.title,
      descripcion: e.data.description,
      fecha: e.data.date,
      slug: e.id,
      etiquetas: e.data.tags,
    })),
  });
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
