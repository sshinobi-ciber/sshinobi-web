/**
 * Textos de la página /sobre-mi (y de la carpeta sobre-mi/ del modo terminal).
 *
 * - **negrita**: entre dobles asteriscos. Solo en lo clave. Se pinta con <strong> (src/lib/negritas.ts);
 *   unos asteriscos sin cerrar hacen fallar los tests y el build.
 * - Sin «certificado», «experto», «auditor» ni años de experiencia (CLAUDE.md).
 * - Sin datos, fechas ni cifras que no haya dado el dueño de la marca.
 * - [REVISAR]: pendiente de que lo revise el dueño. [PROVISIONAL]: texto que se cambiará.
 */

export interface Principio {
  titulo: string;
  texto: string;
}

export interface Tarjeta {
  titulo: string;
  /** Admite **negritas**. Opcional si la tarjeta es solo una lista. */
  texto?: string;
  /** Lista opcional debajo del texto (p. ej. idiomas). */
  lista?: readonly string[];
}

export interface Inspiracion {
  /**
   * Identificador: minúsculas y guiones (se comprueba en los tests). También es el nombre del avatar:
   * src/assets/inspiraciones/<id>.jpg (o .jpeg/.png/.webp). Si no hay foto, se muestran sus iniciales.
   */
  id: string;
  /** null = [PENDIENTE]. */
  nombre: string | null;
  /** Frase suya, literal y sin comillas (las pone la web). null = [PENDIENTE]. */
  frase: string | null;
}

export interface Etapa {
  /** Ancla de la etapa: minúsculas y guiones (se comprueba en los tests). */
  id: string;
  /** Rango de años tal como se muestra (grande). */
  anios: string;
  titulo: string;
  /** Párrafos, con **negritas** solo en lo clave. */
  parrafos: readonly string[];
  /** Enlace externo opcional, al final de los párrafos. */
  enlace?: { texto: string; href: string };
  /** Tarjetas opcionales (etapa «Hoy»). */
  tarjetas?: readonly Tarjeta[];
  /** Párrafo de cierre opcional, después de las tarjetas. Admite **negritas**. */
  cierre?: string;
  /** true = empieza antes de que termine la anterior; se muestra con una etiqueta («en paralelo con la etapa N»). */
  solapaConAnterior?: boolean;
}

export const seo = {
  titulo: 'Sobre mí',
  /** [PROVISIONAL] */
  descripcion:
    'Quién está detrás de SSHinobi: estudiante de Ciberseguridad en Pamplona, con formación y práctica en ISO 27001, SGSI y protección de datos (RGPD).',
};

export const cabecera = {
  etiqueta: 'sobre mí',
  titulo: 'Soy Ángel y esto es SSHinobi.',
  /** [PROVISIONAL] */
  entradilla: 'Te cuento de dónde vengo y cómo he llegado hasta aquí, por etapas.',
  /**
   * Foto opcional: pon src/assets/foto.jpg (o .jpeg/.png/.webp) y aparece en la cabecera.
   * Si no existe, no se muestra nada.
   */
  fotoAlt: 'Ángel Ochoa (SSHinobi)',
};

export const recorrido = {
  etiqueta: '01 · recorrido',
  titulo: 'Mi recorrido',
  /** Micro-etiqueta de cada etapa: «// 01 · etapa». */
  etiquetaEtapa: 'etapa',
  /** Etiqueta de una etapa con solapaConAnterior: «// en paralelo con la etapa 2». */
  etiquetaSolape: 'en paralelo con la etapa',
  etapas: [
    {
      id: 'trasteando',
      anios: 'hasta 2020',
      titulo: 'Trasteando',
      parrafos: [
        'Desde pequeño me gusta **trastear**. De extraescolar hice **AutoCAD**, tuve **robótica** como optativa y monté mi primer **LEGO Mindstorms**. También empecé con **Scratch y Arduino**, cosas básicas.',
        'En bachillerato elegí el camino **tecnológico**, con dibujo técnico. Me rondaba ser arquitecto o profesor de dibujo técnico, aunque al principio esa asignatura me costó sacarla.',
      ],
    },
    {
      id: 'negocio',
      anios: '2020 – 2023',
      titulo: 'Negocio',
      parrafos: [
        'Estuve a punto de estudiar robótica industrial, pero elegí un doble grado en **Administración y Finanzas con Marketing y Publicidad**, en el Foro Europeo. Se hace en 3 años en lugar de 4.',
        'Vengo de una **empresa familiar**, Cereales Cambra, donde estoy desde pequeño y donde también he trabajado. Hice las prácticas finales en **una empresa en Irlanda**.',
        // [REVISAR] Confirmar que la empresa de las prácticas lo supo (añadir "con su conocimiento").
        'Al terminar las prácticas hice una **revisión básica de seguridad** de la empresa donde las hice, de forma legítima y sin técnicas intrusivas. A raíz de ahí publiqué una **guía de buenas prácticas de ciberseguridad para empresas**: los ataques más comunes (SQLi, phishing, ransomware, contraseñas), cómo prevenirlos y el marco MITRE ATT&CK, con demostraciones hechas en un entorno de pruebas.',
      ],
      /** [REVISAR] Es un enlace acortado (lnkd.in); mejor la URL completa de la publicación. */
      enlace: { texto: 'Leer la guía', href: 'https://lnkd.in/p/eXAeDBPp' },
    },
    {
      id: 'la-chispa',
      anios: '2023 – 2024',
      titulo: 'La chispa',
      solapaConAnterior: true,
      parrafos: [
        'Viendo charlas de **Chema Alonso** y tras trastear con ordenadores más allá de lo habitual, me encendió la curiosidad un **curso de hacking ético de la UCAM** del que él iba a ser mentor. Me inscribí esa misma semana, justo antes de irme a Irlanda, y terminé los últimos trabajos desde allí.',
        'En el curso monté mi **primera máquina virtual**, hice las explotaciones que proponía el profesor y, para una asignatura, mi **primera campaña de phishing** en un entorno de formación. Fue la primera vez que me sentí hacker.',
      ],
    },
    {
      id: 'una-base-solida',
      anios: '2024 – hoy',
      titulo: 'Una base sólida',
      parrafos: [
        'Quería seguir aprendiendo con una base más sólida, así que me metí de cabeza en el **grado de ingeniería informática de UNIR especializado en ciberseguridad**, que hoy se llama directamente **grado en Ciberseguridad**. Estoy en cuarto curso.',
      ],
    },
    {
      id: 'hoy',
      anios: '2026',
      titulo: 'Hoy',
      parrafos: [],
      tarjetas: [
        {
          titulo: 'Hack The Box y CTF',
          texto: 'Máquinas, challenges y **eventos CTF**, sobre todo web, forense y reversing.',
        },
        {
          titulo: 'Formación',
          /** Redacción permitida para la formación (ver CLAUDE.md). */
          texto:
            '**ISO/IEC 27001, SGSI y protección de datos (RGPD)**, estudiados y practicados en el grado. Todavía sin certificaciones oficiales.',
        },
        {
          titulo: 'Estudio independiente',
          texto:
            'Todo lo que me gusta trastear y estudiar **fuera de instituciones**: técnicas nuevas, herramientas y proyectos de investigación.',
        },
      ],
      cierre:
        'La **llamita del emprendimiento**, que llevaba años encendida con luz tenue desde la empresa familiar, ha ido cogiendo fuerza. De ahí, SSHinobi.',
    },
  ] satisfies Etapa[] as readonly Etapa[],
};

