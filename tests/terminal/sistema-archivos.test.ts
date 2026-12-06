import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buscar, construirSistema, lineasCanal, resolver, rutaTexto } from '../../src/lib/terminal/sistema-archivos.ts';
import { canal } from '../../src/content/contacto.ts';
import { situaciones } from '../../src/content/inicio.ts';
import * as terminal from '../../src/content/terminal.ts';
import * as textosBlog from '../../src/content/blog.ts';
import { fuentes, retosDePrueba } from './fuentes.ts';

test('resolver entiende ~, /, . y ..', () => {
  assert.deepEqual(resolver([], 'inicio'), ['inicio']);
  assert.deepEqual(resolver(['inicio'], '..'), []);
  assert.deepEqual(resolver(['inicio'], '../sobre-mi/./recorrido.txt'), ['sobre-mi', 'recorrido.txt']);
  assert.deepEqual(resolver(['inicio'], '~'), []);
  assert.deepEqual(resolver(['inicio'], '~/contacto'), ['contacto']);
  assert.deepEqual(resolver(['inicio'], '/contacto/'), ['contacto']);
  // Subir por encima de la raíz se queda en la raíz.
  assert.deepEqual(resolver([], '../../..'), []);
});

test('resolver rechaza nombres raros y rutas demasiado largas', () => {
  for (const ruta of ['', '__proto__', 'INICIO', 'a b', '<script>', 'inicio/../.ssh', '-rf', 'a'.repeat(121)]) {
    assert.equal(resolver([], ruta), null, ruta);
  }
});

test('buscar solo encuentra nodos que existen de verdad', () => {
  const raiz = construirSistema(fuentes());
  assert.equal(buscar(raiz, ['inicio'])?.tipo, 'carpeta');
  assert.equal(buscar(raiz, ['inicio', 'situaciones.txt'])?.tipo, 'archivo');
  assert.equal(buscar(raiz, ['inicio', 'situaciones.txt', 'otra']), null);
  assert.equal(buscar(raiz, ['toString']), null);
  assert.equal(buscar(raiz, ['constructor']), null);
  assert.equal(buscar(raiz, ['hasOwnProperty']), null);
});

test('rutaTexto', () => {
  assert.equal(rutaTexto([]), '~');
  assert.equal(rutaTexto(['sobre-mi', 'recorrido.txt']), '~/sobre-mi/recorrido.txt');
});

test('retos/ solo existe si /retos está publicada', () => {
  assert.equal(buscar(construirSistema(fuentes()), ['retos']), null);
  const conRetos = construirSistema(fuentes({ retos: retosDePrueba }));
  assert.equal(buscar(conRetos, ['retos', 'cifras.txt'])?.tipo, 'archivo');
});

test('los datos que faltan salen como [PENDIENTE] y un total incompleto no se inventa', () => {
  const raiz = construirSistema(fuentes({ retos: retosDePrueba }));
  const cifras = buscar(raiz, ['retos', 'cifras.txt']);
  assert.ok(cifras?.tipo === 'archivo');
  const textos = cifras.lineas.flatMap((l) => ('texto' in l ? [l.texto] : []));
  assert.ok(textos.some((t) => t.startsWith('## Máquinas: [PENDIENTE]')));
  assert.ok(textos.includes('- Media: [PENDIENTE]'));
  assert.ok(textos.includes('## Challenges: 2'));
});

test('perfil-ctf.txt muestra el perfil de CTF y ctf.txt ya no lleva puntos', () => {
  const evento = { nombre: 'Evento', fecha: '2026-01-02', puesto: 7 };
  const raiz = construirSistema(fuentes({ retos: { ...retosDePrueba, datos: { ...retosDePrueba.datos, ctf: [evento] } } }));
  const perfil = buscar(raiz, ['retos', 'perfil-ctf.txt']);
  assert.ok(perfil?.tipo === 'archivo');
  const textos = perfil.lineas.flatMap((l) => ('texto' in l ? [l.texto] : []));
  assert.ok(textos.includes('Pwns totales: 4'));
  assert.ok(textos.includes('Puntos totales: [PENDIENTE]'));
  assert.ok(textos.includes('## Categoría más resuelta: Web'));
  assert.ok(textos.includes('1. Web · 3 flags'));
  assert.ok(textos.includes('2. [PENDIENTE] · [PENDIENTE] flags'));
  const ctf = buscar(raiz, ['retos', 'ctf.txt']);
  assert.ok(ctf?.tipo === 'archivo');
  const lineas = ctf.lineas.flatMap((l) => ('texto' in l ? [l.texto] : []));
  assert.ok(lineas.includes('puesto: 7'));
  assert.ok(lineas.every((t) => !t.toLowerCase().includes('puntos')));
});

test('perfiles.txt solo existe si hay algún perfil', () => {
  assert.equal(buscar(construirSistema(fuentes()), ['sobre-mi', 'perfiles.txt']), null);
  const raiz = construirSistema(fuentes({ perfiles: { github: 'https://github.com/prueba', hackTheBox: null } }));
  assert.equal(buscar(raiz, ['sobre-mi', 'perfiles.txt'])?.tipo, 'archivo');
});

