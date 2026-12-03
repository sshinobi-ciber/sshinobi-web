/**
 * Configuración general del sitio.
 * Cambia aquí nombre, titular, zona o perfiles: los componentes lo leen todo de este archivo.
 */

export interface Perfiles {
  /** URL completa del perfil de GitHub, o null para ocultarlo. */
  github: string | null;
  /** URL completa del perfil de Hack The Box, o null para ocultarlo. */
  hackTheBox: string | null;
}

export interface EnlaceNav {
  etiqueta: string;
  href: string;
}

export const site = {
  /** Nombre de marca. */
  nombre: 'SSHinobi',
  /** Nombre de la persona detrás de la marca. */
  persona: 'Ángel Ochoa Castro',
  /** URL pública sin barra final. Debe coincidir con `site` en astro.config.mjs. */
  url: 'https://sshinobi.com',
  idioma: 'es-ES',
  locale: 'es_ES',

  /** [PROVISIONAL] Titular del hero. */
  titular: 'Ciberseguridad cercana para negocios de Pamplona y Navarra',

  /** [PROVISIONAL] Descripción por defecto (buscadores y redes sociales). */
  descripcion:
    'Ciberseguridad preventiva y con trato personal para autónomos y pymes de Pamplona y Navarra: entender tu situación, hacértela ver y ponerle remedio.',

  /** Zona de trabajo: solo presencial. */
  zona: {
    ciudad: 'Pamplona',
    region: 'Navarra',
    pais: 'ES',
  },

  /** Perfiles públicos: solo se muestran los que tengan valor. [PENDIENTE] */
  perfiles: {
    github: null,
    hackTheBox: null,
  } satisfies Perfiles as Perfiles,

  /** Navegación principal (anclas de la portada). */
  navegacion: [
    { etiqueta: 'Situaciones', href: '/#situaciones' },
    { etiqueta: 'Cómo trabajo', href: '/#como-trabajo' },
    { etiqueta: 'Sobre mí', href: '/#sobre-mi' },
    { etiqueta: 'Contacto', href: '/#contacto' },
  ] satisfies EnlaceNav[] as EnlaceNav[],
} as const;