export const loQueSeHacer = {
  etiqueta: '02 · habilidades',
  titulo: 'Lo que sé hacer',
  tarjetas: [
    {
      titulo: 'ISO/IEC 27001, SGSI y RGPD',
      /** Redacción permitida para la formación (ver CLAUDE.md). */
      texto: 'Estudiados y practicados en el grado de Ciberseguridad. Todavía sin certificaciones oficiales.',
    },
    {
      titulo: 'Hacking ético y web',
      /** [PROVISIONAL] Resumen de las etapas «La chispa» y «Hoy». */
      texto: 'Desde el curso de hacking ético de la UCAM, practico en máquinas y retos web de Hack The Box y en eventos CTF.',
    },
    {
      titulo: 'Forense y reversing en retos',
      /** No es un servicio (CLAUDE.md: no se ofrece análisis forense): solo práctica en retos. */
      texto: 'Challenges y eventos CTF de forense y reversing. Es práctica en retos, no un servicio que ofrezca.',
    },
    {
      titulo: 'Idiomas',
      /** [REVISAR] niveles: ¿francés y euskera, los dos básico-medio? */
      lista: ['Castellano', 'Inglés (B2)', 'Francés (básico-medio)', 'Euskera (básico-medio)'],
    },
  ] satisfies Tarjeta[] as readonly Tarjeta[],
};

/**
 * «Inspiraciones»: gente que me ha aportado algo a mi manera de pensar. Hueco para 4.
 * Solo frases que hayan dicho de verdad (nada de frases atribuidas sin fuente): mejor [PENDIENTE] que inventada.
 */
export const inspiraciones = {
  etiqueta: '03 · inspiraciones',
  titulo: 'Inspiraciones',
  /** [PROVISIONAL] */
  entradilla: 'Gente que he ido encontrando por el camino y que me ha aportado algo a mi manera de pensar.',
  personas: [
    /** [PENDIENTE] frase literal de Mario Alonso Puig. */
    { id: 'mario-alonso-puig', nombre: 'Mario Alonso Puig', frase: null },
    /** [PENDIENTE] nombre y frase. */
    { id: 'inspiracion-2', nombre: null, frase: null },
    /** [PENDIENTE] nombre y frase. */
    { id: 'inspiracion-3', nombre: null, frase: null },
    /** [PENDIENTE] nombre y frase. */
    { id: 'inspiracion-4', nombre: null, frase: null },
  ] satisfies Inspiracion[] as readonly Inspiracion[],
};

export const fueraDelTeclado = {
  etiqueta: '04 · fuera del teclado',
  titulo: 'Fuera del teclado',
  /** [PROVISIONAL] */
  texto: 'Cuando no estoy delante de un ordenador:',
  aficiones: ['Snowboard', 'Pádel', 'Impresión 3D', 'Tenis'],
};

export const codigoHonor = {
  etiqueta: '05 · código',
  titulo: 'Código de honor',
  /** [PROVISIONAL] */
  principios: [
    {
      titulo: 'Honestidad',
      texto: 'Te digo lo que sé y lo que no sé. Si en ese momento algo supera mis medios, te lo digo y buscamos una solución.',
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
      texto: 'Te explico los riesgos tal como son, sin inflarlos ni quitarles importancia.',
    },
  ] satisfies Principio[] as Principio[],
};

/**
 * «Dónde practico»: tarjeta resumen de /retos (solo si "publicar" es true en src/content/retos.json)
 * y perfiles (solo los que tengan URL en src/config/site.ts). Si no hay nada, la sección no aparece.
 */
export const perfiles = {
  etiqueta: '06 · práctica',
  titulo: 'Dónde practico',
  /** [PROVISIONAL] */
  entradilla: 'Por si quieres ver en qué ando.',
  /** Descripción de cada perfil. */
  github: 'Proyectos y código.',
  hackTheBox: 'Laboratorios y retos de seguridad.',
};

export const resumenRetos = {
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
