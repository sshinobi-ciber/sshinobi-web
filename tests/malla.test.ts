import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  amortiguar,
  aristasBaldosa,
  caida,
  celdasCerca,
  deltaPeriodico,
  desfaseParalaje,
  desplazamiento,
  generador,
  generarBaldosa,
  modulo,
  nodoMasCercano,
  nodoMasCercanoBaldosa,
  nodosConHerramienta,
  pasoMuelle,
  tamanoInterno,
  yEnMundo,
  yEnPantalla,
  type Baldosa,
  type Muelle,
  type OpcionesBaldosa,
} from '../src/lib/malla.ts';
import { ICONOS, RUTAS_ICONOS } from '../src/lib/malla-iconos.ts';
import { herramientas } from '../src/content/herramientas.ts';

const COLINA = { radio: 100, atraccion: 0.35 };
const BASE: OpcionesBaldosa = { ancho: 304, altoMinimo: 1400, densidad: 16, semilla: 42, margenX: 20, columnasMinimas: 2 };

/**
 * Aristas por fuerza bruta: la baldosa copiada arriba y abajo y todos contra todos (vecinos más
 * cercanos y el más cercano de la fila siguiente).
 */
function aristasFuerzaBruta(b: Baldosa, vecinos: number): Set<string> {
  const claves = new Set<string>();
  b.nodos.forEach((n, i) => {
    const candidatos: { j: number; d: number; salto: number }[] = [];
    for (const salto of [-1, 0, 1]) {
      b.nodos.forEach((m, j) => {
        if (j === i) return;
        candidatos.push({ j, d: Math.hypot(m.x - n.x, m.y + salto * b.alto - n.y), salto });
      });
    }
    candidatos.sort((p, q) => p.d - q.d || p.j - q.j);
    const fila = Math.floor(i / b.columnas);
    const abajo = candidatos.find(({ j, salto }) => Math.floor(j / b.columnas) + salto * b.filas === fila + 1);
    const elegidos = candidatos.slice(0, vecinos);
    if (abajo && !elegidos.includes(abajo)) elegidos.push(abajo);
    for (const { j, salto } of elegidos) {
      const [a, c, s] = i < j ? [i, j, salto] : [j, i, -salto];
      claves.add(`${a}-${c}-${s === 0 ? 0 : s}`);
    }
  });
  return claves;
}

test('malla: la misma semilla da siempre la misma baldosa y otra semilla da otra', () => {
  assert.deepEqual(generarBaldosa(BASE), generarBaldosa(BASE));
  assert.notDeepEqual(generarBaldosa(BASE).nodos, generarBaldosa({ ...BASE, semilla: 43 }).nodos);
  const a = generador(7);
  const b = generador(7);
  for (let i = 0; i < 20; i++) assert.equal(a(), b());
});

test('malla: el número de nodos sale de la densidad y es igual de aireado en estrecho y en ancho', () => {
  const ancha = generarBaldosa(BASE);
  const estrecha = generarBaldosa({ ...BASE, ancho: 144 });
  for (const b of [ancha, estrecha]) {
    assert.equal(b.nodos.length, b.columnas * b.filas);
    assert.ok(b.alto >= BASE.altoMinimo && b.alto < BASE.altoMinimo + b.celdaAlto + 1e-9);
    assert.ok(b.columnas >= 2);
    // Nodos por cada 100 000 px² del área útil: la densidad pedida
    const util = (b.ancho - 2 * BASE.margenX) * b.alto;
    assert.ok(Math.abs((b.nodos.length / util) * 100_000 - BASE.densidad) < 1e-6);
    for (const n of b.nodos) {
      assert.ok(n.x >= BASE.margenX && n.x <= b.ancho - BASE.margenX);
      assert.ok(n.y >= 0 && n.y < b.alto);
    }
  }
  assert.ok(ancha.nodos.length > estrecha.nodos.length);
});

test('malla: la baldosa es periódica: sus aristas son las mismas que con la red repetida', () => {
  for (const opciones of [BASE, { ...BASE, ancho: 144, semilla: 9 }, { ...BASE, densidad: 30, semilla: 3 }]) {
    const b = generarBaldosa(opciones);
    const lista = aristasBaldosa(b, 2);
    const claves = lista.map(({ a, b: c, salto }) => `${a}-${c}-${salto}`);
    assert.equal(new Set(claves).size, claves.length, 'aristas repetidas');
    assert.deepEqual(new Set(claves), aristasFuerzaBruta(b, 2));
    // Hay aristas que cruzan el empalme, y ninguna es larga (no hay líneas cruzando la pantalla)
    assert.ok(lista.some((e) => e.salto !== 0));
    // Ningún corte: cualquier línea horizontal (también la del empalme, y = 0) la cruza alguna arista
    for (let y = 0; y < b.alto; y += 2) {
      const cruzan = lista.filter(({ a, b: c, salto }) => {
        const y1 = b.nodos[a]?.y ?? 0;
        const y2 = (b.nodos[c]?.y ?? 0) + salto * b.alto;
        const [lo, hi] = [Math.min(y1, y2), Math.max(y1, y2)];
        return (lo <= y && hi >= y) || (lo <= y + b.alto && hi >= y + b.alto) || (lo <= y - b.alto && hi >= y - b.alto);
      });
      assert.ok(cruzan.length > 0, `corte en y = ${y}`);
    }
    for (const { a, b: c, salto } of lista) {
      const na = b.nodos[a];
      const nc = b.nodos[c];
      assert.ok(na && nc && a < c);
      assert.ok(Math.hypot(nc.x - na.x, nc.y + salto * b.alto - na.y) < 2.5 * Math.max(b.celdaAncho, b.celdaAlto));
    }
    // Cada nodo, con al menos 2 aristas
    b.nodos.forEach((_, i) => assert.ok(lista.filter((e) => e.a === i || e.b === i).length >= 2));
  }
});

