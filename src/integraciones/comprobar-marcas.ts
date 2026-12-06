/**
 * Integración de Astro que, al terminar el build, busca las marcas de contenido en todo el
 * HTML de dist/ y las lista por página:
 * - [REVISAR], [PROVISIONAL], [AÑOS] o [DECIDIR] en una página → el build FALLA;
 * - [PENDIENTE] → solo un aviso (las páginas legales y los datos que faltan la muestran a propósito).
 * Las marcas de los comentarios del código no llegan al HTML, así que no cuentan.
 * Reglas en src/lib/comprobar-marcas.ts.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { marcasEnHtml, resumenMarcas } from '../lib/comprobar-marcas.ts';

function archivosHtml(carpeta: string): string[] {
  return fs
    .readdirSync(carpeta, { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.html'))
    .map((f) => path.join(carpeta, f));
}

export function comprobarMarcas(): AstroIntegration {
  return {
    name: 'comprobar-marcas',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const raiz = fileURLToPath(dir);
        const errores: string[] = [];
        let paginas = 0;
        for (const archivo of archivosHtml(raiz).sort()) {
          const marcas = marcasEnHtml(fs.readFileSync(archivo, 'utf8'));
          if (marcas.length === 0) continue;
          paginas++;
          const ruta = path.relative(raiz, archivo).split(path.sep).join('/');
          const graves = marcas.filter((m) => m.gravedad === 'error');
          errores.push(...graves.map((m) => `${ruta}:${m.linea}: ${m.marca}`));
          const avisos = marcas.filter((m) => m.gravedad === 'aviso');
          if (avisos.length > 0) logger.warn(`${ruta}: ${resumenMarcas(avisos)}`);
        }
        if (errores.length > 0) {
          throw new Error(
            `Hay marcas de contenido en la web generada (${errores.length}):\n- ${errores.join('\n- ')}\n` +
              'Solo [PENDIENTE] puede verse en la web. Resuelve el texto o déjalo en un comentario de src/content/.',
          );
        }
        logger.info(paginas === 0 ? 'Marcas comprobadas: ninguna' : `Marcas comprobadas: solo [PENDIENTE], en ${paginas} páginas`);
      },
    },
  };
}
