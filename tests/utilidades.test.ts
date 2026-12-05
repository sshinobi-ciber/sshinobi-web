import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rutaLimpia } from '../src/lib/ruta.ts';
import { indiceDelDia } from '../src/lib/frase.ts';
import { PENDIENTE, tieneValor } from '../src/lib/pendiente.ts';
import { esIdSituacion, situaciones, IDS_SITUACION } from '../src/content/inicio.ts';

test('rutaLimpia normaliza las rutas del build', () => {
  assert.equal(rutaLimpia('/'), '/');
  assert.equal(rutaLimpia('/index.html'), '/');
  assert.equal(rutaLimpia('/contacto.html'), '/contacto');
  assert.equal(rutaLimpia('/sobre-mi/'), '/sobre-mi');
  assert.equal(rutaLimpia('/sobre-mi'), '/sobre-mi');
  assert.equal(rutaLimpia('/blog/mi-entrada.html'), '/blog/mi-entrada');
  assert.equal(rutaLimpia('/blog/index.html'), '/blog');
});

test('indiceDelDia: misma frase todo el día, cambia al día siguiente y siempre dentro de la lista', () => {
  const manana = indiceDelDia(new Date(2026, 11, 5, 0, 1), 7);
  assert.equal(indiceDelDia(new Date(2026, 11, 5, 23, 59), 7), manana);
  assert.equal(indiceDelDia(new Date(2026, 11, 6, 0, 1), 7), (manana + 1) % 7);
  for (let dia = 0; dia < 400; dia++) {
    const i = indiceDelDia(new Date(2026, 0, 1 + dia), 7);
    assert.ok(Number.isInteger(i) && i >= 0 && i < 7);
  }
  assert.equal(indiceDelDia(new Date(1960, 0, 1), 7) >= 0, true);
  assert.equal(indiceDelDia(new Date(), 0), 0);
});

test('tieneValor y la marca [PENDIENTE]', () => {
  assert.equal(PENDIENTE, '[PENDIENTE]');
  assert.ok(tieneValor('dato'));
  for (const vacio of [null, undefined, '', '   ']) assert.ok(!tieneValor(vacio), String(vacio));
});

test('esIdSituacion solo acepta ids de la lista cerrada', () => {
  for (const id of IDS_SITUACION) assert.ok(esIdSituacion(id), id);
  for (const malo of ['', 'PLAN', 'plan ', 'plan&x=1', '__proto__', 'constructor', 'toString', null, undefined, 1, {}]) {
    assert.ok(!esIdSituacion(malo), String(malo));
  }
  assert.deepEqual(situaciones.lista.map((s) => s.id), [...IDS_SITUACION]);
});
