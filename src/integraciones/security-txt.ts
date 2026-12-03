/**
 * Integración de Astro que escribe dist/.well-known/security.txt (RFC 9116)
 * al terminar el build, con los datos de src/config/seguridad.ts.
 *
 * Si el contacto está pendiente:
 * - en local se genera igualmente, con «[PENDIENTE]» y un aviso, para revisarlo;
 * - en el build de Cloudflare Workers (variable WORKERS_CI=1) NO se publica: es mejor no tener
 *   security.txt que tener uno sin contacto válido.
 */
import fs from 'node:fs';
import type { AstroIntegration } from 'astro';
import { seguridad } from '../config/seguridad';
import { PENDIENTE, tieneValor } from '../lib/pendiente';

const DIA_MS = 24 * 60 * 60 * 1000;

export function textoSecurityTxt(sitio: string, ahora: Date): string {
  const caduca = new Date(ahora.getTime() + seguridad.caducidadDias * DIA_MS);
  caduca.setUTCHours(0, 0, 0, 0);
  const pendiente = !tieneValor(seguridad.contacto);
  return [
    ...(pendiente
      ? [
          `# ${PENDIENTE} Falta el contacto (src/config/seguridad.ts).`,
          '# NO DESPLEGAR ASÍ: en el build de Cloudflare este archivo se omite hasta que haya contacto.',
          '',
        ]
      : []),
    `Contact: ${seguridad.contacto ?? PENDIENTE}`,
    `Expires: ${caduca.toISOString().replace('.000Z', 'Z')}`,
    `Preferred-Languages: ${seguridad.idiomas.join(', ')}`,
    `Canonical: ${new URL('/.well-known/security.txt', sitio).href}`,
    '',
  ].join('\n');
}

export function securityTxt(): AstroIntegration {
  let sitio = '';
  return {
    name: 'security-txt',
    hooks: {
      'astro:config:done': ({ config }) => {
        sitio = config.site ?? '';
      },
      'astro:build:done': ({ dir, logger }) => {
        const pendiente = !tieneValor(seguridad.contacto);
        if (pendiente && process.env['WORKERS_CI'] === '1') {
          logger.warn('security.txt NO publicado: falta el contacto en src/config/seguridad.ts');
          return;
        }
        const carpeta = new URL('.well-known/', dir);
        fs.mkdirSync(carpeta, { recursive: true });
        fs.writeFileSync(new URL('security.txt', carpeta), textoSecurityTxt(sitio, new Date()));
        if (pendiente) logger.warn('security.txt generado con contacto [PENDIENTE]: no desplegar así');
        else logger.info('security.txt generado');
      },
    },
  };
}
