/**
 * Malla de los laterales: lienzos, eventos y bucle (la lógica pura está en src/lib/malla.ts).
 *
 * Rendimiento:
 * - el bucle (requestAnimationFrame) solo corre mientras algo se mueve; con el ratón quieto o
 *   fuera de los márgenes, en cuanto todo llega al reposo, se para y no consume nada;
 * - se pausa con la pestaña oculta y con el terminal abierto (un <dialog> modal);
 * - listeners pasivos y nuevo cálculo de la malla al cambiar el tamaño, con espera (debounce);
 * - resolución limitada a devicePixelRatio 2.
 *
 * Nitidez: el tamaño interno del lienzo sale de `devicePixelContentBoxSize` cuando el navegador
 * lo da (píxeles físicos exactos, también con el escalado de Windows al 125 % o 150 %), así el
 * lienzo no se reescala al pintarse. Sin él, se redondea ancho × devicePixelRatio.
 *
 * Con `prefers-reduced-motion: reduce` se pinta la red una vez, quieta, sin seguir al ratón.
 */
import {
  aristas,
  colocar,
  desplazamiento,
  generarNodos,
  nodoMasCercano,
  nodosConHerramienta,
  pasoMuelle,
  type Muelle,
  type OpcionesMuelle,
  type Punto,
} from '../../lib/malla.ts';
import { LADO_ICONO, RUTAS_ICONOS, type Icono } from '../../lib/malla-iconos.ts';
import { herramientas, type Herramienta } from '../../content/herramientas.ts';

/** Ajustes de la malla. Intensidad y radio del efecto: decisión del dueño (ver README). */
const AJUSTES = {
  nodosPorLado: 13,
  vecinos: 2,
  semillas: { izq: 0x5eed01, der: 0x5eed02 },
  /** Margen interior del lienzo, en píxeles CSS. */
  margenX: 20,
  margenY: 48,
  /** Hueco extra arriba para no poner nodos bajo la cabecera y la frase del día. */
  margenCabecera: 72,
  /** Radio de la colina bajo el cursor y cuánto se acercan los nodos. */
  radio: 150,
  atraccion: 0.28,
  /** Distancia a la que se resalta un nodo con herramienta. */
  radioResalte: 44,
  /** Muelle con el cursor dentro (llega rápido) y de vuelta al reposo (más lento). */
  muelleActivo: { rigidez: 70, amortiguacion: 2 * Math.sqrt(70) },
  muelleVuelta: { rigidez: 14, amortiguacion: 2 * Math.sqrt(14) },
  muelleBrillo: { rigidez: 60, amortiguacion: 2 * Math.sqrt(60) },
  /** Opacidades: en reposo y con la elevación máxima. */
  alfaLinea: [0.07, 0.24],
  alfaNodo: [0.18, 0.5],
  alfaIcono: [0.16, 0.42],
  radioNodo: 1.5,
  tamIcono: 14,
  /** Las líneas no entran en el icono: se cortan a esta distancia de su centro. */
  holguraIcono: 11,
  radioHalo: 22,
  tamTexto: 11,
  dprMax: 2,
  espera: 150,
} as const;

interface Colores {
  linea: string;
  texto: string;
  acento: string;
  acentoBrillante: string;
  fuente: string;
}

interface Nodo {
  reposo: Punto;
  dx: Muelle;
  dy: Muelle;
  elevacion: Muelle;
  brillo: Muelle;
  herramienta: Herramienta | null;
}

interface Lado {
  lienzo: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  semilla: number;
  herramientas: readonly Herramienta[];
  /** Posición y tamaño en píxeles CSS (los lienzos son fijos: no cambian con el scroll). */
  izquierda: number;
  arriba: number;
  ancho: number;
  alto: number;
  /** Tamaño interno en píxeles físicos, si el navegador lo da. */
  fisico: { ancho: number; alto: number } | null;
  nodos: Nodo[];
  aristas: [number, number][];
  cursor: Punto | null;
}

const muelle = (valor = 0): Muelle => ({ valor, velocidad: 0 });

function leerColores(): Colores {
  const estilos = getComputedStyle(document.documentElement);
  const token = (nombre: string): string => estilos.getPropertyValue(nombre).trim();
  return {
    linea: token('--c-texto-2'),
    texto: token('--c-texto'),
    acento: token('--c-acento'),
    acentoBrillante: token('--c-acento-hover'),
    fuente: token('--f-mono'),
  };
}

