import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearInterprete, LARGO_MAXIMO_ENTRADA, MAXIMO_HISTORIAL, type Resultado } from '../../src/lib/terminal/interprete.ts';
import { construirSistema } from '../../src/lib/terminal/sistema-archivos.ts';
import type { Linea } from '../../src/lib/terminal/salida.ts';
import * as terminal from '../../src/content/terminal.ts';
import { fuentes } from './fuentes.ts';

function nuevo() {
  return crearInterprete({
    raiz: construirSistema(fuentes()),
    paginas: new Map([
      ['inicio', '/'],
      ['sobre-mi', '/sobre-mi'],
      ['contacto', '/contacto'],
    ]),
    textos: terminal,
    ahora: () => new Date(2026, 11, 5, 10, 30),
  });
}

/** Todos los textos de un resultado, para buscar en ellos. */
const textos = (r: Resultado): string[] =>
  r.lineas.flatMap((l: Linea) => (l.tipo === 'opciones' ? l.elementos.map((e) => e.texto) : [l.texto]));

const esError = (r: Resultado) => r.lineas.length > 0 && r.lineas.every((l) => l.tipo === 'error');

test('help lista todos los comandos de la lista cerrada y ningún huevo de pascua', () => {
  const lineas = textos(nuevo().ejecutar('help'));
  for (const c of terminal.COMANDOS) assert.ok(lineas.some((l) => l.startsWith(terminal.ayuda[c].uso)), c);
  const listados = new Set(lineas.map((l) => l.split(' ')[0]));
  for (const h of terminal.huevos) assert.ok(!listados.has(h.patron.split(' ')[0]), h.patron);
});

test('los botones táctiles son comandos de la lista cerrada que funcionan', () => {
  const t = nuevo();
  for (const atajo of terminal.atajos) {
    const comandos: readonly string[] = terminal.COMANDOS;
    assert.ok(comandos.includes(atajo.split(' ')[0] ?? ''), atajo);
    assert.ok(!esError(t.ejecutar(atajo)), atajo);
  }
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
  assert.ok(textos(t.ejecutar('ls')).includes('recorrido.txt'));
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

test('los comandos informativos ya no existen: su contenido está en archivos', () => {
  const t = nuevo();
  for (const c of ['contacto', 'situaciones', 'frase']) assert.ok(esError(t.ejecutar(c)), c);
  assert.deepEqual(textos(t.ejecutar('ls inicio')), ['frase-del-dia.txt', 'situaciones.txt', 'como-trabajo.txt', 'hablemos.txt']);
  assert.ok(textos(t.ejecutar('cat inicio/frase-del-dia.txt')).includes('Frase de prueba'));
  assert.ok(!esError(t.ejecutar('cat contacto/canal.txt')));
});

test('whoami solo dice el usuario', () => {
  assert.deepEqual(textos(nuevo().ejecutar('whoami')), ['invitado']);
});

test('echo devuelve el texto tal cual, como dato y sin escribir nada', () => {
  const t = nuevo();
  assert.deepEqual(t.ejecutar('echo Hola   Mundo').lineas, [{ tipo: 'texto', texto: 'Hola Mundo' }]);
  // Sale como texto plano: la vista lo pinta con textContent.
  assert.deepEqual(t.ejecutar('echo <img src=x onerror=alert(1)').lineas, [{ tipo: 'texto', texto: '<img src=x onerror=alert(1)' }]);
  assert.ok(esError(t.ejecutar('echo hola > inicio/hablemos.txt')));
  assert.deepEqual(textos(t.ejecutar('echo')), ['']);
  assert.equal(t.ejecutar('echo exit').accion, undefined);
});

test('id, hostname y uname dan datos ficticios', () => {
  const t = nuevo();
  assert.deepEqual(textos(t.ejecutar('id')), ['uid=1000(invitado) gid=1000(invitado) groups=1000(invitado)']);
  assert.deepEqual(textos(t.ejecutar('hostname')), ['sshinobi']);
  assert.deepEqual(textos(t.ejecutar('uname')), [terminal.sistema.nucleo]);
  assert.ok(textos(t.ejecutar('uname -a'))[0]?.includes('sshinobi'));
  assert.ok(esError(t.ejecutar('uname -x')));
  assert.ok(esError(t.ejecutar('uname -a -r')));
  assert.ok(esError(t.ejecutar('uname constructor')));
});

test('los comandos sin argumentos los rechazan', () => {
  const t = nuevo();
  for (const c of ['pwd', 'whoami', 'id', 'hostname', 'history', 'clear', 'date', 'exit']) {
    const r = t.ejecutar(`${c} algo`);
    assert.ok(esError(r), c);
    assert.equal(r.accion, undefined, c);
  }
});

test('clear, exit y date', () => {
  const t = nuevo();
  assert.deepEqual(t.ejecutar('clear').accion, { tipo: 'limpiar' });
  assert.deepEqual(t.ejecutar('exit').accion, { tipo: 'salir' });
  assert.match(textos(t.ejecutar('date'))[0] ?? '', /5 de diciembre de 2026/);
});

test('cada huevo de pascua responde con su texto y no hace nada más', () => {
  const t = nuevo();
  for (const h of terminal.huevos) {
    const r = t.ejecutar(`${h.patron.toUpperCase()} /bin/bash`);
    assert.deepEqual(textos(r), [...h.respuesta], h.patron);
    assert.equal(r.accion, undefined, h.patron);
  }
  assert.equal(t.prompt(), 'invitado@sshinobi:~$');
});

test('gana el patrón más largo y hay que encajar palabras enteras', () => {
  const t = nuevo();
  const respuesta = (patron: string) => terminal.huevos.find((h) => h.patron === patron)?.respuesta;
  assert.deepEqual(textos(t.ejecutar('sudo su')), respuesta('sudo su'));
  assert.deepEqual(textos(t.ejecutar('sudo ls')), respuesta('sudo'));
  assert.deepEqual(textos(t.ejecutar('su -')), respuesta('su'));
  assert.ok(esError(t.ejecutar('chmod 777 inicio')));
  assert.ok(esError(t.ejecutar('sus')));
});

test('los patrones son válidos y ninguno tapa un comando suelto', () => {
  const comandos: readonly string[] = terminal.COMANDOS;
  const vistos = new Set<string>();
  for (const { patron, respuesta } of terminal.huevos) {
    assert.match(patron, /^\S+( \S+)*$/, patron);
    assert.equal(patron, patron.toLowerCase(), patron);
    assert.ok(!comandos.includes(patron), patron);
    assert.ok(!vistos.has(patron), `repetido: ${patron}`);
    assert.ok(respuesta.length > 0, patron);
    vistos.add(patron);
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
  assert.deepEqual(t.completar('c').opciones, ['cd', 'cat', 'clear']);
  assert.equal(t.completar('cd so').entrada, 'cd sobre-mi/');
  assert.equal(t.completar('cat sobre-mi/rec').entrada, 'cat sobre-mi/recorrido.txt ');
  assert.equal(t.completar('open con').entrada, 'open contacto ');
  assert.equal(t.completar('cat inicio/fr').entrada, 'cat inicio/frase-del-dia.txt ');
  // Los huevos de pascua no se autocompletan y lo desconocido no cambia.
  assert.equal(t.completar('su').entrada, 'su');
  assert.equal(t.completar('cat ../../x').entrada, 'cat ../../x');
  assert.equal(t.completar('').entrada, '');
});