test('malla: módulo y deltas periódicos', () => {
  assert.equal(modulo(-1, 10), 9);
  assert.equal(modulo(25, 10), 5);
  assert.equal(deltaPeriodico(9, 10), -1);
  assert.equal(deltaPeriodico(-9, 10), 1);
  assert.equal(deltaPeriodico(3, 10), 3);
});

test('malla: el paralaje con módulo no da saltos en pantalla', () => {
  const b = generarBaldosa(BASE);
  const factor = 0.35;
  const margen = 120;
  const altoVentana = 1080;
  assert.ok(b.alto >= altoVentana + margen);
  let anterior = b.nodos.map((n) => yEnPantalla(n.y, desfaseParalaje(0, factor, b.alto), b.alto, margen));
  for (let scroll = 1; scroll <= 8000; scroll++) {
    const desfase = desfaseParalaje(scroll, factor, b.alto);
    assert.ok(desfase >= 0 && desfase < b.alto);
    const actual = b.nodos.map((n) => yEnPantalla(n.y, desfase, b.alto, margen));
    actual.forEach((y, i) => {
      const antes = anterior[i] ?? 0;
      const paso = y - antes;
      if (Math.abs(paso + factor) < 1e-6) return; // lo normal: sube factor píxeles
      // El único salto es la vuelta de la baldosa, y pasa fuera de la pantalla
      assert.ok(Math.abs(paso - (b.alto - factor)) < 1e-6, `salto raro de ${paso}`);
      assert.ok(antes < -margen + factor + 1e-6 && y > altoVentana, 'la vuelta se vería');
    });
    anterior = actual;
  }
  // Ida y vuelta entre pantalla y mundo
  for (const y of [0, 10, 500, 1079]) {
    const desfase = desfaseParalaje(3333, factor, b.alto);
    const mundo = yEnMundo(y, desfase, b.alto);
    assert.ok(Math.abs(yEnPantalla(mundo, desfase, b.alto, margen) - y) < 1e-6);
  }
});

test('malla: el nodo más cercano se calcula bien con la baldosa desplazada', () => {
  const b = generarBaldosa(BASE);
  const azar = generador(1);
  const margen = 120;
  for (let k = 0; k < 400; k++) {
    const desfase = azar() * b.alto;
    const cursor = { x: azar() * b.ancho, y: azar() * 1080 };
    const radio = 20 + azar() * 80;
    const admitido = (i: number) => i % 3 !== 0;
    // Fuerza bruta en pantalla: cada nodo en su sitio y en las copias de arriba y abajo
    let esperado: number | null = null;
    let mejor = radio;
    b.nodos.forEach((n, i) => {
      if (!admitido(i)) return;
      const y = yEnPantalla(n.y, desfase, b.alto, margen);
      for (const copia of [y - b.alto, y, y + b.alto]) {
        const d = Math.hypot(n.x - cursor.x, copia - cursor.y);
        if (d <= mejor) {
          mejor = d;
          esperado = i;
        }
      }
    });
    assert.equal(nodoMasCercanoBaldosa(b, cursor, desfase, radio, admitido), esperado);
  }
  assert.equal(nodoMasCercanoBaldosa(b, null, 0, 50), null);
});

test('malla: las celdas cercanas incluyen todos los nodos dentro del radio, también en el empalme', () => {
  const b = generarBaldosa(BASE);
  for (const punto of [{ x: 100, y: 5 }, { x: 200, y: b.alto - 3 }, { x: 30, y: 700 }]) {
    const cerca = new Set(celdasCerca(b, punto, 150));
    b.nodos.forEach((n, i) => {
      const d = Math.hypot(n.x - punto.x, deltaPeriodico(n.y - punto.y, b.alto));
      if (d <= 150) assert.ok(cerca.has(i), `falta el nodo ${i}`);
    });
    assert.ok(cerca.size < b.nodos.length);
  }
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
});

