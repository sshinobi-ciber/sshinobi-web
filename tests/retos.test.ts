import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fechaLarga, numero, retos, sumaCompleta, validarRetos } from '../src/lib/retos.ts';

const valido = () => ({
  publicar: false,
  fuente: 'manual',
  actualizado: '2026-03-05',
  perfil: { usuario: 'prueba', rango: null, nivel: null },
  maquinas: [{ dificultad: 'Fácil', hechas: 3 }],
  challenges: [{ categoria: 'Web', hechos: null }],
  perfilCtf: {
    pwns: 10,
    puntos: null,
    ctfs: 5,
    categoriaMasResuelta: { nombre: 'Web', flags: 4, puntos: 1200 },
    categoriasMasJugadas: [
      { nombre: 'Web', flags: 4 },
      { nombre: 'Forensics', flags: null },
      { nombre: null, flags: null },
    ],
  },
  ctf: [{ nombre: 'Evento', fecha: null, puesto: 1 }],
});

test('el retos.json real es válido', () => {
  assert.equal(typeof retos.publicar, 'boolean');
  assert.deepEqual(validarRetos(JSON.parse(JSON.stringify(retos))), retos);
});

test('validarRetos acepta datos correctos y null como dato pendiente', () => {
  const r = validarRetos(valido());
  assert.equal(r.maquinas[0]?.hechas, 3);
  assert.equal(r.challenges[0]?.hechos, null);
  assert.equal(r.perfil.rango, null);
  assert.equal(r.perfilCtf.categoriaMasResuelta.puntos, 1200);
  assert.equal(r.perfilCtf.categoriasMasJugadas[1]?.flags, null);
});

test('validarRetos rechaza datos mal escritos y dice qué campo es', () => {
  const casos: [string, (d: ReturnType<typeof valido>) => unknown, RegExp][] = [
    ['raíz no objeto', () => [], /«raíz»/],
    ['publicar como texto', (d) => ({ ...d, publicar: 'true' }), /«publicar»/],
    ['fuente desconocida', (d) => ({ ...d, fuente: 'api' }), /«fuente»/],
    ['fecha con otro formato', (d) => ({ ...d, actualizado: '05/03/2026' }), /«actualizado»/],
    ['fecha imposible', (d) => ({ ...d, actualizado: '2026-13-45' }), /«actualizado»/],
    ['número negativo', (d) => ({ ...d, maquinas: [{ dificultad: 'Fácil', hechas: -1 }] }), /«maquinas\[0\]\.hechas»/],
    ['número con decimales', (d) => ({ ...d, challenges: [{ categoria: 'Web', hechos: 1.5 }] }), /«challenges\[0\]\.hechos»/],
    ['puesto 0', (d) => ({ ...d, ctf: [{ nombre: 'x', fecha: null, puesto: 0 }] }), /«ctf\[0\]\.puesto»/],
    ['perfil de CTF ausente', (d) => ({ ...d, perfilCtf: undefined }), /«perfilCtf»/],
    ['pwns como texto', (d) => ({ ...d, perfilCtf: { ...d.perfilCtf, pwns: '10' } }), /«perfilCtf\.pwns»/],
    ['categoría más resuelta ausente', (d) => ({ ...d, perfilCtf: { ...d.perfilCtf, categoriaMasResuelta: null } }), /«perfilCtf\.categoriaMasResuelta»/],
    [
      'más de 3 categorías más jugadas',
      (d) => ({ ...d, perfilCtf: { ...d.perfilCtf, categoriasMasJugadas: [...d.perfilCtf.categoriasMasJugadas, { nombre: 'Pwn', flags: 1 }] } }),
      /«perfilCtf\.categoriasMasJugadas»/,
    ],
    ['flags negativas', (d) => ({ ...d, perfilCtf: { ...d.perfilCtf, categoriasMasJugadas: [{ nombre: 'Web', flags: -1 }] } }), /«perfilCtf\.categoriasMasJugadas\[0\]\.flags»/],
    ['texto vacío', (d) => ({ ...d, maquinas: [{ dificultad: '  ', hechas: 1 }] }), /«maquinas\[0\]\.dificultad»/],
    ['lista que no es lista', (d) => ({ ...d, ctf: {} }), /«ctf»/],
    ['perfil ausente', (d) => ({ ...d, perfil: undefined }), /«perfil»/],
  ];
  for (const [nombre, cambiar, mensaje] of casos) {
    assert.throws(() => validarRetos(cambiar(valido())), mensaje, nombre);
  }
});

test('sumaCompleta no inventa totales', () => {
  assert.equal(sumaCompleta([1, 2, 3]), 6);
  assert.equal(sumaCompleta([0]), 0);
  assert.equal(sumaCompleta([1, null, 3]), null);
  assert.equal(sumaCompleta([]), null);
});

test('formatos en español', () => {
  assert.equal(fechaLarga('2026-03-05'), '5 de marzo de 2026');
  assert.equal(fechaLarga('2026-12-31'), '31 de diciembre de 2026');
  assert.equal(numero(12345), '12.345');
  assert.equal(numero(7), '7');
});
