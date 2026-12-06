/**
 * Malla de los laterales: lienzos, eventos y bucle (la lógica pura está en src/lib/malla.ts).
 *
 * - La red es una baldosa vertical que se repite sin costuras y se desplaza con el scroll más
 *   despacio que la página (paralaje): parece que está al fondo y la web flota encima.
 * - Con inercia: la posición que se pinta persigue a la del scroll con amortiguación
 *   exponencial (`amortiguar`), así que con scroll rápido o saltos de rueda la red va con
 *   retraso y se asienta sola. Resalte y ratón usan esa misma posición suavizada.
 * - Rendimiento: el bucle (requestAnimationFrame) solo corre mientras hay scroll, la red se
 *   está asentando o algo se mueve; quieto, se para y no consume nada. En cada fotograma solo se procesan los nodos
 *   cercanos al cursor o que aún se mueven, y solo se dibujan los visibles. Los eventos de
 *   scroll y ratón son pasivos y solo guardan valores: dentro del bucle no se lee el layout.
 * - Se pausa con la pestaña oculta y con el terminal abierto (un <dialog> modal).
 * - Nitidez: tamaño interno en píxeles físicos (`devicePixelContentBoxSize`); sin él,
 *   ancho × devicePixelRatio (máximo 2). Ver `tamanoInterno` en src/lib/malla.ts.
 * - Con `prefers-reduced-motion: reduce`: red quieta, sin paralaje, inercia ni seguimiento del ratón.
 */
import {
  amortiguar,
  aristasBaldosa,
  celdasCerca,
  desfaseParalaje,
  desplazamiento,
  generarBaldosa,
  nodoMasCercanoBaldosa,
  nodosConHerramienta,
  pasoMuelle,
  tamanoInterno,
  yEnMundo,
  yEnPantalla,
  type Arista,
  type Baldosa,
  type Muelle,
  type OpcionesMuelle,
  type Punto,
} from '../../lib/malla.ts';
import { LADO_ICONO, RUTAS_ICONOS, type Icono } from '../../lib/malla-iconos.ts';
import { herramientas, type Herramienta } from '../../content/herramientas.ts';

/** Paralaje: la red se desplaza scrollY × este factor (0 = quieta, 1 = igual que la página). */
export const FACTOR_PARALAJE = 0.2;

/**
 * Inercia del paralaje, en segundos: cuánto tarda la red en alcanzar el scroll (a los `TAU`
 * segundos ha recorrido el 63 % del camino; a 3·TAU, el 95 %). 0 = sin inercia.
 */
export const TAU_PARALAJE = 0.38;

/** Cuando a la red le falta menos que esto (en píxeles de pantalla) para llegar, se para. */
const UMBRAL_PARALAJE = 0.2;

interface AjustesCapa {
  /** Factor de paralaje de esta capa. */
  factor: number;
  /** Nodos por cada 100 000 px². */
  densidad: number;
  /** Multiplica las opacidades (la capa lejana es más tenue). */
  intensidad: number;
  /** Multiplica el tamaño de los puntos. */
  tamano: number;
  /** Solo la capa cercana reacciona al ratón y lleva las herramientas. */
  interactiva: boolean;
  semilla: number;
}

/**
 * Capas de profundidad, de la lejana a la cercana. Se probó con dos (lejana a 0,2 y cercana a
 * 0,4) y queda mejor una sola: ver DECISIONES.md. Para volver a probar, añade otra entrada.
 */
const CAPAS: readonly AjustesCapa[] = [
  { factor: FACTOR_PARALAJE, densidad: 16, intensidad: 1, tamano: 1, interactiva: true, semilla: 0x5eed01 },
];

