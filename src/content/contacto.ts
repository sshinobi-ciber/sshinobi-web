/**
 * Textos de la página /contacto.
 *
 * Todo [PROVISIONAL]. Sin precios, sin «gratis», sin condiciones de pago
 * y sin mencionar trabajo en remoto (ver CLAUDE.md).
 */

export const seo = {
  titulo: 'Contacto',
  /** [PROVISIONAL] */
  descripcion:
    'Cuéntame tu caso: ciberseguridad cercana y en persona para autónomos y pymes de Pamplona y Navarra.',
};

export const cabecera = {
  etiqueta: 'contacto',
  titulo: 'Hablemos',
  /** [PROVISIONAL] */
  entradilla:
    'Cuéntame qué te preocupa y vemos juntos por dónde empezar. No hace falta que sepas de seguridad: para eso estoy yo.',
};

export const canal = {
  etiqueta: '01 · escríbeme',
  titulo: 'Cómo contactar',
  /** Mensaje del canal 'placeholder'. */
  placeholder: 'Muy pronto, formas de contacto.',
  placeholderDetalle: 'Estoy preparando el canal de contacto.',
  /** Se muestra cuando llegas desde una tarjeta de situación. */
  situacionElegida: 'Tu situación:',
  cambiarSituacion: 'Cambiar',
  botonEmail: 'Escríbeme',
  formulario: {
    nombre: 'Nombre',
    email: 'Correo electrónico',
    situacion: 'Tu situación',
    situacionNinguna: 'Otra / no lo sé',
    mensaje: 'Cuéntame tu caso',
    privacidad: 'He leído la política de privacidad',
    enviar: 'Enviar',
  },
};

export const queContarme = {
  etiqueta: '02 · qué contarme',
  titulo: 'Qué contarme',
  /** [PROVISIONAL] */
  entradilla: 'Con unas líneas basta. Si no sabes algo, no pasa nada.',
  /** [PROVISIONAL] */
  puntos: [
    'A qué se dedica tu negocio y cuántas personas sois.',
    'Qué usáis en el día a día: correo, web, tienda online, programas de gestión…',
    'Qué te preocupa o qué ha pasado, con tus palabras.',
    'Si es algo urgente o puede esperar unos días.',
  ],
  /** Aviso de prudencia. [PROVISIONAL] */
  aviso: 'No me envíes contraseñas ni datos sensibles en el primer mensaje.',
};

export const despues = {
  etiqueta: '03 · después',
  titulo: 'Qué pasa después',
  /** [PROVISIONAL] */
  pasos: [
    {
      titulo: 'Te respondo',
      texto: 'Leo tu mensaje y te contesto para aclarar lo que haga falta.',
    },
    {
      titulo: 'Nos vemos',
      texto: 'Quedamos en persona, en tu negocio o donde te venga bien, para entender tu situación.',
    },
    {
      titulo: 'Te propongo algo concreto',
      texto: 'Te explico qué haría y por qué. Tú decides si seguimos.',
    },
  ],
};

export const zona = {
  etiqueta: '04 · zona',
  titulo: 'Dónde trabajo',
  /** [PROVISIONAL] */
  texto: 'Trabajo en persona en Pamplona y en el resto de Navarra.',
  detalles: [
    { clave: 'zona', valor: 'Pamplona y Navarra' },
    { clave: 'modo', valor: 'presencial' },
    { clave: 'para', valor: 'autónomos y pymes' },
  ],
};
