// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { legal } from './src/config/legal.ts';
import { comprobarCsp } from './src/integraciones/comprobar-csp.ts';
import { comprobarMarcas } from './src/integraciones/comprobar-marcas.ts';
import { securityTxt } from './src/integraciones/security-txt.ts';
import { retos } from './src/lib/retos.ts';
import { filtroSitemap, rutasFueraDelSitemap } from './src/lib/sitemap.ts';

// URL pública del sitio (también se usa para canonical, Open Graph y sitemap).
// Si cambia el dominio, cámbialo aquí y en src/config/site.ts.
const SITE = 'https://sshinobi.com';

// Rutas que NO deben aparecer en el sitemap: ver src/lib/sitemap.ts (con tests).
const RUTAS_FUERA_DEL_SITEMAP = rutasFueraDelSitemap({ legalIndexable: legal.indexable, retosPublicados: retos.publicar });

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
  markdown: {
    // Prism pinta el código con clases (estilos en src/styles/blog.css). Shiki, el valor
    // por defecto, usa atributos style="", que la CSP bloquea. Ver DECISIONES.md.
    syntaxHighlight: 'prism',
  },
  devToolbar: { enabled: false },
  integrations: [
    // /.well-known/security.txt (ver src/config/seguridad.ts)
    securityTxt(),
    sitemap({ filter: filtroSitemap(RUTAS_FUERA_DEL_SITEMAP) }),
    // Hace fallar el build si dist/ tiene <style>, style="", on*="" o <script> en línea.
    comprobarCsp(),
    // Falla si una página muestra [REVISAR], [PROVISIONAL], [AÑOS] o [DECIDIR]; avisa con [PENDIENTE].
    comprobarMarcas(),
  ],
});