/** Reparte las herramientas entre los dos lados, alternando: 1.ª izquierda, 2.ª derecha… */
function repartir(lista: readonly Herramienta[]): { izq: Herramienta[]; der: Herramienta[] } {
  return {
    izq: lista.filter((_, i) => i % 2 === 0),
    der: lista.filter((_, i) => i % 2 === 1),
  };
}

export function iniciarMalla(consulta: MediaQueryList): void {
  const lienzos = document.querySelectorAll<HTMLCanvasElement>('canvas[data-malla]');
  if (lienzos.length === 0) return;

  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const colores = leerColores();
  const rutas = new Map<Icono, Path2D>(
    (Object.keys(RUTAS_ICONOS) as Icono[]).map((icono) => [icono, new Path2D(RUTAS_ICONOS[icono])]),
  );
  const reparto = repartir(herramientas);

  const lados: Lado[] = [];
  for (const lienzo of lienzos) {
    const ctx = lienzo.getContext('2d');
    if (!ctx) continue;
    const izq = lienzo.dataset['malla'] === 'izq';
    lados.push({
      lienzo,
      ctx,
      semilla: izq ? AJUSTES.semillas.izq : AJUSTES.semillas.der,
      herramientas: izq ? reparto.izq : reparto.der,
      izquierda: 0,
      arriba: 0,
      ancho: 0,
      alto: 0,
      fisico: null,
      nodos: [],
      aristas: [],
      cursor: null,
    });
    lienzo.hidden = false;
  }

  /* ---------- Medidas y malla ---------- */

  function medir(lado: Lado): void {
    const caja = lado.lienzo.getBoundingClientRect();
    lado.izquierda = caja.left;
    lado.arriba = caja.top;
    lado.ancho = caja.width;
    lado.alto = caja.height;

    const ratio = Math.min(window.devicePixelRatio || 1, AJUSTES.dprMax);
    const fisicoValido = lado.fisico && lado.fisico.ancho <= Math.ceil(caja.width * AJUSTES.dprMax);
    const ancho = fisicoValido && lado.fisico ? lado.fisico.ancho : Math.round(caja.width * ratio);
    const alto = fisicoValido && lado.fisico ? lado.fisico.alto : Math.round(caja.height * ratio);
    if (lado.lienzo.width !== ancho) lado.lienzo.width = ancho;
    if (lado.lienzo.height !== alto) lado.lienzo.height = alto;

    const reposo = generarNodos(AJUSTES.nodosPorLado, lado.semilla).map((p) => {
      const punto = colocar(p, caja.width, caja.height - AJUSTES.margenCabecera, AJUSTES.margenX, AJUSTES.margenY);
      return { x: punto.x, y: punto.y + AJUSTES.margenCabecera };
    });
    const conHerramienta = nodosConHerramienta(reposo.length, lado.herramientas.length);
    // Al cambiar el tamaño se conserva el estado de los muelles: así no hay parpadeo.
    const anteriores = lado.nodos;
    lado.nodos = reposo.map((p, i) => {
      const posicion = conHerramienta.indexOf(i);
      const anterior = anteriores[i];
      return {
        reposo: p,
        dx: anterior?.dx ?? muelle(),
        dy: anterior?.dy ?? muelle(),
        elevacion: anterior?.elevacion ?? muelle(),
        brillo: anterior?.brillo ?? muelle(),
        herramienta: posicion === -1 ? null : (lado.herramientas[posicion] ?? null),
      };
    });
    lado.aristas = aristas(reposo, AJUSTES.vecinos);
  }

  /* ---------- Física ---------- */

  /** Avanza un lado `dt` segundos. Devuelve true si algo sigue moviéndose. */
  function avanzar(lado: Lado, dt: number): boolean {
    const opciones: OpcionesMuelle = lado.cursor ? AJUSTES.muelleActivo : AJUSTES.muelleVuelta;
    const actuales = lado.nodos.map((n) => ({ x: n.reposo.x + n.dx.valor, y: n.reposo.y + n.dy.valor }));
    const resaltado = nodoMasCercano(actuales, lado.cursor, AJUSTES.radioResalte, (i) => lado.nodos[i]?.herramienta != null);

    let moviendose = false;
    lado.nodos.forEach((nodo, i) => {
      const objetivo = desplazamiento(nodo.reposo, lado.cursor, AJUSTES);
      moviendose = pasoMuelle(nodo.dx, objetivo.dx, dt, opciones) || moviendose;
      moviendose = pasoMuelle(nodo.dy, objetivo.dy, dt, opciones) || moviendose;
      moviendose = pasoMuelle(nodo.elevacion, objetivo.elevacion * 10, dt, opciones) || moviendose;
      moviendose = pasoMuelle(nodo.brillo, i === resaltado ? 10 : 0, dt, AJUSTES.muelleBrillo) || moviendose;
    });
    return moviendose;
  }

  /* ---------- Dibujo ---------- */

  const mezcla = ([reposo, maximo]: readonly [number, number], t: number): number => reposo + (maximo - reposo) * t;
  /** Elevación y brillo se animan de 0 a 10 (más resolución para el muelle); aquí, de 0 a 1. */
  const unidad = (m: Muelle): number => Math.min(Math.max(m.valor / 10, 0), 1);

  function dibujar(lado: Lado): void {
    const { ctx, lienzo } = lado;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    if (lado.ancho < 1 || lado.alto < 1) return;
    ctx.setTransform(lienzo.width / lado.ancho, 0, 0, lienzo.height / lado.alto, 0, 0);

    const pos = lado.nodos.map((n) => ({ x: n.reposo.x + n.dx.valor, y: n.reposo.y + n.dy.valor }));

    // Líneas: finas, del color del texto secundario y casi transparentes en reposo.
    ctx.lineWidth = 1;
    ctx.lineCap = 'round';
    ctx.strokeStyle = colores.linea;
    for (const [a, b] of lado.aristas) {
      const na = lado.nodos[a];
      const nb = lado.nodos[b];
      const pa = pos[a];
      const pb = pos[b];
      if (!na || !nb || !pa || !pb) continue;
      const largo = Math.hypot(pb.x - pa.x, pb.y - pa.y);
      if (largo < 1) continue;
      const ux = (pb.x - pa.x) / largo;
      const uy = (pb.y - pa.y) / largo;
      const cortaA = na.herramienta ? AJUSTES.holguraIcono : 0;
      const cortaB = nb.herramienta ? AJUSTES.holguraIcono : 0;
      if (cortaA + cortaB >= largo) continue;
      ctx.globalAlpha = mezcla(AJUSTES.alfaLinea, (unidad(na.elevacion) + unidad(nb.elevacion)) / 2);
      ctx.beginPath();
      ctx.moveTo(pa.x + ux * cortaA, pa.y + uy * cortaA);
      ctx.lineTo(pb.x - ux * cortaB, pb.y - uy * cortaB);
      ctx.stroke();
    }

    // Nodos
    lado.nodos.forEach((nodo, i) => {
      const p = pos[i];
      if (!p) return;
      const elevacion = unidad(nodo.elevacion);
      const brillo = unidad(nodo.brillo);

      if (!nodo.herramienta) {
        ctx.globalAlpha = mezcla(AJUSTES.alfaNodo, elevacion);
        ctx.fillStyle = colores.linea;
        ctx.beginPath();
        ctx.arc(p.x, p.y, AJUSTES.radioNodo * (1 + 0.6 * elevacion), 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      // Halo cian con degradado suave, solo en el nodo resaltado
      if (brillo > 0.01) {
        const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, AJUSTES.radioHalo);
        halo.addColorStop(0, colores.acentoBrillante);
        halo.addColorStop(1, 'transparent');
        ctx.globalAlpha = 0.22 * brillo;
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(p.x, p.y, AJUSTES.radioHalo, 0, Math.PI * 2);
        ctx.fill();
      }

      const ruta = rutas.get(nodo.herramienta.icono);
      if (ruta) {
        const escala = AJUSTES.tamIcono / LADO_ICONO;
        ctx.save();
        ctx.translate(p.x - AJUSTES.tamIcono / 2, p.y - AJUSTES.tamIcono / 2);
        ctx.scale(escala, escala);
        ctx.lineWidth = 1.2 / escala;
        ctx.lineJoin = 'round';
        ctx.globalAlpha = mezcla(AJUSTES.alfaIcono, elevacion) * (1 - brillo);
        ctx.strokeStyle = colores.linea;
        ctx.stroke(ruta);
        if (brillo > 0.01) {
          ctx.globalAlpha = brillo;
          ctx.strokeStyle = colores.acento;
          ctx.stroke(ruta);
        }
        ctx.restore();
      }

      // Nombre bajo el icono, dentro del lienzo
      if (brillo > 0.01) {
        ctx.font = `${AJUSTES.tamTexto}px ${colores.fuente}`;
        ctx.textBaseline = 'top';
        const ancho = ctx.measureText(nodo.herramienta.nombre).width;
        const x = Math.min(Math.max(p.x - ancho / 2, 4), lado.ancho - ancho - 4);
        ctx.globalAlpha = brillo;
        ctx.fillStyle = colores.texto;
        ctx.fillText(nodo.herramienta.nombre, x, p.y + AJUSTES.tamIcono / 2 + 6);
      }
    });
    ctx.globalAlpha = 1;
  }

  /* ---------- Bucle ---------- */

  let fotogramaPendiente = 0;
  let ultimo = 0;

  function fotograma(ahora: number): void {
    fotogramaPendiente = 0;
    const dt = ultimo ? (ahora - ultimo) / 1000 : 1 / 60;
    ultimo = ahora;
    let moviendose = false;
    for (const lado of lados) {
      moviendose = avanzar(lado, dt) || moviendose;
      dibujar(lado);
    }
    if (moviendose && !document.hidden) fotogramaPendiente = requestAnimationFrame(fotograma);
    else ultimo = 0;
  }

  function despertar(): void {
    if (reducido || fotogramaPendiente || document.hidden) return;
    fotogramaPendiente = requestAnimationFrame(fotograma);
  }

  function parar(): void {
    if (fotogramaPendiente) cancelAnimationFrame(fotogramaPendiente);
    fotogramaPendiente = 0;
    ultimo = 0;
  }

  function redibujarTodo(): void {
    for (const lado of lados) dibujar(lado);
  }

  /** Último cursor conocido, para recolocarlo si la malla se rehace con el ratón quieto. */
  let ultimoCursor: Punto | null = null;

  /** Pasa el cursor (en coordenadas de la ventana) a cada lado. Solo despierta si cambia algo. */
  function ponerCursor(cliente: Punto | null): void {
    ultimoCursor = cliente;
    let cambia = false;
    for (const lado of lados) {
      const dentro =
        cliente &&
        cliente.x >= lado.izquierda &&
        cliente.x <= lado.izquierda + lado.ancho &&
        cliente.y >= lado.arriba &&
        cliente.y <= lado.arriba + lado.alto;
      const local = dentro && cliente ? { x: cliente.x - lado.izquierda, y: cliente.y - lado.arriba } : null;
      if (local || lado.cursor) cambia = true;
      lado.cursor = local;
    }
    if (cambia) despertar();
  }

  /* ---------- Arranque y eventos ---------- */

  function rehacer(): void {
    if (!consulta.matches) {
      parar();
      for (const lado of lados) lado.cursor = null;
      return;
    }
    for (const lado of lados) {
      medir(lado);
      lado.cursor = null;
    }
    redibujarTodo();
    if (!reducido) ponerCursor(ultimoCursor);
  }

  rehacer();
  // Cuando la fuente mono termina de cargar, los nombres ya salen con ella.
  void document.fonts.ready.then(redibujarTodo);

  let espera = 0;
  const rehacerConEspera = (): void => {
    window.clearTimeout(espera);
    espera = window.setTimeout(rehacer, AJUSTES.espera);
  };

  // Tamaño exacto en píxeles físicos, cuando el navegador lo da
  if ('ResizeObserver' in window) {
    const observador = new ResizeObserver((entradas) => {
      for (const entrada of entradas) {
        const lado = lados.find((l) => l.lienzo === entrada.target);
        const caja = entrada.devicePixelContentBoxSize?.[0];
        if (lado) lado.fisico = caja ? { ancho: caja.inlineSize, alto: caja.blockSize } : null;
      }
      rehacerConEspera();
    });
    for (const lado of lados) {
      try {
        observador.observe(lado.lienzo, { box: 'device-pixel-content-box' });
      } catch {
        observador.observe(lado.lienzo);
      }
    }
  }
  window.addEventListener('resize', rehacerConEspera, { passive: true });
  consulta.addEventListener('change', rehacer);

  // Con movimiento reducido: la red queda quieta y no se escucha al ratón.
  if (reducido) return;

  window.addEventListener(
    'pointermove',
    (evento) => {
      if (evento.pointerType !== 'mouse') return;
      // Con el terminal abierto (diálogo modal) la malla no reacciona.
      if (document.querySelector('dialog[open]')) return ponerCursor(null);
      ponerCursor({ x: evento.clientX, y: evento.clientY });
    },
    { passive: true },
  );
  document.documentElement.addEventListener(
    'pointerleave',
    () => ponerCursor(null),
    { passive: true },
  );
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) parar();
      else despertar();
    },
    { passive: true },
  );
}
