/**
 * Iconos de la malla de los laterales: trazos vectoriales propios, genéricos por categoría
 * (nada de logotipos de marcas). Son cadenas de ruta SVG en una caja de 16 × 16 que el lienzo
 * convierte con `new Path2D()` y dibuja solo con trazo (sin relleno).
 */

export const ICONOS = [
  'terminal',
  'servidor',
  'portatil',
  'maquina-virtual',
  'red',
  'lupa',
  'disco',
  'engranaje',
  'codigo',
] as const;

export type Icono = (typeof ICONOS)[number];

/** Lado de la caja de cada icono, en las mismas unidades que las rutas. */
export const LADO_ICONO = 16;

/** Círculo como dos arcos (la sintaxis de ruta SVG no tiene un comando de círculo). */
function circulo(cx: number, cy: number, r: number): string {
  return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
}

/** Engranaje: dos círculos y 8 dientes cortos. */
function engranaje(): string {
  const dientes: string[] = [];
  for (let i = 0; i < 8; i++) {
    const angulo = (i * Math.PI) / 4;
    const x1 = 8 + 4.6 * Math.cos(angulo);
    const y1 = 8 + 4.6 * Math.sin(angulo);
    const x2 = 8 + 6.6 * Math.cos(angulo);
    const y2 = 8 + 6.6 * Math.sin(angulo);
    dientes.push(`M${x1.toFixed(2)} ${y1.toFixed(2)}L${x2.toFixed(2)} ${y2.toFixed(2)}`);
  }
  return `${circulo(8, 8, 4.6)}${circulo(8, 8, 1.8)}${dientes.join('')}`;
}

export const RUTAS_ICONOS: Record<Icono, string> = {
  // Ventana con «>_»
  terminal: 'M2 3h12v10H2z M4.5 6.5l2 1.5l-2 1.5 M8 10h3.5',
  // Dos unidades apiladas con su luz
  servidor: 'M3 2.5h10v4.5H3z M3 9h10v4.5H3z M5.5 4.75h1 M5.5 11.25h1',
  // Pantalla y base
  portatil: 'M3.5 3.5h9v7h-9z M1.5 13h13',
  // Dos ventanas superpuestas: una máquina dentro de otra
  'maquina-virtual': 'M2 6h8.5v7.5H2z M5.5 6V2.5H14V10h-3.5',
  // Tres nodos unidos
  red: `${circulo(8, 3.5, 1.6)}${circulo(3.5, 12.5, 1.6)}${circulo(12.5, 12.5, 1.6)}M7.2 4.9L4.3 11.1 M8.8 4.9l2.9 6.2 M5.1 12.5h5.8`,
  // Lupa (OSINT)
  lupa: `${circulo(6.75, 6.75, 4.25)}M9.8 9.8L14 14`,
  // Disco duro con su plato (forense)
  disco: `M2 4h12v8H2z${circulo(10.5, 8, 1.75)}M4.5 9.5h2.5`,
  // Engranaje (reversing)
  engranaje: engranaje(),
  // < / >
  codigo: 'M5.5 4.5L2 8l3.5 3.5 M10.5 4.5L14 8l-3.5 3.5 M9.25 3l-2.5 10',
};
