/**
 * Datos de /.well-known/security.txt (RFC 9116): dónde avisarme si alguien
 * encuentra un fallo de seguridad en la web.
 *
 * [PENDIENTE] contacto: falta el correo profesional. Mientras sea null, el
 * archivo sale con «[PENDIENTE]» en local y NO se publica en el build de Cloudflare
 * (ver la integración en astro.config.mjs y el README).
 */
export interface DatosSeguridad {
  /** URI de contacto: 'mailto:seguridad@…' o 'https://…'. null = pendiente. */
  contacto: string | null;
  /** Días de validez desde el build (el RFC pide menos de un año). */
  caducidadDias: number;
  /** Idiomas en los que se aceptan avisos. */
  idiomas: string[];
}

export const seguridad: DatosSeguridad = {
  contacto: null,
  caducidadDias: 180,
  idiomas: ['es', 'en'],
};