/** Ajustes de la malla. Intensidad y radio del efecto: decisión del dueño (ver README). */
const AJUSTES = {
  vecinos: 2,
  /** Margen interior del lienzo, en píxeles CSS. */
  margenX: 20,
  /** Columnas mínimas: en el lateral estrecho, una red y no una cadena. */
  columnasMinimas: 2,
  /** La baldosa mide al menos esto, y siempre más que la ventana más dos márgenes. */
  altoMinimo: 1200,
  /** Margen por arriba y por abajo de la ventana donde se siguen colocando nodos. */
  margenPantalla: 160,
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
  /** Puntos anónimos, más pequeños que antes ahora que hay muchos más. */
  radioNodo: 1.2,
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

interface EstadoNodo {
  dx: Muelle;
  dy: Muelle;
  elevacion: Muelle;
  brillo: Muelle;
}

interface Capa {
  ajustes: AjustesCapa;
  baldosa: Baldosa;
  aristas: Arista[];
  /** Herramienta de cada nodo (solo en la capa interactiva). */
  herramientas: Map<number, Herramienta>;
  /** Estado animado, solo de los nodos que se mueven o están cerca del cursor. */
  estados: Map<number, EstadoNodo>;
}

interface Lado {
  lienzo: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  izq: boolean;
  herramientas: readonly Herramienta[];
  /** Posición y tamaño en píxeles CSS (los lienzos son fijos: no cambian con el scroll). */
  izquierda: number;
  arriba: number;
  ancho: number;
  alto: number;
  /** Tamaño interno en píxeles físicos, si el navegador lo da. */
  fisico: { ancho: number; alto: number } | null;
  capas: Capa[];
  cursor: Punto | null;
}

const muelle = (): Muelle => ({ valor: 0, velocidad: 0 });
const nuevoEstado = (): EstadoNodo => ({ dx: muelle(), dy: muelle(), elevacion: muelle(), brillo: muelle() });
const quieto = (e: EstadoNodo): boolean =>
  [e.dx, e.dy, e.elevacion, e.brillo].every((m) => m.valor === 0 && m.velocidad === 0);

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

export function iniciarMalla(consulta: MediaQueryList): void {
  const lienzos = document.querySelectorAll<HTMLCanvasElement>('canvas[data-malla]');
  if (lienzos.length === 0) return;

  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const colores = leerColores();
  const rutas = new Map<Icono, Path2D>(
    (Object.keys(RUTAS_ICONOS) as Icono[]).map((icono) => [icono, new Path2D(RUTAS_ICONOS[icono])]),
  );

  const lados: Lado[] = [];
  for (const lienzo of lienzos) {
    const ctx = lienzo.getContext('2d');
    if (!ctx) continue;
    const izq = lienzo.dataset['malla'] === 'izq';
    lados.push({
      lienzo,
      ctx,
      izq,
      // Herramientas alternas: 1.ª a la izquierda, 2.ª a la derecha…
      herramientas: herramientas.filter((_, i) => i % 2 === (izq ? 0 : 1)),
      izquierda: 0,
      arriba: 0,
      ancho: 0,
      alto: 0,
      fisico: null,
      capas: [],
      cursor: null,
    });
    lienzo.hidden = false;
  }

  /** Scroll vertical: lo guarda el evento (pasivo); el bucle solo lo lee. */
  let scrollY = reducido ? 0 : window.scrollY;
  /**
   * Scroll suavizado: persigue a scrollY con inercia. Es el que se pinta y el que usan el resalte
   * y el ratón. Se suaviza el scroll sin envolver (antes del módulo), así que la baldosa sigue
   * sin costuras. Empieza igual que el scroll: al cargar no hay animación.
   */
  let scrollSuave = scrollY;
  let scrollPintado = Number.NaN;
  /** Umbral de parada pasado a píxeles de scroll (la capa más rápida es la que más se nota). */
  const umbralScroll = UMBRAL_PARALAJE / Math.max(...CAPAS.map((c) => c.factor), 1e-6);

  /* ---------- Medidas y baldosas ---------- */

  function medir(lado: Lado): void {
    const caja = lado.lienzo.getBoundingClientRect();
    lado.izquierda = caja.left;
    lado.arriba = caja.top;
    lado.ancho = caja.width;
    lado.alto = caja.height;

    const interno = tamanoInterno(
      { ancho: caja.width, alto: caja.height },
      window.devicePixelRatio,
      lado.fisico,
      AJUSTES.dprMax,
    );
    if (lado.lienzo.width !== interno.ancho) lado.lienzo.width = interno.ancho;
    if (lado.lienzo.height !== interno.alto) lado.lienzo.height = interno.alto;

    const altoMinimo = Math.max(AJUSTES.altoMinimo, caja.height + 2 * AJUSTES.margenPantalla);
    lado.capas = CAPAS.map((ajustes, n) => {
      const baldosa = generarBaldosa({
        ancho: caja.width,
        altoMinimo,
        densidad: ajustes.densidad,
        semilla: ajustes.semilla + (lado.izq ? 0 : 0x100) + n,
        margenX: AJUSTES.margenX,
        columnasMinimas: AJUSTES.columnasMinimas,
      });
      const conHerramienta = ajustes.interactiva
        ? nodosConHerramienta(baldosa.nodos.length, lado.herramientas.length)
        : [];
      const mapa = new Map<number, Herramienta>();
      conHerramienta.forEach((indice, j) => {
        const herramienta = lado.herramientas[j];
        if (herramienta) mapa.set(indice, herramienta);
      });
      return { ajustes, baldosa, aristas: aristasBaldosa(baldosa, AJUSTES.vecinos), herramientas: mapa, estados: new Map() };
    });
  }

  /* ---------- Física ---------- */

  const desfaseDe = (capa: Capa): number =>
    reducido ? 0 : desfaseParalaje(scrollSuave, capa.ajustes.factor, capa.baldosa.alto);

  /** Posición de reposo de un nodo en la pantalla del lienzo. */
  function reposoEnPantalla(capa: Capa, indice: number, desfase: number): Punto | null {
    const nodo = capa.baldosa.nodos[indice];
    if (!nodo) return null;
    return { x: nodo.x, y: yEnPantalla(nodo.y, desfase, capa.baldosa.alto, AJUSTES.margenPantalla) };
  }

  /** Avanza la capa interactiva de un lado. Devuelve true si algo sigue moviéndose. */
  function avanzar(lado: Lado, dt: number): boolean {
    let moviendose = false;
    for (const capa of lado.capas) {
      if (!capa.ajustes.interactiva) continue;
      const desfase = desfaseDe(capa);
      const cursor = lado.cursor;

      // Solo los nodos cerca del cursor y los que aún se mueven
      const candidatos = new Set<number>(capa.estados.keys());
      if (cursor) {
        const mundo = { x: cursor.x, y: yEnMundo(cursor.y, desfase, capa.baldosa.alto) };
        for (const i of celdasCerca(capa.baldosa, mundo, AJUSTES.radio)) candidatos.add(i);
      }

      // Nodo con herramienta más cercano al cursor: se recalcula también cuando es el fondo el
      // que se mueve bajo un cursor quieto (scroll)
      const resaltado = nodoMasCercanoBaldosa(capa.baldosa, cursor, desfase, AJUSTES.radioResalte, (i) =>
        capa.herramientas.has(i),
      );
      if (resaltado !== null) candidatos.add(resaltado);

      const opciones: OpcionesMuelle = cursor ? AJUSTES.muelleActivo : AJUSTES.muelleVuelta;
      for (const i of candidatos) {
        const reposo = reposoEnPantalla(capa, i, desfase);
        if (!reposo) continue;
        const objetivo = desplazamiento(reposo, cursor, AJUSTES);
        const brillo = i === resaltado ? 10 : 0;
        let estado = capa.estados.get(i);
        if (!estado) {
          if (objetivo.elevacion === 0 && brillo === 0) continue;
          estado = nuevoEstado();
          capa.estados.set(i, estado);
        }
        let mueve = pasoMuelle(estado.dx, objetivo.dx, dt, opciones);
        mueve = pasoMuelle(estado.dy, objetivo.dy, dt, opciones) || mueve;
        mueve = pasoMuelle(estado.elevacion, objetivo.elevacion * 10, dt, opciones) || mueve;
        mueve = pasoMuelle(estado.brillo, brillo, dt, AJUSTES.muelleBrillo) || mueve;
        if (mueve) moviendose = true;
        else if (quieto(estado)) capa.estados.delete(i);
      }
    }
    return moviendose;
  }

  /* ---------- Dibujo ---------- */

  const mezcla = ([reposo, maximo]: readonly [number, number], t: number): number => reposo + (maximo - reposo) * t;
  /** Elevación y brillo se animan de 0 a 10 (más resolución para el muelle); aquí, de 0 a 1. */
  const unidad = (m: Muelle | undefined): number => (m ? Math.min(Math.max(m.valor / 10, 0), 1) : 0);

  function dibujar(lado: Lado): void {
    const { ctx, lienzo } = lado;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    if (lado.ancho < 1 || lado.alto < 1) return;
    ctx.setTransform(lienzo.width / lado.ancho, 0, 0, lienzo.height / lado.alto, 0, 0);
    for (const capa of lado.capas) dibujarCapa(lado, capa);
    ctx.globalAlpha = 1;
  }

  function dibujarCapa(lado: Lado, capa: Capa): void {
    const { ctx } = lado;
    const { baldosa, ajustes, estados } = capa;
    const desfase = desfaseDe(capa);
    const alto = lado.alto;
    const m = AJUSTES.margenPantalla;

    // Posición en pantalla (con desplazamiento) de cada nodo
    const pos: Punto[] = baldosa.nodos.map((nodo, i) => {
      const estado = estados.get(i);
      return {
        x: nodo.x + (estado?.dx.valor ?? 0),
        y: yEnPantalla(nodo.y, desfase, baldosa.alto, m) + (estado?.dy.valor ?? 0),
      };
    });

    // Líneas (solo las que tocan la ventana)
    ctx.lineWidth = 1;
    ctx.lineCap = 'round';
    ctx.strokeStyle = colores.linea;
    for (const { a, b, salto } of capa.aristas) {
      const pa = pos[a];
      const pbBase = pos[b];
      const na = baldosa.nodos[a];
      const nb = baldosa.nodos[b];
      if (!pa || !pbBase || !na || !nb) continue;
      // b colocado en la copia de la baldosa que toca vista desde a
      const deltaReposo = nb.y + salto * baldosa.alto - na.y;
      const vueltas = Math.round((pa.y + deltaReposo - pbBase.y) / baldosa.alto);
      const pb = { x: pbBase.x, y: pbBase.y + vueltas * baldosa.alto };
      if (Math.min(pa.y, pb.y) > alto || Math.max(pa.y, pb.y) < 0) continue;

      const largo = Math.hypot(pb.x - pa.x, pb.y - pa.y);
      if (largo < 1) continue;
      const ux = (pb.x - pa.x) / largo;
      const uy = (pb.y - pa.y) / largo;
      const cortaA = capa.herramientas.has(a) ? AJUSTES.holguraIcono : 0;
      const cortaB = capa.herramientas.has(b) ? AJUSTES.holguraIcono : 0;
      if (cortaA + cortaB >= largo) continue;
      const elevacion = (unidad(estados.get(a)?.elevacion) + unidad(estados.get(b)?.elevacion)) / 2;
      ctx.globalAlpha = mezcla(AJUSTES.alfaLinea, elevacion) * ajustes.intensidad;
      ctx.beginPath();
      ctx.moveTo(pa.x + ux * cortaA, pa.y + uy * cortaA);
      ctx.lineTo(pb.x - ux * cortaB, pb.y - uy * cortaB);
      ctx.stroke();
    }

    // Nodos anónimos visibles
    ctx.fillStyle = colores.linea;
    pos.forEach((p, i) => {
      if (p.y < -10 || p.y > alto + 10 || capa.herramientas.has(i)) return;
      const elevacion = unidad(estados.get(i)?.elevacion);
      ctx.globalAlpha = mezcla(AJUSTES.alfaNodo, elevacion) * ajustes.intensidad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, AJUSTES.radioNodo * ajustes.tamano * (1 + 0.6 * elevacion), 0, Math.PI * 2);
      ctx.fill();
    });

    // Nodos con herramienta visibles
    for (const [i, herramienta] of capa.herramientas) {
      const p = pos[i];
      if (!p || p.y < -30 || p.y > alto + 30) continue;
      const estado = estados.get(i);
      const elevacion = unidad(estado?.elevacion);
      const brillo = unidad(estado?.brillo);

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

      const ruta = rutas.get(herramienta.icono);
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
        const ancho = ctx.measureText(herramienta.nombre).width;
        const x = Math.min(Math.max(p.x - ancho / 2, 4), lado.ancho - ancho - 4);
        ctx.globalAlpha = brillo;
        ctx.fillStyle = colores.texto;
        ctx.fillText(herramienta.nombre, x, p.y + AJUSTES.tamIcono / 2 + 6);
      }
    }
  }

  /* ---------- Bucle ---------- */

  let fotogramaPendiente = 0;
  let ultimo = 0;

  function fotograma(ahora: number): void {
    fotogramaPendiente = 0;
    const dt = ultimo ? (ahora - ultimo) / 1000 : 1 / 60;
    ultimo = ahora;
    scrollSuave = amortiguar(scrollSuave, scrollY, dt, TAU_PARALAJE, umbralScroll);
    const hayScroll = scrollSuave !== scrollPintado;
    let moviendose = false;
    for (const lado of lados) moviendose = avanzar(lado, dt) || moviendose;
    if (moviendose || hayScroll) {
      for (const lado of lados) dibujar(lado);
      scrollPintado = scrollSuave;
    }
    // Sigue mientras haya scroll, la red no se haya asentado o algo se mueva; después, no pide más.
    const asentando = scrollSuave !== scrollY;
    if ((moviendose || hayScroll || asentando) && !document.hidden) fotogramaPendiente = requestAnimationFrame(fotograma);
    else ultimo = 0;
  }

  function despertar(): void {
    if (reducido || fotogramaPendiente || document.hidden || !consulta.matches) return;
    fotogramaPendiente = requestAnimationFrame(fotograma);
  }

  function parar(): void {
    if (fotogramaPendiente) cancelAnimationFrame(fotogramaPendiente);
    fotogramaPendiente = 0;
    ultimo = 0;
  }

  function redibujarTodo(): void {
    for (const lado of lados) dibujar(lado);
    scrollPintado = scrollSuave;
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

  // Tamaño exacto en píxeles físicos, cuando el navegador lo da (si no, ver tamanoInterno)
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

  // Con movimiento reducido: la red queda quieta y no se escucha ni el scroll ni el ratón.
  if (reducido) return;

  window.addEventListener(
    'scroll',
    () => {
      scrollY = window.scrollY;
      despertar();
    },
    { passive: true },
  );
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
  document.documentElement.addEventListener('pointerleave', () => ponerCursor(null), { passive: true });
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) parar();
      else despertar();
    },
    { passive: true },
  );
}