test('malla: sin desplazamiento fuera del radio ni sin cursor; elevación máxima bajo el cursor', () => {
  const reposo = { x: 50, y: 50 };
  assert.deepEqual(desplazamiento(reposo, null, COLINA), { dx: 0, dy: 0, elevacion: 0 });
  assert.deepEqual(desplazamiento(reposo, { x: 50, y: 160 }, COLINA), { dx: 0, dy: 0, elevacion: 0 });
  const debajo = desplazamiento(reposo, { x: 50, y: 50 }, COLINA);
  assert.equal(debajo.elevacion, 1);
  for (const d of [10, 30, 60, 90]) {
    assert.ok(desplazamiento(reposo, { x: 50 + d, y: 50 }, COLINA).elevacion < debajo.elevacion);
  }
  const cerca = desplazamiento(reposo, { x: 80, y: 50 }, COLINA);
  assert.ok(cerca.dx > 0 && cerca.dx < 30);
  assert.equal(cerca.dy, 0);
});

test('malla: el nodo más cercano respeta el radio, el filtro y los huecos', () => {
  const puntos = [{ x: 0, y: 0 }, { x: 10, y: 0 }, null, { x: 30, y: 0 }];
  assert.equal(nodoMasCercano(puntos, { x: 9, y: 1 }, 20), 1);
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
  assert.ok(maximo <= 20 + 1e-9, 'se ha pasado del objetivo');
  assert.ok(pasos < 120, `tarda demasiado: ${pasos} fotogramas`);
});

test('malla: tamaño interno del lienzo con y sin devicePixelContentBoxSize', () => {
  const css = { ancho: 296.5, alto: 1080 };
  // Con el tamaño físico exacto (Chrome, Edge): se usa tal cual
  assert.deepEqual(tamanoInterno(css, 1.25, { ancho: 371, alto: 1350 }, 2), { ancho: 371, alto: 1350 });
  // Sin él (Firefox, Safari): ancho CSS × devicePixelRatio, redondeado
  assert.deepEqual(tamanoInterno(css, 1.25, null, 2), { ancho: 371, alto: 1350 });
  assert.deepEqual(tamanoInterno(css, 1, null, 2), { ancho: 297, alto: 1080 });
  // Pantallas de más de 2×: se limita a 2, también si el navegador da el tamaño físico
  assert.deepEqual(tamanoInterno(css, 3, null, 2), { ancho: 593, alto: 2160 });
  assert.deepEqual(tamanoInterno(css, 3, { ancho: 890, alto: 3240 }, 2), { ancho: 593, alto: 2160 });
  assert.deepEqual(tamanoInterno(css, 0, null, 2), { ancho: 297, alto: 1080 });
  // Un tamaño físico que no cuadra con devicePixelRatio no se usa (pasaba con el DPR emulado)
  assert.deepEqual(tamanoInterno(css, 1.25, { ancho: 297, alto: 1080 }, 2), { ancho: 371, alto: 1350 });
  // Redondeos de un píxel sí se aceptan
  assert.deepEqual(tamanoInterno(css, 1.25, { ancho: 370, alto: 1350 }, 2), { ancho: 370, alto: 1350 });
});

test('malla: las herramientas se reparten sin repetir nodo', () => {
  assert.deepEqual(nodosConHerramienta(13, 4), [1, 4, 8, 11]);
  assert.deepEqual(nodosConHerramienta(13, 0), []);
  assert.equal(new Set(nodosConHerramienta(60, 4)).size, 4);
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

test('amortiguar: converge, no se pasa y no depende del tamaño del paso', () => {
  const tau = 0.35;
  // Converge al objetivo y, con umbral, lo alcanza exactamente en un tiempo finito
  let y = 0;
  let pasos = 0;
  while (y !== 1000 && pasos < 10_000) {
    y = amortiguar(y, 1000, 1 / 60, tau, 0.05);
    pasos++;
  }
  assert.equal(y, 1000);
  assert.ok(pasos < 300, `tarda ${pasos} pasos`);

  // Nunca se pasa ni retrocede, también con pasos enormes y hacia abajo
  for (const [desde, hasta] of [[0, 500], [800, -200]] as const) {
    for (const dt of [1 / 240, 1 / 60, 1 / 30, 0.25, 5]) {
      let v: number = desde;
      for (let i = 0; i < 200; i++) {
        const antes = v;
        v = amortiguar(v, hasta, dt, tau);
        const sube = hasta > desde;
        assert.ok(sube ? v >= antes && v <= hasta : v <= antes && v >= hasta);
      }
    }
  }

  // Independiente del paso: 1 s a 30, 60, 144 y 240 fps (y pasos irregulares) acaba igual
  const tras = (pasosDt: number[]): number => pasosDt.reduce((v, dt) => amortiguar(v, 1000, dt, tau), 0);
  const esperado = 1000 * (1 - Math.exp(-1 / tau));
  for (const fps of [30, 60, 144, 240]) {
    assert.ok(Math.abs(tras(Array(fps).fill(1 / fps)) - esperado) < 1e-6);
  }
  const irregulares = [0.004, 0.03, 0.016, 0.1, 0.05, 0.3, 0.2, 0.3];
  assert.ok(Math.abs(tras(irregulares) - esperado) < 1e-6);

  // Sin tau (o dt 0): extremos
  assert.equal(amortiguar(3, 9, 0.016, 0), 9);
  assert.equal(amortiguar(3, 9, 0, tau), 3);
});
