/**
 * Malla de los laterales: lógica pura (sin DOM) para poder probarla con `node --test`.
 * El lienzo, los eventos y el bucle están en src/scripts/malla/lienzo.ts.
 *
 * - La red es una «baldosa» vertical que se repite sin costuras: los nodos salen de una
 *   cuadrícula con semilla fija (siempre iguales) y las distancias en vertical son periódicas,
 *   así que el nodo de abajo del todo se une con los de arriba de la siguiente copia.
 * - El número de nodos sale de una densidad (nodos por cada 100 000 px²), no de un número fijo:
 *   el lateral estrecho y el ancho se ven igual de aireados.
 * - Las aristas (vecinos más cercanos) se calculan una vez, con la propia cuadrícula como
 *   índice espacial: solo se miran las celdas de alrededor, no todos contra todos.
 * - Paralaje: la baldosa se desplaza scrollY × factor, con módulo para que no haya saltos.
 * - El cursor forma una «colina» suave y los nodos van hacia su objetivo con un muelle.
 */

export interface Punto {
  x: number;
  y: number;
}

/** Generador pseudoaleatorio con semilla (mulberry32): mismos números para la misma semilla. */
export function generador(semilla: number): () => number {
  let estado = semilla >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Módulo siempre positivo: modulo(-1, 10) = 9. */
export function modulo(valor: number, periodo: number): number {
  return ((valor % periodo) + periodo) % periodo;
}

/** Diferencia en un eje periódico, llevada al tramo [-periodo/2, periodo/2). */
export function deltaPeriodico(delta: number, periodo: number): number {
  return modulo(delta + periodo / 2, periodo) - periodo / 2;
}

/* ---------- Baldosa ---------- */

export interface OpcionesBaldosa {
  /** Ancho del lienzo, en píxeles CSS. */
  ancho: number;
  /** Alto mínimo de la baldosa: se redondea hacia arriba a filas enteras. */
  altoMinimo: number;
  /** Nodos por cada 100 000 px² del área útil. */
  densidad: number;
  semilla: number;
  /** Margen a izquierda y derecha sin nodos. */
  margenX: number;
  /** Columnas mínimas, para que el lateral estrecho siga siendo una red y no una cadena. */
  columnasMinimas: number;
}

export interface Baldosa {
  ancho: number;
  /** Alto real (filas × alto de celda): la red se repite cada `alto` píxeles. */
  alto: number;
  columnas: number;
  filas: number;
  celdaAncho: number;
  celdaAlto: number;
  margenX: number;
  /** Nodo de la columna c y la fila f en el índice f × columnas + c. */
  nodos: Punto[];
}

/**
 * Cuadrícula con un nodo por celda, en una posición al azar (con semilla) dentro de su celda.
 * Cada celda mide 100 000 / densidad px², así que la densidad es la misma en cualquier ancho;
 * en el lateral estrecho las celdas son más altas que anchas, para tener al menos
 * `columnasMinimas` columnas.
 */
export function generarBaldosa(opciones: OpcionesBaldosa): Baldosa {
  const util = Math.max(1, opciones.ancho - 2 * opciones.margenX);
  const area = 100_000 / Math.max(opciones.densidad, 0.01);
  const lado = Math.sqrt(area);
  const columnas = Math.max(opciones.columnasMinimas, 1, Math.round(util / lado));
  const celdaAncho = util / columnas;
  const celdaAlto = area / celdaAncho;
  const filas = Math.max(2, Math.ceil(opciones.altoMinimo / celdaAlto));
  const azar = generador(opciones.semilla);
  const nodos: Punto[] = [];
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < columnas; c++) {
      nodos.push({
        x: opciones.margenX + (c + 0.15 + 0.7 * azar()) * celdaAncho,
        y: (f + 0.15 + 0.7 * azar()) * celdaAlto,
      });
    }
  }
  return {
    ancho: opciones.ancho,
    alto: filas * celdaAlto,
    columnas,
    filas,
    celdaAncho,
    celdaAlto,
    margenX: opciones.margenX,
    nodos,
  };
}

/**
 * Arista entre a y b. `salto` dice en qué copia de la baldosa está b vista desde a:
 * 0 en la misma, +1 en la de abajo y −1 en la de arriba (las que cruzan el empalme).
 */
