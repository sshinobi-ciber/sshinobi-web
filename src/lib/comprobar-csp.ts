/**
 * Busca en el HTML generado lo que la CSP (sin 'unsafe-inline') bloquearía en el navegador:
 * - bloques <style>;
 * - atributos style="";
 * - atributos de evento on*="" (onclick, onload…);
 * - <script> ejecutable sin src (código en línea).
 *
 * Los <script> de datos (application/json y application/ld+json) no se ejecutan y se permiten.
 * Lógica pura: la usa src/integraciones/comprobar-csp.ts al terminar el build y se prueba con
 * `npm test`. Solo mira etiquetas reales: un «style="…"» escrito como texto (por ejemplo, en un
 * bloque de código del blog) va escapado como &lt;…&gt; y no cuenta.
 */

export interface InfraccionCsp {
  /** Línea del HTML (desde 1). */
  readonly linea: number;
  readonly motivo: string;
}

/** Tipos de <script> que el navegador no ejecuta. */
const TIPOS_DE_DATOS: ReadonlySet<string> = new Set(['application/json', 'application/ld+json']);

/** Etiquetas cuyo contenido es texto en bruto: no se buscan etiquetas dentro. */
const TEXTO_EN_BRUTO: ReadonlySet<string> = new Set(['script', 'style', 'textarea', 'title']);

const ETIQUETA = /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<![^>]*>|<\/?([a-zA-Z][a-zA-Z0-9-]*)((?:\s+[^\s"'>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?|\s*\/)*)\s*>/g;
const ATRIBUTO = /([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
const EVENTO = /^on[a-z]+$/;

function atributos(texto: string): Map<string, string> {
  const mapa = new Map<string, string>();
  for (const m of texto.matchAll(ATRIBUTO)) {
    const nombre = m[1]?.toLowerCase();
    if (nombre !== undefined && !mapa.has(nombre)) mapa.set(nombre, m[2] ?? m[3] ?? m[4] ?? '');
  }
  return mapa;
}

function lineaDe(html: string, indice: number): number {
  let linea = 1;
  for (let i = 0; i < indice; i++) if (html.charCodeAt(i) === 10) linea++;
  return linea;
}

/** Devuelve las infracciones de la CSP en un documento HTML (vacío = correcto). */
export function infraccionesCsp(html: string): InfraccionCsp[] {
  const infracciones: InfraccionCsp[] = [];
  const minusculas = html.toLowerCase();
  const anotar = (indice: number, motivo: string): void => {
    infracciones.push({ linea: lineaDe(html, indice), motivo });
  };

  ETIQUETA.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = ETIQUETA.exec(html)) !== null) {
    const nombre = m[1]?.toLowerCase();
    // Comentarios, <!DOCTYPE> y etiquetas de cierre: nada que revisar.
    if (nombre === undefined || m[0].startsWith('</')) continue;

    const attrs = atributos(m[2] ?? '');
    for (const attr of attrs.keys()) {
      if (attr === 'style') anotar(m.index, `atributo style="" en <${nombre}>`);
      else if (EVENTO.test(attr)) anotar(m.index, `atributo ${attr}="" en <${nombre}>`);
    }

    if (nombre === 'style') anotar(m.index, 'bloque <style>');
    if (nombre === 'script' && !attrs.has('src')) {
      const tipo = (attrs.get('type') ?? '').trim().toLowerCase();
      if (!TIPOS_DE_DATOS.has(tipo)) anotar(m.index, `<script> ejecutable sin src${tipo ? ` (type="${tipo}")` : ''}`);
    }

    // Saltar el contenido de <script>, <style>… hasta su cierre.
    if (TEXTO_EN_BRUTO.has(nombre) && !m[0].endsWith('/>')) {
      const cierre = minusculas.indexOf(`</${nombre}`, ETIQUETA.lastIndex);
      ETIQUETA.lastIndex = cierre === -1 ? html.length : cierre;
    }
  }
  return infracciones;
}
