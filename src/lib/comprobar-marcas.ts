/**
 * Busca en el HTML generado las marcas de contenido de CLAUDE.md, que nunca deberían verse
 * en la web publicada salvo [PENDIENTE]:
 * - [REVISAR], [PROVISIONAL], [AÑOS] y [DECIDIR] → error: el build falla;
 * - [PENDIENTE] → aviso: las páginas legales y los huecos de datos la muestran a propósito.
 *
 * Lógica pura: la usa src/integraciones/comprobar-marcas.ts al terminar el build y se prueba
 * con `npm test`. Mira el HTML tal cual (texto y atributos), porque una marca en un title=""
 * o un alt="" también la ve alguien.
 */

export type Gravedad = 'error' | 'aviso';

export interface MarcaEncontrada {
  /** La marca, con corchetes: «[REVISAR]». */
  readonly marca: string;
  /** Línea del HTML (desde 1). */
  readonly linea: number;
  readonly gravedad: Gravedad;
}

export const MARCAS: Readonly<Record<string, Gravedad>> = {
  '[REVISAR]': 'error',
  '[PROVISIONAL]': 'error',
  '[AÑOS]': 'error',
  '[DECIDIR]': 'error',
  '[PENDIENTE]': 'aviso',
};

// Los corchetes pueden salir escapados como entidades (&#91; &#93;) según cómo se generó el HTML.
const MARCA = /(?:\[|&#91;|&#x5[bB];|&lbrack;|&lsqb;)(REVISAR|PROVISIONAL|AÑOS|A&Ntilde;OS|DECIDIR|PENDIENTE)(?:\]|&#93;|&#x5[dD];|&rbrack;|&rsqb;)/g;

export function marcasEnHtml(html: string): MarcaEncontrada[] {
  const encontradas: MarcaEncontrada[] = [];
  let linea = 1;
  let ultimo = 0;
  for (const m of html.matchAll(MARCA)) {
    for (let i = ultimo; i < m.index; i++) if (html.charCodeAt(i) === 10) linea++;
    ultimo = m.index;
    const nombre = m[1] === 'A&Ntilde;OS' ? 'AÑOS' : (m[1] ?? '');
    const marca = `[${nombre}]`;
    encontradas.push({ marca, linea, gravedad: MARCAS[marca] ?? 'error' });
  }
  return encontradas;
}

/** Cuenta las marcas por tipo: «[PENDIENTE] ×3». Para el resumen del build. */
export function resumenMarcas(marcas: readonly MarcaEncontrada[]): string {
  const cuenta = new Map<string, number>();
  for (const m of marcas) cuenta.set(m.marca, (cuenta.get(m.marca) ?? 0) + 1);
  return [...cuenta].map(([marca, n]) => `${marca} ×${n}`).join(', ');
}
