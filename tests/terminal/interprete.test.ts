import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearInterprete, LARGO_MAXIMO_ENTRADA, MAXIMO_HISTORIAL, type Resultado } from '../../src/lib/terminal/interprete.ts';
import { construirSistema } from '../../src/lib/terminal/sistema-archivos.ts';
import type { Linea } from '../../src/lib/terminal/salida.ts';
import * as terminal from '../../src/content/terminal.ts';
import { situaciones } from '../../src/content/inicio.ts';
import { fuentes } from './fuentes.ts';

function nuevo() {
  return crearInterprete({
    raiz: construirSistema(fuentes()),
    paginas: new Map([
      ['inicio', '/'],
      ['sobre-mi', '/sobre-mi'],
      ['contacto', '/contacto'],
    ]),
    situaciones: situaciones.lista,
    frases: ['uno', 'dos'],
    contacto: [{ tipo: 'texto', texto: 'canal' }],
    quienSoy: [{ tipo: 'texto', texto: 'yo' }],
    textos: terminal,
    ahora: () => new Date(2026, 11, 5, 10, 30),
  });
}

/** Todos los textos de un resultado, para buscar en ellos. */
const textos = (r: Resultado): string[] =>
  r.lineas.flatMap((l: Linea) => (l.tipo === 'opciones' ? l.elementos.map((e) => e.texto) : [l.texto]));

const esError = (r: Resultado) => r.lineas.length > 0 && r.lineas.every((l) => l.tipo === 'error');

test('help lista todos los comandos de la lista cerrada y ningún huevo de pascua', () => {
  const salida = textos(nuevo().ejecutar('help')).join('\n');
  for (const c of terminal.COMANDOS) assert.ok(salida.includes(terminal.ayuda[c].uso), c);
  for (const h of terminal.HUEVOS) assert.ok(!salida.includes(h), h);
});

test('un comando desconocido sugiere help y no rompe nada', () => {
  const t = nuevo();
  for (const entrada of ['rmdir', '__proto__', 'constructor', 'toString', 'hasOwnProperty', '<img src=x onerror=alert(1)>', 'eval(1)']) {
    const r = t.ejecutar(entrada);
    assert.ok(esError(r), entrada);
    assert.ok(textos(r)[0]?.includes('help'), entrada);
    assert.equal(r.accion, undefined);
  }
});

test('ls, cd y pwd recorren el árbol', () => {
  const t = nuevo();
  assert.deepEqual(textos(t.ejecutar('ls')), ['inicio/', 'sobre-mi/', 'contacto/']);
  assert.equal(t.ejecutar('cd sobre-mi').lineas.length, 0);
  assert.equal(t.prompt(), 'invitado@sshinobi:~/sobre-mi$');
  assert.deepEqual(textos(t.ejecutar('pwd')), ['~/sobre-mi']);
  assert.ok(textos(t.ejecutar('ls')).includes('historia.txt'));
  t.ejecutar('cd ..');
  assert.deepEqual(textos(t.ejecutar('pwd')), ['~']);
  t.ejecutar('cd contacto');
  t.ejecutar('cd');
  assert.deepEqual(textos(t.ejecutar('pwd')), ['~']);
});

test('ls ofrece botones con rutas absolutas', () => {
  const [linea] = nuevo().ejecutar('ls inicio').lineas;
  assert.ok(linea?.tipo === 'opciones');
  assert.ok(linea.elementos.some((e) => e.comando === 'cat ~/inicio/situaciones.txt'));
});

test('ls admite -la por costumbre pero rechaza otras opciones', () => {
  const t = nuevo();
  assert.ok(!esError(t.ejecutar('ls -la')));
  assert.ok(esError(t.ejecutar('ls -R')));
});

test('cd y cat validan rutas', () => {
  const t = nuevo();
  assert.ok(esError(t.ejecutar('cd no-existe')));
  assert.ok(esError(t.ejecutar('cd inicio/situaciones.txt')));
  assert.ok(esError(t.ejecutar('cat inicio')));
  assert.ok(esError(t.ejecutar('cat ../../etc/passwd')));
  assert.ok(esError(t.ejecutar('cat')));
  assert.equal(t.prompt(), 'invitado@sshinobi:~$');
  assert.ok(textos(t.ejecutar('cat inicio/situaciones.txt')).length > 3);
  assert.ok(textos(t.ejecutar('CAT ~/Inicio/Situaciones.TXT')).length > 3);
});

