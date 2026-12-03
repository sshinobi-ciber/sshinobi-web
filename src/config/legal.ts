/**
 * Datos para las páginas legales (/aviso-legal y /privacidad).
 *
 * Todo valor `null` se muestra en la web como [PENDIENTE].
 * NO inventes datos: rellénalos con los reales y revisa los textos con tu gestor
 * antes de quitar el `noindex`.
 */

export interface DatosLegales {
  /** Nombre y apellidos o razón social del titular. */
  titular: string | null;
  /** NIF / DNI del titular. */
  nif: string | null;
  /** Domicilio a efectos de notificaciones (no se publica en datos estructurados). */
  domicilio: string | null;
  /** Correo de contacto para asuntos legales y ejercicio de derechos. */
  email: string | null;
  /** Actividad (epígrafe IAE / descripción). */
  actividad: string | null;
  /** Inscripción en registro, si aplica (p. ej. Registro Mercantil). */
  registro: string | null;
  /** Fecha de la última actualización de los textos (AAAA-MM-DD). */
  actualizado: string | null;
  /** Mientras sea false, las páginas llevan noindex y quedan fuera del sitemap. */
  indexable: boolean;
}

export const legal: DatosLegales = {
  titular: null,
  nif: null,
  domicilio: null,
  email: null,
  actividad: null,
  registro: null,
  actualizado: null,
  indexable: false,
};
