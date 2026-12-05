/**
 * Textos del blog (/blog, /blog/<slug> y el feed RSS). Las entradas NO van aquí:
 * cada una es un archivo Markdown en src/content/blog/ (ver README, «Blog»).
 * Mismas reglas de tono que el resto de la web (ver CLAUDE.md).
 */

export const seo = {
  titulo: 'Blog',
  /** [PROVISIONAL] */
  descripcion: 'Notas de ciberseguridad para autónomos y pymes, explicadas sin jerga y sin meter miedo.',
};

export const cabecera = {
  etiqueta: 'blog',
  titulo: 'Blog',
  /** [PROVISIONAL] */
  entradilla: 'Notas de ciberseguridad para negocios pequeños, explicadas sin jerga.',
};

/** Fragmentos de las páginas del blog y de su ficha en el terminal. [PROVISIONAL] */
export const textos = {
  lectura: (minutos: number) => `${minutos} min de lectura`,
  borrador: 'borrador',
  etiquetas: 'Etiquetas',
  volver: 'Volver al blog',
  rss: 'RSS',
  /** Nombre accesible del enlace al feed. */
  rssAccesible: 'Suscribirse al blog por RSS',
  leer: 'Leer la entrada',
  /** Nombre accesible de la lista de entradas. */
  lista: 'Entradas',
};

/** Canal RSS. [PROVISIONAL] */
export const rss = {
  titulo: 'Blog de SSHinobi',
  descripcion: 'Notas de ciberseguridad para autónomos y pymes, explicadas sin jerga.',
};
