/**
 * Integración de Astro que, al terminar el build, revisa todo el HTML de dist/ y hace FALLAR
 * el build si encuentra algo que la CSP (sin 'unsafe-inline') bloquearía: <style>, style="",
 * on*="" o <script> ejecutable sin src. Así una entrada del blog con HTML en bruto, o un
 * componente nuevo, no llega a publicarse roto sin aviso. Reglas en src/lib/comprobar-csp.ts.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { infraccionesCsp } from '../lib/comprobar-csp.ts';

function archivosHtml(carpeta: string): string[] {
  return fs
    .readdirSync(carpeta, { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.html'))
    .map((f) => path.join(carpeta, f));
}

export function comprobarCsp(): AstroIntegration {
  return {
    name: 'comprobar-csp',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const raiz = fileURLToPath(dir);
        const archivos = archivosHtml(raiz);
        const errores = archivos.flatMap((archivo) =>
          infraccionesCsp(fs.readFileSync(archivo, 'utf8')).map(
            (i) => `${path.relative(raiz, archivo).split(path.sep).join('/')}:${i.linea}: ${i.motivo}`,
          ),
        );
        if (errores.length > 0) {
          throw new Error(
            `El HTML generado incumple la CSP (${errores.length}):\n- ${errores.join('\n- ')}\n` +
              'Mueve el CSS a un archivo .css y el JS a src/scripts/ o a un <script> procesado por Astro.',
          );
        }
        logger.info(`CSP comprobada: ${archivos.length} páginas sin estilos ni scripts en línea`);
      },
    },
  };
}
