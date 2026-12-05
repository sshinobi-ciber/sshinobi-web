import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filtroSitemap, rutasFueraDelSitemap } from '../src/lib/sitemap.ts';

test('fuera del sitemap: 404 y terminal siempre; legales y retos mientras no se publiquen', () => {
  assert.deepEqual(rutasFueraDelSitemap({ legalIndexable: false, retosPublicados: false }), ['/404', '/terminal', '/aviso-legal', '/privacidad', '/retos']);
  assert.deepEqual(rutasFueraDelSitemap({ legalIndexable: true, retosPublicados: true }), ['/404', '/terminal']);
  assert.deepEqual(rutasFueraDelSitemap({ legalIndexable: true, retosPublicados: false }), ['/404', '/terminal', '/retos']);
});

test('el filtro compara la ruta exacta, con o sin barra final', () => {
  const entra = filtroSitemap(rutasFueraDelSitemap({ legalIndexable: false, retosPublicados: false }));
  for (const sí of ['https://sshinobi.com/', 'https://sshinobi.com/sobre-mi', 'https://sshinobi.com/blog', 'https://sshinobi.com/blog/retos-de-la-semana']) {
    assert.ok(entra(sí), sí);
  }
  for (const no of ['https://sshinobi.com/retos', 'https://sshinobi.com/retos/', 'https://sshinobi.com/terminal', 'https://sshinobi.com/404', 'https://sshinobi.com/privacidad']) {
    assert.ok(!entra(no), no);
  }
});
