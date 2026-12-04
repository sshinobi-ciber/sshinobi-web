/**
 * Textos de la página /sobre-mi.
 *
 * Todo lo que hay aquí es [PROVISIONAL] salvo la redacción de formación,
 * que es la EXACTA acordada (ver CLAUDE.md). Sin «certificado», «experto»,
 * «auditor» ni años de experiencia.
 */

export interface Principio {
  titulo: string;
  texto: string;
}

export const seo = {
  titulo: 'Sobre mí',
  /** [PROVISIONAL] */
  descripcion:
    'Quién está detrás de SSHinobi: estudiante de Ciberseguridad en Pamplona, con formación y práctica en ISO 27001, SGSI y protección de datos (RGPD).',
};

export const cabecera = {
  etiqueta: 'sobre mí',
  titulo: 'Hola, soy Ángel',
  /** [PROVISIONAL] */
  entradilla: 'En la red me conocen como SSHinobi y me dedico a que la ciberseguridad se entienda.',
};

export const historia = {
  etiqueta: '01 · historia',
  titulo: 'Mi historia',
  /** [PROVISIONAL] */
  parrafos: [
    'Estudio el grado en Ciberseguridad y estoy en el último curso. Durante la carrera he visto que muchos negocios pequeños no tienen a nadie a quien preguntar cuando algo de seguridad les preocupa.',
    'Me gusta explicar las cosas para que se entiendan y resolverlas en persona. Creo que los negocios pequeños merecen la misma protección que los grandes, contada de forma clara.',
    'Por eso trabajo así: cerca, en persona y con un trato directo.',
  ],
  /**
   * Foto opcional: pon src/assets/foto.jpg (o .png/.webp). Si no existe, no se muestra.
   */
  fotoAlt: 'Ángel Ochoa Castro (SSHinobi)',
};

export const formacion = {
  etiqueta: '02 · formación',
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

export const perfiles = {
  etiqueta: '04 · práctica',
  titulo: 'Dónde practico',
  /** [PROVISIONAL] */
  entradilla: 'Mis perfiles públicos, por si quieres ver en qué ando.',
  /** Descripción de cada perfil (solo se muestra si la URL está en src/config/site.ts). */
  github: 'Proyectos y código.',
  hackTheBox: 'Laboratorios y retos de seguridad.',
};

/** Tarjeta resumen de /retos: solo aparece si "publicar" es true en src/content/retos.json. */
export const resumenRetos = {
  etiqueta: '05 · retos',
  titulo: 'Retos en Hack The Box',
  /** [PROVISIONAL] */
  entradilla: 'Un resumen de lo que llevo hecho. Solo cifras.',
  campos: {
    usuario: 'usuario',
    rango: 'rango',
    maquinas: 'máquinas',
    challenges: 'challenges',
    puntosCtf: 'puntos CTF',
  },
  cta: 'Ver mis retos',
};

export const cierre = {
  /** [PROVISIONAL] */
  texto: '¿Te encaja cómo trabajo?',
  cta: 'Cuéntame tu caso',
};
