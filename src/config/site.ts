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

  /**
   * [PROVISIONAL] Titular para buscadores y redes: <title> de la portada y og:title.
   * Lleva la ubicación por SEO. La imagen para compartir usa hero.titulo. El h1 visible está en
   * src/content/inicio.ts (hero.titulo).
   */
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
    github: 'https://github.com/sshinobi-ciber',
    hackTheBox: 'https://profile.hackthebox.com/profile/019efe2a-530b-7180-b556-f65c06edd502?utm_medium=copy_url',
  } satisfies Perfiles as Perfiles,

  /**
   * Navegación principal. Las páginas que aún no se publican se filtran en
   * src/lib/navegacion.ts (/retos mientras "publicar" sea false y /blog mientras no
   * haya ninguna entrada publicada).
   */
  navegacion: [
    { etiqueta: 'Inicio', href: '/' },
    { etiqueta: 'Sobre mí', href: '/sobre-mi' },
    { etiqueta: 'Retos', href: '/retos' },
    { etiqueta: 'Blog', href: '/blog' },
    { etiqueta: 'Contacto', href: '/contacto' },
  ] satisfies EnlaceNav[] as EnlaceNav[],
} as const;
