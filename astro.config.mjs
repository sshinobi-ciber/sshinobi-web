// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { legal } from './src/config/legal.ts';
import { securityTxt } from './src/integraciones/security-txt.ts';

// URL pública del sitio (también se usa para canonical, Open Graph y sitemap).
// Si cambia el dominio, cámbialo aquí y en src/config/site.ts.
const SITE = 'https://sshinobi.com';

// Rutas que NO deben aparecer en el sitemap: 404 y, mientras estén en preparación
// (legal.indexable = false en src/config/legal.ts), las páginas legales.
const RUTAS_FUERA_DEL_SITEMAP = ['/404', ...(legal.indexable ? [] : ['/aviso-legal', '/privacidad'])];

export default defineConfig({
  site: SITE,
  output: 'static',
  trailingSlash: 'never',
  build: {
    // URLs limpias: /aviso-legal en lugar de /aviso-legal/index.html o .html
    format: 'file',
    // CSP estricta: nunca CSS dentro del HTML, siempre en archivos .css propios.
    inlineStylesheets: 'never',
  },
  vite: {
    build: {
      // CSP estricta: nunca JS ni recursos incrustados en el HTML; todo como archivo.
      assetsInlineLimit: 0,
    },
  },
  devToolbar: { enabled: false },
  integrations: [
    // /.well-known/security.txt (ver src/config/seguridad.ts)
    securityTxt(),
    sitemap({
      filter: (page) =>
        !RUTAS_FUERA_DEL_SITEMAP.some((ruta) => new URL(page).pathname.replace(/\/$/, '') === ruta),
    }),
  ],
});