export interface Arista {
  a: number;
  b: number;
  salto: -1 | 0 | 1;
}

/**
 * Cada nodo con sus `vecinos` más cercanos y, además, con el más cercano de la fila siguiente
 * (también a través del empalme). Lo segundo hace falta porque un grafo de vecinos más cercanos
 * deja franjas horizontales que ninguna línea cruza (sobre todo en el lateral estrecho), y se
 * verían como cortes; con un enlace a la fila siguiente, toda línea horizontal queda cruzada.
 * Distancia periódica en vertical. Solo mira las celdas de alrededor (radio de 2 celdas), así
 * que es lineal en el número de nodos. Sin aristas repetidas.
 */
export function aristasBaldosa(baldosa: Baldosa, vecinos: number): Arista[] {
  const { columnas, filas, nodos, alto } = baldosa;
  const vistas = new Set<string>();
  const resultado: Arista[] = [];
  const alcance = 2;

  nodos.forEach((nodo, i) => {
    const c0 = i % columnas;
    const f0 = Math.floor(i / columnas);
    const candidatos: { j: number; d: number; salto: -1 | 0 | 1 }[] = [];
    for (let df = -alcance; df <= alcance; df++) {
      const fila = f0 + df;
      const salto: -1 | 0 | 1 = fila < 0 ? -1 : fila >= filas ? 1 : 0;
      const f = modulo(fila, filas);
      for (let dc = -alcance; dc <= alcance; dc++) {
        const c = c0 + dc;
        if (c < 0 || c >= columnas) continue;
        const j = f * columnas + c;
        const otro = nodos[j];
        if (!otro || j === i) continue;
        const d = Math.hypot(otro.x - nodo.x, otro.y + salto * alto - nodo.y);
        candidatos.push({ j, d, salto });
      }
    }
    candidatos.sort((p, q) => p.d - q.d || p.j - q.j);
    const filaSiguiente = (j: number, salto: number): boolean =>
      Math.floor(j / columnas) + salto * filas === f0 + 1;
    const abajo = candidatos.find(({ j, salto }) => filaSiguiente(j, salto));
    const elegidos = candidatos.slice(0, vecinos);
    if (abajo && !elegidos.includes(abajo)) elegidos.push(abajo);
    for (const { j, salto } of elegidos) {
      // Clave sin orden: (a, b, salto) es la misma arista que (b, a, −salto)
      const [a, b, s] = i < j ? [i, j, salto] : [j, i, -salto as -1 | 0 | 1];
      const clave = `${a}-${b}-${s}`;
      if (vistas.has(clave)) continue;
      vistas.add(clave);
      resultado.push({ a, b, salto: s === 0 ? 0 : s });
    }
  });
  return resultado;
}

/* ---------- Paralaje ---------- */

/** Desfase de la baldosa para un scroll: scrollY × factor, dentro de [0, alto). */
export function desfaseParalaje(scrollY: number, factor: number, alto: number): number {
  return modulo(scrollY * factor, alto);
}

/**
 * Y en pantalla de un punto del mundo, con la baldosa desplazada `desfase`. Cada nodo sale una
 * sola vez, en el tramo [−margen, alto − margen): si la baldosa es más alta que la ventana más
 * el margen, nunca se ve dos veces.
 */
export function yEnPantalla(yMundo: number, desfase: number, alto: number, margen: number): number {
  return modulo(yMundo - desfase + margen, alto) - margen;
}

/** Y en el mundo (dentro de la baldosa) de un punto de la pantalla. */
export function yEnMundo(yPantalla: number, desfase: number, alto: number): number {
  return modulo(yPantalla + desfase, alto);
}

/**
 * Nodo de la baldosa más cercano a un cursor de pantalla, con la baldosa desplazada `desfase`.
 * Usa la distancia periódica, así que funciona también justo en el empalme.
 */
