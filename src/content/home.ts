/**
 * Textos de la portada.
 *
 * Todo lo que hay aquí es [PROVISIONAL] salvo que se indique lo contrario:
 * cámbialo libremente sin tocar los componentes.
 * Reglas: tuteo, primera persona del singular, sin precios, sin «gratis»,
 * sin vender miedo y sin afirmar nada que no sea verdad (ver CLAUDE.md).
 */

/** Identificadores de situación: se usan en la URL (?situacion=…). */
export type IdSituacion = 'sin-web' | 'web-heredada' | 'plan' | 'incidente';

export interface Situacion {
  id: IdSituacion;
  /** Icono decorativo (ver components/Icono.astro). */
  icono: 'brote' | 'llave' | 'mapa' | 'alerta';
  titulo: string;
  texto: string;
  /** Texto del enlace de la tarjeta. */
  accion: string;
}

export interface Paso {
  titulo: string;
  texto: string;
}

export interface Principio {
  titulo: string;
  texto: string;
}

export const hero = {
  /** Micro-etiqueta mono sobre el titular. [PROVISIONAL] */
  etiqueta: 'Pamplona · Navarra · presencial',
  // El titular vive en src/config/site.ts
  /** [PROVISIONAL] */
  entradilla:
    'Ayudo a autónomos y pymes a entender qué riesgos tienen de verdad y a ponerles remedio, paso a paso y en persona. Sin jerga ni alarmismo: cuando algo va mal, sabes a quién llamar.',
  ctaPrincipal: 'Cuéntame tu caso',
  ctaSecundario: '¿Cuál es tu situación?',
  /** Ficha técnica decorativa del hero (escritorio). [PROVISIONAL] */
  ficha: [
    { clave: 'para', valor: 'autónomos y pymes' },
    { clave: 'zona', valor: 'Pamplona · Navarra' },
    { clave: 'modo', valor: 'presencial' },
    { clave: 'trato', valor: 'personal y directo' },
    { clave: 'enfoque', valor: 'prevenir antes que curar' },
  ],
};

export const situaciones = {
  etiqueta: '01 · situación',
  titulo: '¿Cuál es tu situación?',
  /** [PROVISIONAL] */
  entradilla: 'Elige la que más se parezca a la tuya y empezamos por ahí.',
  /** [PROVISIONAL] */
  lista: [
    {
      id: 'sin-web',
      icono: 'brote',
      titulo: 'No tengo web ni nada de seguridad',
      texto:
        'Empiezas de cero. Vemos lo básico que necesitas proteger y, si te hace falta, una web sencilla, estática y segura desde el primer día.',
      accion: 'Empezar desde cero',
    },
    {
      id: 'web-heredada',
      icono: 'llave',
      titulo: 'Heredé una web o un correo y no sé si es seguro',
      texto:
        'Alguien lo montó y ahora es tuyo. Revisamos accesos, contraseñas y configuración para que sepas qué tienes y quién puede entrar.',
      accion: 'Revisar lo que tengo',
    },
    {
      id: 'plan',
      icono: 'mapa',
      titulo: 'Quiero políticas y un plan por si pasa algo',
      texto:
        'Normas claras para tu equipo y un plan sencillo que diga qué hacer, a quién avisar y cómo recuperarte si algo sale mal.',
      accion: 'Preparar un plan',
    },
    {
      id: 'incidente',
      icono: 'alerta',
      titulo: 'Creo que me han atacado o ha pasado algo raro',
      texto:
        'Correos extraños, accesos que no reconoces, algo que no funciona como debería. Te ayudo a ordenar qué ha pasado y cuáles son los primeros pasos.',
      accion: 'Contar lo que ha pasado',
    },
  ] satisfies Situacion[] as Situacion[],
};

