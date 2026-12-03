/**
 * Canal de contacto activo.
 *
 * Cambia SOLO el objeto `contacto` de abajo para activar otro canal; los
 * componentes se adaptan solos. TypeScript te avisará si falta algún dato.
 *
 * Ejemplos (descomenta y adapta uno):
 *
 *   export const contacto: Contacto = {
 *     canal: 'email',
 *     email: 'hola@sshinobi.com',
 *     asunto: 'Consulta desde la web',
 *   };
 *
 *   export const contacto: Contacto = {
 *     canal: 'formulario',
 *     accion: '/api/contacto', // si es otro dominio, añádelo a form-action en public/_headers
 *   };
 *
 *   export const contacto: Contacto = {
 *     canal: 'enlace',
 *     url: 'https://…',
 *     etiqueta: 'Reservar una llamada',
 *   };
 */

export interface ContactoPlaceholder {
  canal: 'placeholder';
}

export interface ContactoEmail {
  canal: 'email';
  /** Dirección pública de contacto. */
  email: string;
  /** Asunto por defecto; se le añade la situación elegida. */
  asunto: string;
}

export interface ContactoFormulario {
  canal: 'formulario';
  /** URL a la que se envía el formulario (método POST). */
  accion: string;
}

export interface ContactoEnlace {
  canal: 'enlace';
  /** URL externa (agenda, mensajería, etc.). */
  url: string;
  /** Texto del botón. */
  etiqueta: string;
}

export type Contacto = ContactoPlaceholder | ContactoEmail | ContactoFormulario | ContactoEnlace;

/** Canal activo. [DECIDIR] Mientras no se decida, 'placeholder'. */
export const contacto: Contacto = {
  canal: 'placeholder',
};