export function nodoMasCercanoBaldosa(
  baldosa: Baldosa,
  cursor: Punto | null,
  desfase: number,
  radio: number,
  admitido: (indice: number) => boolean = () => true,
): number | null {
  if (!cursor) return null;
  const y = yEnMundo(cursor.y, desfase, baldosa.alto);
  let mejor: number | null = null;
  let mejorDistancia = radio;
  for (const i of celdasCerca(baldosa, { x: cursor.x, y }, radio)) {
    const nodo = baldosa.nodos[i];
    if (!nodo || !admitido(i)) continue;
    const d = Math.hypot(nodo.x - cursor.x, deltaPeriodico(nodo.y - y, baldosa.alto));
    if (d <= mejorDistancia) {
      mejor = i;
      mejorDistancia = d;
    }
  }
  return mejor;
}

/**
 * Índices de los nodos cuyas celdas pueden estar a menos de `radio` de un punto del mundo
 * (sin repetir). Sirve para procesar solo los nodos cercanos al cursor.
 */
export function celdasCerca(baldosa: Baldosa, punto: Punto, radio: number): number[] {
  const { columnas, filas, celdaAncho, celdaAlto, margenX } = baldosa;
  const c0 = Math.floor((punto.x - margenX) / celdaAncho);
  const f0 = Math.floor(punto.y / celdaAlto);
  const rc = Math.ceil(radio / celdaAncho) + 1;
  const rf = Math.min(Math.ceil(radio / celdaAlto) + 1, Math.floor((filas - 1) / 2));
  const indices = new Set<number>();
  for (let df = -rf; df <= rf; df++) {
    const f = modulo(f0 + df, filas);
    for (let dc = -rc; dc <= rc; dc++) {
      const c = c0 + dc;
      if (c < 0 || c >= columnas) continue;
      indices.add(f * columnas + c);
    }
  }
  return [...indices];
}

/* ---------- Colina del cursor ---------- */

/** Caída suave de la colina: 1 bajo el cursor y 0 en el borde del radio (y fuera), sin escalón. */
export function caida(d: number, radio: number): number {
  if (radio <= 0 || d >= radio) return 0;
  const t = 1 - (d / radio) ** 2;
  return t * t;
}

export interface OpcionesColina {
  /** Radio de influencia del cursor, en píxeles. */
  radio: number;
  /** Fracción de la distancia al cursor que se acerca cada nodo (0 = nada, 1 = hasta el cursor). */
  atraccion: number;
}

export interface Desplazamiento {
  dx: number;
  dy: number;
  /** Elevación de 0 a 1: máxima bajo el cursor y 0 fuera del radio. */
  elevacion: number;
}

/** Cuánto se mueve y se eleva un nodo en reposo con el cursor en `cursor` (null = sin cursor). */
export function desplazamiento(reposo: Punto, cursor: Punto | null, opciones: OpcionesColina): Desplazamiento {
  if (!cursor) return { dx: 0, dy: 0, elevacion: 0 };
  const g = caida(Math.hypot(reposo.x - cursor.x, reposo.y - cursor.y), opciones.radio);
  if (g === 0) return { dx: 0, dy: 0, elevacion: 0 };
  return {
    dx: (cursor.x - reposo.x) * opciones.atraccion * g,
    dy: (cursor.y - reposo.y) * opciones.atraccion * g,
    elevacion: g,
  };
}

/**
 * Índice del punto más cercano al cursor dentro del radio, o null. Con `admitido` se limita
 * a algunos (por ejemplo, solo los nodos con herramienta).
 */
export function nodoMasCercano(
  puntos: readonly (Punto | null)[],
  cursor: Punto | null,
  radio: number,
  admitido: (indice: number) => boolean = () => true,
): number | null {
  if (!cursor) return null;
  let mejor: number | null = null;
  let mejorDistancia = radio;
  puntos.forEach((punto, i) => {
    if (!punto || !admitido(i)) return;
    const d = Math.hypot(punto.x - cursor.x, punto.y - cursor.y);
    if (d <= mejorDistancia) {
      mejor = i;
      mejorDistancia = d;
    }
  });
  return mejor;
}

/* ---------- Muelle ---------- */

/** Estado de un valor animado con muelle (posición, elevación…). */
export interface Muelle {
  valor: number;
  velocidad: number;
}