test('open solo abre páginas de la lista cerrada', () => {
  const t = nuevo();
  assert.deepEqual(t.ejecutar('open sobre-mi').accion, { tipo: 'abrir', href: '/sobre-mi' });
  assert.deepEqual(t.ejecutar('open /contacto').accion, { tipo: 'abrir', href: '/contacto' });
  assert.deepEqual(t.ejecutar('open ~').accion, { tipo: 'abrir', href: '/' });
  for (const malo of ['retos', 'https://ejemplo.com', '//ejemplo.com', 'javascript:alert(1)', '../aviso-legal', 'toString']) {
    const r = t.ejecutar(`open ${malo}`);
    assert.equal(r.accion, undefined, malo);
    assert.ok(esError(r), malo);
  }
});

test('situaciones solo enlaza ids de la lista cerrada', () => {
  const t = nuevo();
  const r = t.ejecutar('situaciones plan');
  const enlace = r.lineas.find((l) => l.tipo === 'enlace');
  assert.ok(enlace?.tipo === 'enlace');
  assert.equal(enlace.href, '/contacto?situacion=plan');
  assert.ok(esError(t.ejecutar('situaciones plan&x=1')));
  assert.ok(esError(t.ejecutar('situaciones "><script>')));
});

test('los comandos sin argumentos los rechazan', () => {
  const t = nuevo();
  for (const c of ['pwd', 'whoami', 'contacto', 'frase', 'history', 'clear', 'date', 'exit']) {
    const r = t.ejecutar(`${c} algo`);
    assert.ok(esError(r), c);
    assert.equal(r.accion, undefined, c);
  }
});

test('clear, exit, frase y date', () => {
  const t = nuevo();
  assert.deepEqual(t.ejecutar('clear').accion, { tipo: 'limpiar' });
  assert.deepEqual(t.ejecutar('exit').accion, { tipo: 'salir' });
  assert.ok(['uno', 'dos'].includes(textos(t.ejecutar('frase'))[0] ?? ''));
  assert.match(textos(t.ejecutar('date'))[0] ?? '', /5 de diciembre de 2026/);
});

test('huevos de pascua', () => {
  const t = nuevo();
  for (const h of terminal.HUEVOS) {
    const r = t.ejecutar(`${h} -rf /`);
    assert.ok(!esError(r), h);
    assert.equal(r.accion, undefined);
  }
});

test('la entrada tiene un tamaño máximo y el historial también', () => {
  const t = nuevo();
  assert.ok(esError(t.ejecutar('a'.repeat(LARGO_MAXIMO_ENTRADA + 1))));
  assert.equal(t.historial().length, 0);
  for (let i = 0; i < MAXIMO_HISTORIAL + 10; i++) t.ejecutar('pwd');
  assert.equal(t.historial().length, MAXIMO_HISTORIAL);
  assert.equal(t.ejecutar('   ').lineas.length, 0);
});

test('autocompletado de comandos y rutas', () => {
  const t = nuevo();
  assert.equal(t.completar('wh').entrada, 'whoami ');
  assert.deepEqual(t.completar('c').opciones, ['cd', 'cat', 'contacto', 'clear']);
  assert.equal(t.completar('cd so').entrada, 'cd sobre-mi/');
  assert.equal(t.completar('cat sobre-mi/hi').entrada, 'cat sobre-mi/historia.txt ');
  assert.equal(t.completar('open con').entrada, 'open contacto ');
  assert.equal(t.completar('situaciones inc').entrada, 'situaciones incidente ');
  // Los huevos de pascua no se autocompletan y lo desconocido no cambia.
  assert.equal(t.completar('su').entrada, 'su');
  assert.equal(t.completar('cat ../../x').entrada, 'cat ../../x');
  assert.equal(t.completar('').entrada, '');
});
