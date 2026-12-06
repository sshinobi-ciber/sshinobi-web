/**
 * Malla de los laterales: lógica pura (sin DOM) para poder probarla con `node --test`.
 * El lienzo, los eventos y el bucle están en src/scripts/malla/lienzo.ts.
 *
 * - Los nodos salen de una semilla fija: siempre las mismas posiciones en cada carga.
 * - Cada nodo se une a sus vecinos más cercanos.
 * - El cursor forma una «colina» suave: los nodos cercanos se elevan y se acercan a él,
 *   con una caída gradual que llega a cero en el borde del radio.
 * - Los nodos van hacia su objetivo con un muelle amortiguado (sin rebotes ni temblores).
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

/**
 * Posiciones normalizadas (de 0 a 1) para `cantidad` nodos. Reparto por franjas horizontales
 * (uno por franja, para que no se amontonen) y en zigzag (mitad izquierda y derecha alternas,
 * para que la red no sea una línea recta).
 */
export function generarNodos(cantidad: number, semilla: number): Punto[] {
  const azar = generador(semilla);
  const nodos: Punto[] = [];
  for (let i = 0; i < cantidad; i++) {
    const mitad = i % 2 === 0 ? 0 : 0.5;
    nodos.push({
      x: mitad + 0.05 + 0.4 * azar(),
      y: (i + 0.2 + 0.6 * azar()) / cantidad,
    });
  }
  return nodos;
}

/** Pasa un punto normalizado a píxeles dentro de un rectángulo con margen interior. */
export function colocar(punto: Punto, ancho: number, alto: number, margenX: number, margenY: number): Punto {
  return {
    x: margenX + punto.x * Math.max(0, ancho - 2 * margenX),
    y: margenY + punto.y * Math.max(0, alto - 2 * margenY),
  };
}

const distancia = (a: Punto, b: Punto): number => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * Aristas sin repetir: cada nodo con sus `vecinos` más cercanos. Como la relación no es
 * simétrica, un nodo puede acabar con alguna más (lo normal son 2 o 3).
 */
export function aristas(puntos: readonly Punto[], vecinos: number): [number, number][] {
  const vistas = new Set<string>();
  const resultado: [number, number][] = [];
  puntos.forEach((punto, i) => {
    const cercanos = puntos
      .map((otro, j) => ({ j, d: distancia(punto, otro) }))
      .filter(({ j }) => j !== i)
      .sort((a, b) => a.d - b.d || a.j - b.j)
      .slice(0, vecinos);
    for (const { j } of cercanos) {
      const a = Math.min(i, j);
      const b = Math.max(i, j);
      const clave = `${a}-${b}`;
      if (vistas.has(clave)) continue;
      vistas.add(clave);
      resultado.push([a, b]);
    }
  });
  return resultado;
}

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
  const g = caida(distancia(reposo, cursor), opciones.radio);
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
  puntos: readonly Punto[],
  cursor: Punto | null,
  radio: number,
  admitido: (indice: number) => boolean = () => true,
): number | null {
  if (!cursor) return null;
  let mejor: number | null = null;
  let mejorDistancia = radio;
  puntos.forEach((punto, i) => {
    if (!admitido(i)) return;
    const d = distancia(punto, cursor);
    if (d <= mejorDistancia) {
      mejor = i;
      mejorDistancia = d;
    }
  });
  return mejor;
}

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

/**
 * Reparte `cuantas` herramientas entre `nodos` nodos, espaciadas: devuelve los índices de los
 * nodos que llevan herramienta (en orden).
 */
export function nodosConHerramienta(nodos: number, cuantas: number): number[] {
  const n = Math.min(Math.max(cuantas, 0), nodos);
  return Array.from({ length: n }, (_, j) => Math.min(nodos - 1, Math.floor(((j + 0.5) * nodos) / n)));
}