export const comoTrabajo = {
  etiqueta: '02 · método',
  titulo: 'Cómo trabajo',
  /** [PROVISIONAL] */
  entradilla: 'Sin paquetes cerrados: cada negocio es distinto y empiezo por escucharte.',
  /** [PROVISIONAL] */
  pasos: [
    {
      titulo: 'Entender el problema',
      texto: 'Nos sentamos, me cuentas cómo trabajas y qué te preocupa. Miro lo que usas en el día a día.',
    },
    {
      titulo: 'Hacértelo ver',
      texto:
        'Te explico en lenguaje claro qué riesgos reales tienes y cuáles no, para que decidas con criterio.',
    },
    {
      titulo: 'Un plan a tu medida',
      texto:
        'Políticas, contramedidas y una revisión básica pero útil, ajustadas a tu tamaño y a lo que de verdad necesitas.',
    },
    {
      titulo: 'Acompañarte',
      texto:
        'Te enseño a ti y a tu gente a mantenerlo, y si pasa algo, sabes a quién escribir.',
    },
  ] satisfies Paso[] as Paso[],
};

export const codigoHonor = {
  etiqueta: '03 · código',
  titulo: 'Código de honor',
  /** [PROVISIONAL] */
  principios: [
    {
      titulo: 'Honestidad',
      texto: 'Te digo lo que sé y lo que no sé. Si algo se me queda grande, te lo digo.',
    },
    {
      titulo: 'Confidencialidad',
      texto: 'Lo que veo en tu negocio se queda en tu negocio.',
    },
    {
      titulo: 'Solo lo acordado',
      texto: 'No toco nada fuera de lo que hemos hablado y aceptado por escrito.',
    },
    {
      titulo: 'Sin vender miedo',
      texto: 'Te explico los riesgos tal como son, sin exagerarlos para convencerte.',
    },
  ] satisfies Principio[] as Principio[],
};

export const formacion = {
  etiqueta: '04 · formación',
  titulo: 'Formación',
  /**
   * Redacción EXACTA permitida (ver CLAUDE.md). No añadir «certificado»,
   * «experto», «auditor» ni años de experiencia.
   */
  destacado:
    'Formación y práctica en ISO 27001, SGSI y protección de datos (RGPD) durante el grado de Ciberseguridad.',
  /** [PROVISIONAL] */
  puntos: [
    'Estudiante de 4º del grado en Ciberseguridad (UNIR).',
    'Tareas y trabajos prácticos sobre sistemas de gestión de la seguridad de la información (SGSI) y la norma ISO/IEC 27001.',
    'Trabajos prácticos sobre protección de datos personales (RGPD).',
  ],
  /** Aclaración de honestidad: visible en la web. */
  nota: 'Todavía no tengo certificación oficial; cuando la tenga, aparecerá aquí.',
  perfilesTitulo: 'Dónde practico',
};

export const sobreMi = {
  etiqueta: '05 · sobre mí',
  titulo: 'Sobre mí',
  /** [PROVISIONAL] */
  parrafos: [
    'Soy Ángel, aunque en la red me conocen como SSHinobi. Vivo en Pamplona y estudio el grado en Ciberseguridad.',
    'Me gusta explicar las cosas fáciles de entender y resolverlas en persona. Creo que los negocios pequeños merecen la misma protección que los grandes, contada de forma que se entienda.',
  ],
  /**
   * Foto opcional: pon un archivo en src/assets/ e impórtalo en
   * components/sections/SobreMi.astro. Mientras sea null, no se muestra.
   */
  fotoAlt: 'Ángel Ochoa Castro (SSHinobi)',
};

export const fraseDelDia = {
  etiqueta: 'frase del día',
};

export const contactoTextos = {
  etiqueta: '06 · contacto',
  titulo: 'Hablemos',
  /** [PROVISIONAL] */
  entradilla:
    'Cuéntame qué te preocupa y vemos juntos por dónde empezar. Trabajo en persona en Pamplona y Navarra.',
  /** Mensaje del canal 'placeholder'. */
  placeholder: 'Muy pronto, formas de contacto.',
  placeholderDetalle: 'Estoy preparando el canal de contacto.',
  /** Prefijo que se muestra cuando llegas desde una tarjeta de situación. */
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
