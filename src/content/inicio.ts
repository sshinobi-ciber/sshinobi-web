/**
 * Textos de la portada (/).
 *
 * Todo lo que hay aquí es [PROVISIONAL] salvo que se indique lo contrario:
 * cámbialo libremente sin tocar los componentes.
 * Reglas: tuteo, primera persona del singular, sin precios, sin «gratis»,
 * sin vender miedo y sin afirmar nada que no sea verdad (ver CLAUDE.md).
 */

/** Identificadores de situación: se usan en la URL (/contacto?situacion=…). */
export const IDS_SITUACION = ['sin-web', 'web-heredada', 'plan', 'incidente'] as const;
export type IdSituacion = (typeof IDS_SITUACION)[number];

/** Valida un valor externo (p. ej. de la URL) como situación conocida. */
export function esIdSituacion(valor: unknown): valor is IdSituacion {
  return typeof valor === 'string' && (IDS_SITUACION as readonly string[]).includes(valor);
}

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

export const fraseDelDia = {
  etiqueta: 'frase del día',
};

export const hero = {
  /** Micro-etiqueta mono sobre el titular. [PROVISIONAL] */
  etiqueta: 'Pamplona · Navarra · presencial',
  /**
   * Título principal (h1). La ubicación no va aquí: está en la etiqueta y,
   * para buscadores, en site.titular y site.descripcion (src/config/site.ts).
   */
  titulo: 'Ciberseguridad que impulsa tu negocio.',
  /** [PROVISIONAL] */
  entradilla: 'Trabajar tranquilo también es seguridad. Para autónomos y pymes, sin jerga y en persona.',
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
        'Te enseño a ti y a tu gente a mantenerlo. Y si pasa algo, sabes a quién llamar: te dejo claro desde el principio qué puedo resolver yo y, si es más grande, te indico a quién acudir.',
    },
  ] satisfies Paso[] as Paso[],
};

/** Bloque corto «Hablemos» al final de la portada: enlaza a /contacto. */
export const hablemos = {
  etiqueta: '03 · hablemos',
  /** Frase destacada del bloque (h2). */
  titulo: 'Que la ciberseguridad no te frene.',
  /** [PROVISIONAL] */
  texto: 'Cuéntame qué te preocupa y vemos juntos por dónde empezar.',
  cta: 'Cuéntame tu caso',
  ctaSecundario: 'Conóceme',
};