export interface OpcionesMuelle {
  /** Rigidez: cuanto más alta, más rápido llega. */
  rigidez: number;
  /** Amortiguación: 2·√rigidez es el amortiguamiento crítico (llega sin pasarse). */
  amortiguacion: number;
}

/** Paso fijo interno: estable aunque un fotograma tarde más de la cuenta. */
const PASO = 1 / 120;
/** Por debajo de esto se considera quieto y se coloca exactamente en el objetivo. */
const QUIETO_VALOR = 0.02;
const QUIETO_VELOCIDAD = 0.02;

/**
 * Avanza un muelle `dt` segundos hacia `objetivo` (Euler semiimplícito: primero la velocidad
 * y luego la posición, que es lo que lo hace estable). Devuelve true si sigue moviéndose.
 */
export function pasoMuelle(muelle: Muelle, objetivo: number, dt: number, opciones: OpcionesMuelle): boolean {
  let restante = Math.min(Math.max(dt, 0), 0.1);
  while (restante > 0) {
    const h = Math.min(PASO, restante);
    const aceleracion = opciones.rigidez * (objetivo - muelle.valor) - opciones.amortiguacion * muelle.velocidad;
    muelle.velocidad += aceleracion * h;
    muelle.valor += muelle.velocidad * h;
    restante -= h;
  }
  if (Math.abs(objetivo - muelle.valor) < QUIETO_VALOR && Math.abs(muelle.velocidad) < QUIETO_VELOCIDAD) {
    muelle.valor = objetivo;
    muelle.velocidad = 0;
    return false;
  }
  return true;
}

/* ---------- Inercia del paralaje ---------- */

/**
 * Acerca `actual` a `objetivo` con amortiguación exponencial, independiente del tamaño del paso:
 * `actual + (objetivo - actual) · (1 − e^(−dt/tau))`. Un paso de 2·dt da lo mismo que dos de dt,
 * nunca se pasa del objetivo y, cuando la diferencia baja de `umbral`, lo iguala para que el
 * bucle pueda pararse.
 */
export function amortiguar(actual: number, objetivo: number, dt: number, tau: number, umbral = 0): number {
  const diferencia = objetivo - actual;
  const siguiente = tau > 0 ? actual + diferencia * (1 - Math.exp(-Math.max(dt, 0) / tau)) : objetivo;
  return Math.abs(objetivo - siguiente) <= umbral ? objetivo : siguiente;
}

/* ---------- Varios ---------- */

/**
 * Reparte `cuantas` herramientas entre `nodos` nodos, espaciadas: devuelve los índices de los
 * nodos que llevan herramienta (en orden).
 */
export function nodosConHerramienta(nodos: number, cuantas: number): number[] {
  const n = Math.min(Math.max(cuantas, 0), nodos);
  return Array.from({ length: n }, (_, j) => Math.min(nodos - 1, Math.floor(((j + 0.5) * nodos) / n)));
}

/**
 * Tamaño interno del lienzo en píxeles físicos. Si el navegador da el tamaño exacto
 * (`devicePixelContentBoxSize`) y cuadra con ancho CSS × devicePixelRatio (±1,5 px de redondeo),
 * se usa tal cual. Si no lo da (Firefox, Safari), si no cuadra (pasa, por ejemplo, con el
 * devicePixelRatio emulado de las herramientas de pruebas) o la pantalla pasa de `dprMax`,
 * se usa ancho CSS × devicePixelRatio (máximo `dprMax`), redondeado.
 */
export function tamanoInterno(
  css: { ancho: number; alto: number },
  dpr: number,
  fisico: { ancho: number; alto: number } | null,
  dprMax: number,
): { ancho: number; alto: number } {
  const ratio = Math.min(dpr > 0 ? dpr : 1, dprMax);
  const cuadra = (fisicoLado: number, cssLado: number): boolean => Math.abs(fisicoLado - cssLado * ratio) <= 1.5;
  if (fisico && fisico.ancho > 0 && cuadra(fisico.ancho, css.ancho) && cuadra(fisico.alto, css.alto)) {
    return { ancho: fisico.ancho, alto: fisico.alto };
  }
  return { ancho: Math.max(0, Math.round(css.ancho * ratio)), alto: Math.max(0, Math.round(css.alto * ratio)) };
}
