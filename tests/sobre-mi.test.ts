import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trozos } from '../src/lib/negritas.ts';
import {
  etiquetaEtapa,
  etiquetaSolape,
  iniciales,
  inspiracionesCompletas,
  perfilesVisibles,
  practicaVisible,
  problemasEtapas,
  problemasInspiraciones,
} from '../src/lib/sobre-mi.ts';
import { fueraDelTeclado, inspiraciones, loQueSeHacer, recorrido, type Etapa, type Inspiracion } from '../src/content/sobre-mi.ts';

const descripciones = { github: 'Código.', hackTheBox: 'Retos.' };

test('perfilesVisibles solo devuelve los que tienen URL', () => {
  assert.deepEqual(perfilesVisibles({ github: null, hackTheBox: null }, descripciones), []);
  assert.deepEqual(perfilesVisibles({ github: '  ', hackTheBox: null }, descripciones), []);
  assert.deepEqual(
    perfilesVisibles({ github: null, hackTheBox: 'https://app.hackthebox.com/profile/1' }, descripciones).map((p) => p.nombre),
    ['Hack The Box'],
  );
  assert.deepEqual(
    perfilesVisibles({ github: 'https://github.com/x', hackTheBox: 'https://app.hackthebox.com/profile/1' }, descripciones).map((p) => p.nombre),
    ['GitHub', 'Hack The Box'],
  );
});

test('la tarjeta de retos solo aparece si publicar es true, y la sección solo si hay algo', () => {
  const github = perfilesVisibles({ github: 'https://github.com/x', hackTheBox: null }, descripciones);
  assert.equal(practicaVisible(false, []), null);
  assert.deepEqual(practicaVisible(true, []), { retos: true, perfiles: [] });
  assert.deepEqual(practicaVisible(false, github), { retos: false, perfiles: github });
  assert.equal(practicaVisible(true, github)?.retos, true);
});

test('etiquetaEtapa numera con dos cifras desde 1', () => {
  assert.equal(etiquetaEtapa(0, 'etapa'), '01 · etapa');
  assert.equal(etiquetaEtapa(4, 'etapa'), '05 · etapa');
  assert.equal(etiquetaEtapa(11, 'etapa'), '12 · etapa');
});

test('etiquetaSolape nombra la etapa anterior, contada desde 1', () => {
  assert.equal(etiquetaSolape(2, 'en paralelo con la etapa'), 'en paralelo con la etapa 2');
  assert.equal(etiquetaSolape(1, 'en paralelo con la etapa'), 'en paralelo con la etapa 1');
  assert.throws(() => etiquetaSolape(0, 'x'));
  assert.throws(() => etiquetaSolape(-1, 'x'));
});

test('en los datos reales, la etapa 3 se solapa con la 2', () => {
  const i = recorrido.etapas.findIndex((e) => e.solapaConAnterior === true);
  assert.equal(i, 2);
  assert.equal(etiquetaSolape(i, recorrido.etiquetaSolape), 'en paralelo con la etapa 2');
});

test('problemasEtapas detecta erratas en las etapas', () => {
  const base: Etapa = { id: 'uno', anios: '2020', titulo: 'Uno', parrafos: ['Texto.'] };
  assert.deepEqual(problemasEtapas([base]), []);
  assert.equal(problemasEtapas([{ ...base, solapaConAnterior: true }]).length, 1);
  assert.equal(problemasEtapas([base, { ...base }]).length, 1, 'id repetido');
  assert.equal(problemasEtapas([{ ...base, id: 'Con Espacios' }]).length, 1);
  assert.equal(problemasEtapas([{ ...base, parrafos: ['**sin cerrar'] }]).length, 1);
  assert.equal(problemasEtapas([{ ...base, parrafos: [] }]).length, 1);
  assert.equal(problemasEtapas([{ ...base, enlace: { texto: 'x', href: 'http://ejemplo.com' } }]).length, 1);
  assert.equal(problemasEtapas([{ ...base, anios: ' ' }]).length, 1);
});

test('los textos reales de /sobre-mi están bien escritos', () => {
  assert.deepEqual(problemasEtapas(recorrido.etapas), []);
  assert.equal(recorrido.etapas.length, 5);
  for (const t of loQueSeHacer.tarjetas) if (t.texto !== undefined) assert.doesNotThrow(() => trozos(t.texto ?? ''), t.titulo);
  assert.ok(fueraDelTeclado.aficiones.length > 0);
});

test('los textos de /sobre-mi no usan términos prohibidos (CLAUDE.md)', () => {
  const todo = JSON.stringify({ recorrido, loQueSeHacer, inspiraciones, fueraDelTeclado }).toLowerCase();
  for (const prohibido of ['certificado', 'experto', 'auditor', 'consultoría', 'años de experiencia', 'gratis', 'covid']) {
    assert.ok(!todo.includes(prohibido), prohibido);
  }
});

test('iniciales toma las dos primeras palabras', () => {
  assert.equal(iniciales('Mario Alonso Puig'), 'MA');
  assert.equal(iniciales('  ángel  '), 'Á');
  assert.equal(iniciales(null), '');
});

test('inspiracionesCompletas solo devuelve las que tienen nombre y frase', () => {
  const personas: Inspiracion[] = [
    { id: 'a', nombre: 'Ana', frase: 'Frase.' },
    { id: 'b', nombre: 'Bea', frase: null },
    { id: 'c', nombre: null, frase: 'Otra.' },
    { id: 'd', nombre: 'Dani', frase: '  ' },
  ];
  assert.deepEqual(inspiracionesCompletas(personas), [{ nombre: 'Ana', frase: 'Frase.' }]);
});

test('problemasInspiraciones detecta erratas', () => {
  const base: Inspiracion = { id: 'ana', nombre: 'Ana', frase: 'Frase.' };
  assert.deepEqual(problemasInspiraciones([base]), []);
  assert.equal(problemasInspiraciones([base, { ...base }]).length, 1, 'id repetido');
  assert.equal(problemasInspiraciones([{ ...base, id: 'Con Espacios' }]).length, 1);
  assert.equal(problemasInspiraciones([{ ...base, frase: '«Con comillas»' }]).length, 1);
  assert.equal(problemasInspiraciones([{ ...base, nombre: ' ' }]).length, 1);
  const cinco = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ ...base, id }));
  assert.equal(problemasInspiraciones(cinco).length, 1, 'más de 4');
});

test('las inspiraciones reales están bien escritas y son de 1 a 4', () => {
  assert.deepEqual(problemasInspiraciones(inspiraciones.personas), []);
  assert.ok(inspiraciones.personas.length >= 1 && inspiraciones.personas.length <= 4);
  assert.equal(inspiraciones.personas[0]?.nombre, 'Mario Alonso Puig');
});
