import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sinMarcas, trozos } from '../src/lib/negritas.ts';

test('trozos separa las **negritas** del resto del texto', () => {
  assert.deepEqual(trozos('Me gusta **trastear**.'), [
    { texto: 'Me gusta ', negrita: false },
    { texto: 'trastear', negrita: true },
    { texto: '.', negrita: false },
  ]);
  assert.deepEqual(trozos('**Todo**'), [{ texto: 'Todo', negrita: true }]);
  assert.deepEqual(trozos('Sin marcas & <etiquetas>'), [{ texto: 'Sin marcas & <etiquetas>', negrita: false }]);
  assert.deepEqual(trozos(''), []);
});

test('trozos rechaza negritas sin cerrar o vacías', () => {
  assert.throws(() => trozos('Me gusta **trastear.'), /sin cerrar/);
  assert.throws(() => trozos('Uno **dos** tres**'), /sin cerrar/);
  assert.throws(() => trozos('Vacía: **** aquí'), /vacía/);
});

test('sinMarcas quita los asteriscos y conserva el texto', () => {
  assert.equal(sinMarcas('Me gusta **trastear** y **Arduino**.'), 'Me gusta trastear y Arduino.');
});
