/**
 * Lógica pura del blog: visibilidad, orden, tiempo de lectura, fechas, RSS y los datos
 * que recibe el modo terminal. Sin dependencias y sin `astro:content`, para que
 * `npm test` (node --test) pueda cargarla. Quien lee la colección es src/lib/blog-coleccion.ts.
 */

/** Slug de una entrada (nombre del archivo .md): minúsculas, números y guiones. */
export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Etiqueta: minúsculas (con tildes y ñ), números y guiones. */
export const ETIQUETA = /^[a-z0-9áéíóúüñ]+(?:-[a-z0-9áéíóúüñ]+)*$/;

export const LARGO_MAXIMO_TITULO = 90;
export const LARGO_MAXIMO_DESCRIPCION = 160;
export const PALABRAS_POR_MINUTO = 200;

/** Lo mínimo que necesita esta lógica de una entrada de la colección. */
export interface ConFecha {
  readonly data: { readonly date: Date; readonly draft: boolean };
}

/** Más recientes primero. Con la misma fecha, orden estable. */
export function ordenar<T extends ConFecha>(entradas: readonly T[]): T[] {
  return [...entradas].sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** Entradas publicadas (sin borradores), más recientes primero. */
export function publicadas<T extends ConFecha>(entradas: readonly T[]): T[] {
  return ordenar(entradas.filter((e) => !e.data.draft));
}

/**
 * Entradas que generan página: en producción, solo las publicadas; en desarrollo,
 * también los borradores, para poder revisarlos.
 */
export function visibles<T extends ConFecha>(entradas: readonly T[], produccion: boolean): T[] {
  return produccion ? publicadas(entradas) : ordenar(entradas);
}

/** Minutos de lectura aproximados (mínimo 1). */
export function minutosLectura(texto: string, palabrasPorMinuto = PALABRAS_POR_MINUTO): number {
  const palabras = texto.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
  return Math.max(1, Math.ceil(palabras / palabrasPorMinuto));
}

/** Fecha del frontmatter (medianoche UTC) → «2026-12-05». */
export function fechaIso(fecha: Date): string {
  return fecha.toISOString().slice(0, 10);
}

const formatoFecha = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Fecha del frontmatter → «5 de diciembre de 2026» (en UTC, para no cambiar de día). */
export function fechaLegible(fecha: Date): string {
  return formatoFecha.format(fecha);
}

// --- RSS -----------------------------------------------------------------------

const ENTIDADES_XML: ReadonlyMap<string, string> = new Map([
  ['&', '&amp;'],
  ['<', '&lt;'],
  ['>', '&gt;'],
  ['"', '&quot;'],
  ["'", '&apos;'],
]);

export function escaparXml(texto: string): string {
  return texto.replace(/[&<>"']/g, (c) => ENTIDADES_XML.get(c) ?? c);
}

export interface ElementoRss {
  titulo: string;
  descripcion: string;
  fecha: Date;
  slug: string;
  etiquetas: readonly string[];
}

export interface CanalRss {
  titulo: string;
  descripcion: string;
  /** URL del sitio, sin barra final. */
  sitio: string;
  /** p. ej. «es-ES». */
  idioma: string;
  elementos: readonly ElementoRss[];
}

/** URL pública de una entrada. El slug sale de la colección y se valida con SLUG. */
export function rutaEntrada(slug: string): string {
  if (!SLUG.test(slug)) throw new Error(`Slug de entrada no válido: «${slug}»`);
  return `/blog/${slug}`;
}

export const RUTA_BLOG = '/blog';
export const RUTA_RSS = '/blog/rss.xml';

/** Documento RSS 2.0 completo. Todo el texto se escapa. */
export function generarRss(canal: CanalRss): string {
  const enlaceBlog = `${canal.sitio}${RUTA_BLOG}`;
  // Fecha del canal = la de la entrada más reciente: el feed no cambia si no cambia el contenido.
  const ultima = canal.elementos.reduce<Date | null>((max, e) => (max === null || e.fecha > max ? e.fecha : max), null);
  const elementos = canal.elementos.map((e) => {
    const enlace = `${canal.sitio}${rutaEntrada(e.slug)}`;
    return [
      '    <item>',
      `      <title>${escaparXml(e.titulo)}</title>`,
      `      <link>${escaparXml(enlace)}</link>`,
      `      <guid isPermaLink="true">${escaparXml(enlace)}</guid>`,
      `      <pubDate>${e.fecha.toUTCString()}</pubDate>`,
      `      <description>${escaparXml(e.descripcion)}</description>`,
      ...e.etiquetas.map((t) => `      <category>${escaparXml(t)}</category>`),
      '    </item>',
    ].join('\n');
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escaparXml(canal.titulo)}</title>`,
    `    <link>${escaparXml(enlaceBlog)}</link>`,
    `    <description>${escaparXml(canal.descripcion)}</description>`,
    `    <language>${escaparXml(canal.idioma)}</language>`,
    `    <atom:link href="${escaparXml(`${canal.sitio}${RUTA_RSS}`)}" rel="self" type="application/rss+xml" />`,
    ...(ultima ? [`    <lastBuildDate>${ultima.toUTCString()}</lastBuildDate>`] : []),
    ...elementos,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}

// --- Datos para el modo terminal -------------------------------------------------

/** Ficha de una entrada publicada, tal como la recibe el terminal. */
export interface EntradaTerminal {
  readonly slug: string;
  readonly titulo: string;
  readonly descripcion: string;
  /** AAAA-MM-DD */
  readonly fecha: string;
  readonly etiquetas: readonly string[];
  readonly minutos: number;
}

/**
 * JSON listo para ir dentro de un <script type="application/json">: se escapa «<»
 * para que ningún texto pueda cerrar la etiqueta.
 */
export function jsonParaHtml(valor: unknown): string {
  return JSON.stringify(valor).replace(/</g, '\\u003c');
}

const MAXIMO_ENTRADAS_TERMINAL = 500;
const FECHA = /^\d{4}-\d{2}-\d{2}$/;

const esTexto = (v: unknown, maximo: number): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= maximo;

function entradaTerminal(valor: unknown): EntradaTerminal | null {
  if (typeof valor !== 'object' || valor === null || Array.isArray(valor)) return null;
  const { slug, titulo, descripcion, fecha, etiquetas, minutos } = valor as Record<string, unknown>;
  if (typeof slug !== 'string' || !SLUG.test(slug) || slug.length > 100) return null;
  if (!esTexto(titulo, LARGO_MAXIMO_TITULO) || !esTexto(descripcion, LARGO_MAXIMO_DESCRIPCION)) return null;
  if (typeof fecha !== 'string' || !FECHA.test(fecha)) return null;
  if (!Array.isArray(etiquetas) || !etiquetas.every((t): t is string => typeof t === 'string' && ETIQUETA.test(t))) return null;
  if (typeof minutos !== 'number' || !Number.isInteger(minutos) || minutos < 1 || minutos > 1000) return null;
  return Object.freeze({ slug, titulo, descripcion, fecha, etiquetas: Object.freeze([...etiquetas]), minutos });
}

/**
 * Lee y valida el JSON que el build deja en la página. Si algo no encaja, se descarta
 * esa entrada (o todo, si el JSON no es una lista): el terminal nunca usa datos raros.
 */
export function leerEntradasTerminal(json: string | null | undefined): EntradaTerminal[] {
  if (!json) return [];
  let datos: unknown;
  try {
    datos = JSON.parse(json);
  } catch {
    return [];
  }
  if (!Array.isArray(datos)) return [];
  return datos
    .slice(0, MAXIMO_ENTRADAS_TERMINAL)
    .map(entradaTerminal)
    .filter((e): e is EntradaTerminal => e !== null);
}
