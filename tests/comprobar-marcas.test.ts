import { test } from 'node:test';
import assert from 'node:assert/strict';
import { marcasEnHtml, resumenMarcas } from '../src/lib/comprobar-marcas.ts';

test('un HTML sin marcas no da nada', () => {
  assert.deepEqual(marcasEnHtml('<p>Texto normal [con corchetes] y PENDIENTE sin corchetes.</p>'), []);
});

test('[PENDIENTE] es un aviso y las demás marcas son errores, con su línea', () => {
  const html = '<p>uno</p>\n<p><span class="pendiente">[PENDIENTE]</span></p>\n<h1>[PROVISIONAL] Hola</h1>\n<p title="[REVISAR]">[AÑOS]</p>\n<p>[DECIDIR]</p>';
  assert.deepEqual(marcasEnHtml(html), [
    { marca: '[PENDIENTE]', linea: 2, gravedad: 'aviso' },
    { marca: '[PROVISIONAL]', linea: 3, gravedad: 'error' },
    { marca: '[REVISAR]', linea: 4, gravedad: 'error' },
    { marca: '[AÑOS]', linea: 4, gravedad: 'error' },
    { marca: '[DECIDIR]', linea: 5, gravedad: 'error' },
  ]);
});

test('también encuentra las marcas con los corchetes escapados', () => {
  const marcas = marcasEnHtml('<p>&#91;REVISAR&#93; &lbrack;A&Ntilde;OS&rbrack;</p>');
  assert.deepEqual(
    marcas.map((m) => m.marca),
    ['[REVISAR]', '[AÑOS]'],
  );
});

test('resumenMarcas cuenta por tipo', () => {
  assert.equal(resumenMarcas(marcasEnHtml('[PENDIENTE] [PENDIENTE] [REVISAR]')), '[PENDIENTE] ×2, [REVISAR] ×1');
  assert.equal(resumenMarcas([]), '');
});
