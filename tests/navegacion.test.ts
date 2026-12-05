import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filtrarNavegacion, RUTAS_OPCIONALES } from '../src/lib/navegacion.ts';
import { site } from '../src/config/site.ts';

const hrefs = (retos: boolean, blog: boolean) => filtrarNavegacion(site.navegacion, { retos, blog }).map((e) => e.href);

test('el menú oculta /retos y /blog mientras no estén publicados', () => {
  assert.deepEqual(hrefs(false, false), ['/', '/sobre-mi', '/contacto']);
  assert.deepEqual(hrefs(true, false), ['/', '/sobre-mi', '/retos', '/contacto']);
  assert.deepEqual(hrefs(false, true), ['/', '/sobre-mi', '/blog', '/contacto']);
  assert.deepEqual(hrefs(true, true), ['/', '/sobre-mi', '/retos', '/blog', '/contacto']);
});

test('las páginas fijas siempre están y en el orden de site.ts', () => {
  for (const retos of [true, false]) {
    for (const blog of [true, false]) {
      const lista = hrefs(retos, blog);
      for (const fija of ['/', '/sobre-mi', '/contacto']) assert.ok(lista.includes(fija), fija);
      const orden = site.navegacion.map((e) => e.href).filter((h) => lista.includes(h));
      assert.deepEqual(lista, orden);
    }
  }
});

test('las secciones opcionales existen en la navegación de site.ts', () => {
  for (const ruta of Object.values(RUTAS_OPCIONALES)) assert.ok(site.navegacion.some((e) => e.href === ruta), ruta);
});

test('filtrarNavegacion no modifica la lista original', () => {
  const antes = site.navegacion.length;
  filtrarNavegacion(site.navegacion, { retos: false, blog: false });
  assert.equal(site.navegacion.length, antes);
});
