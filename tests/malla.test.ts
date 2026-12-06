import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  aristas,
  caida,
  colocar,
  desplazamiento,
  generador,
  generarNodos,
  nodoMasCercano,
  nodosConHerramienta,
  pasoMuelle,
  type Muelle,
} from '../src/lib/malla.ts';
import { ICONOS, RUTAS_ICONOS } from '../src/lib/malla-iconos.ts';
import { herramientas } from '../src/content/herramientas.ts';

const COLINA = { radio: 100, atraccion: 0.35 };

test('malla: la misma semilla da siempre los mismos nodos y otra semilla da otros', () => {
  assert.deepEqual(generarNodos(13, 42), generarNodos(13, 42));
  assert.notDeepEqual(generarNodos(13, 42), generarNodos(13, 43));
  const a = generador(7);
  const b = generador(7);
  for (let i = 0; i < 20; i++) assert.equal(a(), b());
});

test('malla: los nodos quedan dentro de 0–1, uno por franja y en zigzag', () => {
  const nodos = generarNodos(14, 1);
  assert.equal(nodos.length, 14);
  nodos.forEach((n, i) => {
    assert.ok(n.x >= 0 && n.x <= 1 && n.y >= 0 && n.y <= 1);
    assert.ok(n.y >= i / 14 && n.y <= (i + 1) / 14, `nodo ${i} fuera de su franja`);
    assert.equal(n.x < 0.5, i % 2 === 0, `nodo ${i} en la mitad equivocada`);
  });
  assert.deepEqual(colocar({ x: 0.5, y: 1 }, 200, 600, 20, 40), { x: 100, y: 560 });
});

test('malla: aristas sin repetir, sin bucles y con al menos 2 por nodo', () => {
  const nodos = generarNodos(13, 5).map((n) => colocar(n, 200, 900, 16, 40));
  const lista = aristas(nodos, 2);
  const claves = lista.map(([a, b]) => `${a}-${b}`);
  assert.equal(new Set(claves).size, claves.length);
  for (const [a, b] of lista) assert.ok(a < b);
  nodos.forEach((_, i) => {
    const grado = lista.filter(([a, b]) => a === i || b === i).length;
    assert.ok(grado >= 2, `nodo ${i} con ${grado} aristas`);
  });
  assert.deepEqual(aristas(nodos, 2), lista);
});

test('malla: la caída es 1 bajo el cursor, baja sin saltos y es 0 desde el borde del radio', () => {
  assert.equal(caida(0, 100), 1);
  assert.equal(caida(100, 100), 0);
  assert.equal(caida(150, 100), 0);
  assert.equal(caida(10, 0), 0);
  let anterior = 1;
  for (let d = 5; d <= 100; d += 5) {
    const g = caida(d, 100);
    assert.ok(g <= anterior);
    anterior = g;
  }
  assert.ok(caida(99, 100) < 0.001);
});

test('malla: sin desplazamiento fuera del radio ni sin cursor; elevación máxima bajo el cursor', () => {
  const reposo = { x: 50, y: 50 };
  assert.deepEqual(desplazamiento(reposo, null, COLINA), { dx: 0, dy: 0, elevacion: 0 });
  assert.deepEqual(desplazamiento(reposo, { x: 50, y: 160 }, COLINA), { dx: 0, dy: 0, elevacion: 0 });
  assert.deepEqual(desplazamiento(reposo, { x: 150, y: 50 }, COLINA), { dx: 0, dy: 0, elevacion: 0 });

  const debajo = desplazamiento(reposo, { x: 50, y: 50 }, COLINA);
  assert.equal(debajo.elevacion, 1);
  for (const d of [10, 30, 60, 90]) {
    assert.ok(desplazamiento(reposo, { x: 50 + d, y: 50 }, COLINA).elevacion < debajo.elevacion);
  }

  // Se acerca al cursor y nunca lo pasa
  const cerca = desplazamiento(reposo, { x: 80, y: 50 }, COLINA);
  assert.ok(cerca.dx > 0 && cerca.dx < 30);
  assert.equal(cerca.dy, 0);
});

test('malla: el nodo más cercano respeta el radio y el filtro', () => {
  const puntos = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 30, y: 0 },
  ];
  assert.equal(nodoMasCercano(puntos, { x: 9, y: 1 }, 20), 1);
  assert.equal(nodoMasCercano(puntos, { x: 2, y: 0 }, 20), 0);
  assert.equal(nodoMasCercano(puntos, { x: 100, y: 0 }, 20), null);
  assert.equal(nodoMasCercano(puntos, null, 20), null);
  assert.equal(nodoMasCercano(puntos, { x: 9, y: 1 }, 50, (i) => i !== 1), 0);
});

test('malla: el muelle llega al objetivo sin pasarse y luego se para', () => {
  const muelle: Muelle = { valor: 0, velocidad: 0 };
  const opciones = { rigidez: 120, amortiguacion: 2 * Math.sqrt(120) };
  let maximo = 0;
  let moviendose = true;
  let pasos = 0;
  while (moviendose && pasos < 600) {
    moviendose = pasoMuelle(muelle, 20, 1 / 60, opciones);
    maximo = Math.max(maximo, muelle.valor);
    pasos++;
  }
  assert.equal(moviendose, false);
  assert.equal(muelle.valor, 20);
  assert.equal(muelle.velocidad, 0);
  assert.ok(maximo <= 20 + 1e-9, 'se ha pasado del objetivo');
  assert.ok(pasos < 120, `tarda demasiado: ${pasos} fotogramas`);
  assert.equal(pasoMuelle(muelle, 20, 1 / 60, opciones), false);
});

test('malla: las herramientas se reparten sin repetir nodo', () => {
  assert.deepEqual(nodosConHerramienta(13, 4), [1, 4, 8, 11]);
  assert.deepEqual(nodosConHerramienta(13, 0), []);
  assert.equal(new Set(nodosConHerramienta(13, 13)).size, 13);
  assert.equal(nodosConHerramienta(3, 10).length, 3);
});

test('malla: cada herramienta tiene id único, nombre y un icono que existe', () => {
  const ids = herramientas.map((h) => h.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const h of herramientas) {
    assert.match(h.id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(h.nombre.trim().length > 0);
    assert.ok((ICONOS as readonly string[]).includes(h.icono));
  }
  for (const icono of ICONOS) assert.ok(RUTAS_ICONOS[icono].length > 0);
});
