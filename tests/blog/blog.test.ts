import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ETIQUETA,
  SLUG,
  escaparXml,
  fechaIso,
  fechaLegible,
  generarRss,
  jsonParaHtml,
  leerEntradasTerminal,
  minutosLectura,
  ordenar,
  publicadas,
  rutaEntrada,
  visibles,
  type EntradaTerminal,
} from '../../src/lib/blog.ts';

const entrada = (id: string, fecha: string, draft = false) => ({ id, data: { date: new Date(`${fecha}T00:00:00Z`), draft } });
const ids = (lista: readonly { id: string }[]) => lista.map((e) => e.id);

const coleccion = [entrada('vieja', '2026-01-10'), entrada('borrador', '2026-12-01', true), entrada('nueva', '2026-11-20')];

test('publicadas quita los borradores y ordena de más reciente a más antigua', () => {
  assert.deepEqual(ids(publicadas(coleccion)), ['nueva', 'vieja']);
  assert.deepEqual(ids(ordenar(coleccion)), ['borrador', 'nueva', 'vieja']);
});

test('los borradores solo se ven fuera de producción', () => {
  assert.deepEqual(ids(visibles(coleccion, true)), ['nueva', 'vieja']);
  assert.deepEqual(ids(visibles(coleccion, false)), ['borrador', 'nueva', 'vieja']);
  assert.deepEqual(visibles([entrada('solo', '2026-01-01', true)], true), []);
});

test('ordenar no cambia la lista original', () => {
  const copia = [...coleccion];
  ordenar(coleccion);
  assert.deepEqual(coleccion, copia);
});

test('minutosLectura: 200 palabras por minuto, como mínimo 1', () => {
  assert.equal(minutosLectura(''), 1);
  assert.equal(minutosLectura('hola'), 1);
  assert.equal(minutosLectura(Array(200).fill('palabra').join(' ')), 1);
  assert.equal(minutosLectura(Array(201).fill('palabra').join(' ')), 2);
  // Cuenta palabras con tildes y no cuenta la puntuación ni la sintaxis de Markdown.
  assert.equal(minutosLectura(Array(400).fill('**acción**,').join(' ')), 2);
});

test('fechas en UTC: el día no cambia con la zona horaria', () => {
  const fecha = new Date('2026-12-05T00:00:00Z');
  assert.equal(fechaIso(fecha), '2026-12-05');
  assert.equal(fechaLegible(fecha), '5 de diciembre de 2026');
});

test('SLUG y ETIQUETA', () => {
  for (const bueno of ['hola', 'copias-3-2-1', 'a1']) assert.ok(SLUG.test(bueno), bueno);
  for (const malo of ['', 'Hola', 'con espacio', '-empieza', 'acaba-', 'doble--guion', '../x', 'a/b', 'ñu', '__proto__']) assert.ok(!SLUG.test(malo), malo);
  for (const buena of ['rgpd', 'copias-de-seguridad', 'contraseñas', 'educación']) assert.ok(ETIQUETA.test(buena), buena);
  for (const mala of ['RGPD', 'con espacio', '#rgpd', '', 'a--b']) assert.ok(!ETIQUETA.test(mala), mala);
});

test('rutaEntrada solo acepta slugs válidos', () => {
  assert.equal(rutaEntrada('mi-entrada'), '/blog/mi-entrada');
  assert.throws(() => rutaEntrada('../aviso-legal'));
  assert.throws(() => rutaEntrada('https://ejemplo.com'));
});

test('escaparXml escapa los cinco caracteres especiales', () => {
  assert.equal(escaparXml(`<a href="x">Tom & Jerry's</a>`), '&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&apos;s&lt;/a&gt;');
});

test('generarRss: canal, elementos escapados y fecha del canal = la entrada más reciente', () => {
  const xml = generarRss({
    titulo: 'Blog & más',
    descripcion: 'Notas',
    sitio: 'https://ejemplo.com',
    idioma: 'es-ES',
    elementos: [
      { titulo: '<script>alert(1)</script>', descripcion: 'Uno', fecha: new Date('2026-11-20T00:00:00Z'), slug: 'uno', etiquetas: ['rgpd'] },
      { titulo: 'Dos', descripcion: 'Dos', fecha: new Date('2026-01-10T00:00:00Z'), slug: 'dos', etiquetas: [] },
    ],
  });
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"'));
  assert.ok(xml.includes('<title>Blog &amp; más</title>'));
  assert.ok(xml.includes('<title>&lt;script&gt;alert(1)&lt;/script&gt;</title>'));
  assert.ok(!xml.includes('<script>'));
  assert.ok(xml.includes('<link>https://ejemplo.com/blog/uno</link>'));
  assert.ok(xml.includes('<guid isPermaLink="true">https://ejemplo.com/blog/uno</guid>'));
  assert.ok(xml.includes('<category>rgpd</category>'));
  assert.ok(xml.includes('<lastBuildDate>Fri, 20 Nov 2026 00:00:00 GMT</lastBuildDate>'));
  assert.ok(xml.includes('href="https://ejemplo.com/blog/rss.xml" rel="self"'));
  assert.equal(xml.match(/<item>/g)?.length, 2);
});

test('generarRss sin elementos no inventa fecha y un slug malo hace fallar', () => {
  const base = { titulo: 't', descripcion: 'd', sitio: 'https://ejemplo.com', idioma: 'es-ES' };
  assert.ok(!generarRss({ ...base, elementos: [] }).includes('lastBuildDate'));
  assert.throws(() => generarRss({ ...base, elementos: [{ titulo: 't', descripcion: 'd', fecha: new Date(), slug: '../x', etiquetas: [] }] }));
});

const ficha: EntradaTerminal = { slug: 'uno', titulo: 'Uno', descripcion: 'Desc', fecha: '2026-11-20', etiquetas: ['rgpd'], minutos: 3 };

test('jsonParaHtml no deja que el texto cierre el <script>', () => {
  const json = jsonParaHtml([{ ...ficha, titulo: '</script><script>alert(1)</script>' }]);
  assert.ok(!json.includes('<'));
  assert.equal(leerEntradasTerminal(json)[0]?.titulo, '</script><script>alert(1)</script>');
});

test('leerEntradasTerminal acepta fichas válidas y descarta el resto', () => {
  assert.deepEqual(leerEntradasTerminal(JSON.stringify([ficha])), [ficha]);
  for (const vacio of [null, undefined, '', 'no es json', '{}', '"texto"', 'null']) assert.deepEqual(leerEntradasTerminal(vacio), [], String(vacio));
  const malas = [
    { ...ficha, slug: '../etc/passwd' },
    { ...ficha, slug: 'javascript:alert(1)' },
    { ...ficha, titulo: '' },
    { ...ficha, titulo: 'x'.repeat(91) },
    { ...ficha, descripcion: 42 },
    { ...ficha, fecha: '5/12/2026' },
    { ...ficha, etiquetas: ['Con Mayúsculas'] },
    { ...ficha, etiquetas: 'rgpd' },
    { ...ficha, minutos: 0 },
    { ...ficha, minutos: 1.5 },
    null,
    [ficha],
    'texto',
  ];
  assert.deepEqual(leerEntradasTerminal(JSON.stringify([...malas, ficha])), [ficha]);
});

test('las fichas leídas no se pueden modificar', () => {
  const [leida] = leerEntradasTerminal(JSON.stringify([ficha]));
  assert.ok(leida && Object.isFrozen(leida) && Object.isFrozen(leida.etiquetas));
});