test('inspiraciones.txt solo existe si alguna tiene nombre y frase, y sin huecos', () => {
  const conHuecos = { ...fuentes().sobreMi, inspiraciones: { ...fuentes().sobreMi.inspiraciones, personas: [{ id: 'a', nombre: 'Ana Pérez', frase: null }] } };
  assert.equal(buscar(construirSistema(fuentes({ sobreMi: conHuecos })), ['sobre-mi', 'inspiraciones.txt']), null);
  const personas = [
    { id: 'a', nombre: 'Ana Pérez', frase: 'Una frase de prueba.' },
    { id: 'b', nombre: null, frase: null },
  ];
  const completa = { ...fuentes().sobreMi, inspiraciones: { ...fuentes().sobreMi.inspiraciones, personas } };
  const archivo = buscar(construirSistema(fuentes({ sobreMi: completa })), ['sobre-mi', 'inspiraciones.txt']);
  assert.ok(archivo?.tipo === 'archivo');
  const textos = archivo.lineas.map((l) => ('texto' in l ? l.texto : ''));
  assert.ok(textos.includes('## Ana Pérez'));
  assert.ok(textos.includes('«Una frase de prueba.»'));
  assert.ok(textos.every((t) => !t.includes('[PENDIENTE]')));
});

test('el contenido sale de src/content, sin copiarlo', () => {
  const raiz = construirSistema(fuentes());
  const recorrido = buscar(raiz, ['sobre-mi', 'recorrido.txt']);
  assert.ok(recorrido?.tipo === 'archivo');
  assert.ok(recorrido.lineas.some((l) => 'texto' in l && l.texto.includes('ISO/IEC 27001')));
});

test('recorrido.txt cuenta las etapas sin marcas de negrita y con el enlace externo', () => {
  const recorrido = buscar(construirSistema(fuentes()), ['sobre-mi', 'recorrido.txt']);
  assert.ok(recorrido?.tipo === 'archivo');
  const textos = recorrido.lineas.map((l) => ('texto' in l ? l.texto : ''));
  assert.ok(textos.every((t) => !t.includes('**')));
  assert.ok(textos.includes('## hasta 2020 · Trasteando'));
  assert.ok(textos.includes('// 05 · etapa'));
  assert.ok(recorrido.lineas.some((l) => l.tipo === 'enlace' && l.externo === true && l.href.startsWith('https://')));
  for (const nombre of ['lo-que-se-hacer.txt', 'fuera-del-teclado.txt', 'codigo-de-honor.txt']) {
    assert.equal(buscar(construirSistema(fuentes()), ['sobre-mi', nombre])?.tipo, 'archivo', nombre);
  }
});

test('lineasCanal se adapta al canal activo', () => {
  assert.equal(lineasCanal({ canal: 'placeholder' }, canal, terminal.canal)[0]?.tipo, 'texto');
  const [correo] = lineasCanal({ canal: 'email', email: 'hola@ejemplo.com', asunto: 'Hola & adiós' }, canal, terminal.canal);
  assert.ok(correo?.tipo === 'enlace');
  assert.equal(correo.href, 'mailto:hola@ejemplo.com?subject=Hola%20%26%20adi%C3%B3s');
  const [externo] = lineasCanal({ canal: 'enlace', url: 'https://ejemplo.com', etiqueta: 'Agenda' }, canal, terminal.canal);
  assert.ok(externo?.tipo === 'enlace' && externo.externo === true);
});

test('cada situación enlaza a /contacto con su id de la lista cerrada', () => {
  const archivo = buscar(construirSistema(fuentes()), ['inicio', 'situaciones.txt']);
  assert.ok(archivo?.tipo === 'archivo');
  const hrefs = archivo.lineas.flatMap((l) => (l.tipo === 'enlace' ? [l.href] : []));
  assert.deepEqual(
    hrefs,
    situaciones.lista.map((s) => `/contacto?situacion=${s.id}`),
  );
});

test('canal.txt enlaza a /contacto salvo si el canal ya es el formulario', () => {
  const enlaces = (c: Parameters<typeof fuentes>[0]) => {
    const archivo = buscar(construirSistema(fuentes(c)), ['contacto', 'canal.txt']);
    assert.ok(archivo?.tipo === 'archivo');
    return archivo.lineas.filter((l) => l.tipo === 'enlace' && l.href === '/contacto').length;
  };
  assert.equal(enlaces({}), 1);
  assert.equal(enlaces({ canal: { canal: 'formulario', accion: 'https://ejemplo.com/enviar' } }), 1);
});

test('blog/ solo existe si hay entradas publicadas y cada ficha enlaza a su entrada', () => {
  assert.equal(buscar(construirSistema(fuentes()), ['blog']), null);
  assert.equal(buscar(construirSistema(fuentes({ blog: { entradas: [], textos: textosBlog } })), ['blog']), null);
  const entradas = [{ slug: 'copias', titulo: 'Copias', descripcion: 'Desc', fecha: '2026-12-05', etiquetas: ['pymes'], minutos: 3 }];
  const raiz = construirSistema(fuentes({ blog: { entradas, textos: textosBlog } }));
  const ficha = buscar(raiz, ['blog', 'copias.txt']);
  assert.ok(ficha?.tipo === 'archivo');
  const textos = ficha.lineas.flatMap((l) => ('texto' in l ? [l.texto] : []));
  assert.ok(textos.includes('5 de diciembre de 2026 · 3 min de lectura'));
  assert.ok(textos.includes('#pymes'));
  const enlaces = ficha.lineas.flatMap((l) => (l.tipo === 'enlace' ? [l.href] : []));
  assert.deepEqual(enlaces, ['/blog/copias']);
});
