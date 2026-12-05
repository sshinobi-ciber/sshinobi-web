/**
 * Intérprete del modo terminal. Lógica pura: recibe texto y devuelve líneas de datos
 * (ver salida.ts) y, a veces, una acción para la vista. No toca el DOM, no hace
 * peticiones de red, no guarda nada fuera de la memoria y no ejecuta nada real.
 *
 * Seguridad:
 * - Solo existen los comandos de COMANDOS, buscados en un Map, y los huevos de pascua,
 *   que se comparan palabra a palabra con su patrón y solo devuelven texto.
 * - Los argumentos se validan contra listas cerradas: rutas del árbol ficticio,
 *   y páginas publicadas. Lo que escribe el usuario nunca se usa
 *   para construir una URL; solo se devuelve como texto, que la vista pinta con textContent.
 */
import { COMANDOS, type Comando } from '../../content/terminal.ts';
import type * as TextosTerminal from '../../content/terminal.ts';
import { error, tenue, texto, vacia, type Linea } from './salida.ts';
import { buscar, resolver, rutaTexto, type Carpeta } from './sistema-archivos.ts';

export const LARGO_MAXIMO_ENTRADA = 200;
export const MAXIMO_HISTORIAL = 50;

export interface DatosInterprete {
  raiz: Carpeta;
  /** Páginas publicadas: nombre (inicio, sobre-mi…) → ruta real. */
  paginas: ReadonlyMap<string, string>;
  textos: Pick<typeof TextosTerminal, 'ayuda' | 'ayudaPie' | 'mensajes' | 'huevos' | 'interfaz' | 'sistema'>;
  /** Reloj inyectable (los tests usan uno fijo). */
  ahora: () => Date;
}

export type Accion = { readonly tipo: 'limpiar' } | { readonly tipo: 'salir' } | { readonly tipo: 'abrir'; readonly href: string };

export interface Resultado {
  readonly lineas: readonly Linea[];
  readonly accion?: Accion;
}

export interface Completado {
  /** Nueva entrada (igual que la anterior si no hay nada que completar). */
  readonly entrada: string;
  /** Si hay varias posibilidades, cuáles son. */
  readonly opciones: readonly string[];
}

export interface Interprete {
  ejecutar(entrada: string): Resultado;
  completar(entrada: string): Completado;
  prompt(): string;
  historial(): readonly string[];
}

/** Opciones de ls que se aceptan (y se ignoran) por costumbre. */
const OPCIONES_LS = new Set(['-a', '-l', '-la', '-al']);

/** Redirección a un archivo (echo x > archivo): aquí no se puede escribir nada. */
const REDIRECCION = />/;

const soloLineas = (...lineas: Linea[]): Resultado => ({ lineas });

/** Prefijo común de varias cadenas. */
function prefijoComun(valores: readonly string[]): string {
  if (valores.length === 0) return '';
  let prefijo = valores[0] ?? '';
  for (const v of valores) while (!v.startsWith(prefijo)) prefijo = prefijo.slice(0, -1);
  return prefijo;
}

/** «/sobre-mi», «~/sobre-mi/», «sobre-mi» → «sobre-mi»; «/» o «~» → «inicio». */
function nombrePagina(valor: string): string {
  const limpio = valor.replace(/^~?\/+/, '').replace(/^~$/, '').replace(/\/+$/, '');
  return limpio === '' ? 'inicio' : limpio;
}

export function crearInterprete(d: DatosInterprete): Interprete {
  const { mensajes, ayuda, interfaz, sistema } = d.textos;
  let actual: string[] = [];
  const historial: string[] = [];

  function sinArgumentos(comando: string, args: readonly string[], hacer: () => Resultado): Resultado {
    return args.length > 0 ? soloLineas(error(mensajes.demasiadosArgumentos(comando))) : hacer();
  }

  /** Resuelve y busca una ruta; si falla, devuelve el error ya preparado. */
  function nodo(comando: string, ruta: string) {
    const segmentos = resolver(actual, ruta);
    const encontrado = segmentos ? buscar(d.raiz, segmentos) : null;
    return segmentos && encontrado ? { segmentos, nodo: encontrado } : { fallo: soloLineas(error(mensajes.noExiste(comando, ruta))) };
  }

  /** Opciones de uname (lista cerrada) → salida ficticia. */
  const opcionesUname: ReadonlyMap<string, string> = new Map([
    ['-s', sistema.nucleo],
    ['-n', interfaz.maquina],
    ['-r', sistema.version],
    ['-m', sistema.arquitectura],
    ['-a', `${sistema.nucleo} ${interfaz.maquina} ${sistema.version} ${sistema.arquitectura}`],
  ]);

  const comandos: ReadonlyMap<Comando, (args: readonly string[]) => Resultado> = new Map<Comando, (args: readonly string[]) => Resultado>([
    [
      'help',
      (args) => {
        const pedido = args[0];
        const lista = pedido && (COMANDOS as readonly string[]).includes(pedido) ? [pedido as Comando] : COMANDOS;
        const ancho = Math.max(...lista.map((c) => ayuda[c].uso.length)) + 2;
        return soloLineas(...lista.map((c) => texto(`${ayuda[c].uso.padEnd(ancho)}${ayuda[c].texto}`)), vacia(), ...d.textos.ayudaPie.map(tenue));
      },
    ],
    [
      'ls',
      (args) => {
        const rutas = args.filter((a) => !OPCIONES_LS.has(a));
        const opcion = rutas.find((a) => a.startsWith('-'));
        if (opcion) return soloLineas(error(mensajes.opcionNoAdmitida('ls', opcion)));
        if (rutas.length > 1) return soloLineas(error(mensajes.demasiadosArgumentos('ls')));
        const r = nodo('ls', rutas[0] ?? '.');
        if ('fallo' in r) return r.fallo;
        if (r.nodo.tipo === 'archivo') return soloLineas(texto(r.segmentos.at(-1) ?? ''));
        const elementos = [...r.nodo.hijos].map(([nombre, hijo]) => {
          const ruta = rutaTexto([...r.segmentos, nombre]);
          return hijo.tipo === 'carpeta' ? { texto: `${nombre}/`, comando: `ls ${ruta}` } : { texto: nombre, comando: `cat ${ruta}` };
        });
        return soloLineas({ tipo: 'opciones', elementos });
      },
    ],
    [
      'cd',
      (args) => {
        if (args.length > 1) return soloLineas(error(mensajes.demasiadosArgumentos('cd')));
        const r = nodo('cd', args[0] ?? '~');
        if ('fallo' in r) return r.fallo;
        if (r.nodo.tipo !== 'carpeta') return soloLineas(error(mensajes.noEsCarpeta('cd', args[0] ?? '')));
        actual = r.segmentos;
        return soloLineas();
      },
    ],
    ['pwd', (args) => sinArgumentos('pwd', args, () => soloLineas(texto(rutaTexto(actual))))],
    [
      'cat',
      (args) => {
        const [ruta] = args;
        if (ruta === undefined) return soloLineas(error(mensajes.faltaArgumento(ayuda.cat.uso)));
        if (args.length > 1) return soloLineas(error(mensajes.demasiadosArgumentos('cat')));
        const r = nodo('cat', ruta);
        if ('fallo' in r) return r.fallo;
        if (r.nodo.tipo === 'carpeta') return soloLineas(error(mensajes.esCarpeta('cat', ruta)));
        return { lineas: r.nodo.lineas };
      },
    ],
    [
      'open',
      (args) => {
        const [pedido] = args;
        if (pedido === undefined) {
          const elementos = [...d.paginas.keys()].map((nombre) => ({ texto: nombre, comando: `open ${nombre}` }));
          return soloLineas(texto(mensajes.paginasDisponibles), { tipo: 'opciones', elementos });
        }
        if (args.length > 1) return soloLineas(error(mensajes.demasiadosArgumentos('open')));
        // Solo rutas de la lista cerrada: el texto del usuario nunca forma la URL.
        const href = d.paginas.get(nombrePagina(pedido));
        if (href === undefined) return soloLineas(error(mensajes.paginaDesconocida(pedido)));
        return { lineas: [tenue(mensajes.abriendo(href))], accion: { tipo: 'abrir', href } };
      },
    ],
    [
      'echo',
      // Solo devuelve el texto: la vista lo pinta con textContent, nunca como HTML.
      (args) => (args.some((a) => REDIRECCION.test(a)) ? soloLineas(error(mensajes.soloLectura('echo'))) : soloLineas(texto(args.join(' ')))),
    ],
    ['whoami', (args) => sinArgumentos('whoami', args, () => soloLineas(texto(interfaz.usuario)))],
    [
      'id',
      (args) =>
        sinArgumentos('id', args, () => {
          const yo = `${sistema.uid}(${interfaz.usuario})`;
          return soloLineas(texto(`uid=${yo} gid=${yo} groups=${yo}`));
        }),
    ],
    ['hostname', (args) => sinArgumentos('hostname', args, () => soloLineas(texto(interfaz.maquina)))],
    [
      'uname',
      (args) => {
        if (args.length > 1) return soloLineas(error(mensajes.demasiadosArgumentos('uname')));
        const [opcion = '-s'] = args;
        const salida = opcionesUname.get(opcion);
        return salida === undefined ? soloLineas(error(mensajes.opcionNoAdmitida('uname', opcion))) : soloLineas(texto(salida));
      },
    ],
    [
      'history',
      (args) =>
        sinArgumentos('history', args, () =>
          historial.length === 0
            ? soloLineas(tenue(mensajes.historialVacio))
            : soloLineas(...historial.map((h, i) => texto(`${String(i + 1).padStart(3)}  ${h}`))),
        ),
    ],
    ['clear', (args) => sinArgumentos('clear', args, () => ({ lineas: [], accion: { tipo: 'limpiar' } }))],
    [
      'date',
      (args) =>
        sinArgumentos('date', args, () =>
          soloLineas(texto(new Intl.DateTimeFormat('es-ES', { dateStyle: 'full', timeStyle: 'short' }).format(d.ahora()))),
        ),
    ],
    ['exit', (args) => sinArgumentos('exit', args, () => ({ lineas: [tenue(mensajes.saliendo)], accion: { tipo: 'salir' } }))],
  ]);

  // Patrones partidos en palabras, del más largo al más corto: gana el más concreto.
  const huevos = d.textos.huevos
    .map((h) => ({ palabras: h.patron.toLowerCase().split(/\s+/), respuesta: h.respuesta }))
    .sort((a, b) => b.palabras.length - a.palabras.length);

  function huevo(palabras: readonly string[]): readonly string[] | undefined {
    return huevos.find((h) => h.palabras.length <= palabras.length && h.palabras.every((p, i) => palabras[i] === p))?.respuesta;
  }

  function ejecutar(entrada: string): Resultado {
    const limpia = entrada.trim();
    if (limpia === '') return soloLineas();
    if (limpia.length > LARGO_MAXIMO_ENTRADA) return soloLineas(error(mensajes.demasiadoLargo));

    historial.push(limpia);
    if (historial.length > MAXIMO_HISTORIAL) historial.shift();

    // El nombre y los argumentos se comparan en minúsculas; echo recibe el texto tal cual.
    const [primero = '', ...originales] = limpia.split(/\s+/);
    const nombre = primero.toLowerCase();
    const minusculas = originales.map((a) => a.toLowerCase());
    const respuesta = huevo([nombre, ...minusculas]);
    if (respuesta) return soloLineas(...respuesta.map(texto));
    const comando = comandos.get(nombre as Comando);
    if (comando) return comando(nombre === 'echo' ? originales : minusculas);
    return soloLineas(error(mensajes.desconocido(nombre)));
  }

  /** Posibles valores para el argumento de cada comando (listas cerradas). */
  function candidatos(comando: string, parcial: string): { valores: string[]; base: string } {
    switch (comando) {
      case 'help':
        return { valores: [...COMANDOS], base: '' };
      case 'open':
        return { valores: [...d.paginas.keys()], base: '' };
      case 'cd':
      case 'ls':
      case 'cat': {
        const corte = parcial.lastIndexOf('/') + 1;
        const base = parcial.slice(0, corte);
        const segmentos = base === '' ? actual : resolver(actual, base);
        const carpeta = segmentos ? buscar(d.raiz, segmentos) : null;
        if (carpeta?.tipo !== 'carpeta') return { valores: [], base };
        const valores = [...carpeta.hijos]
          .filter(([, hijo]) => comando === 'cat' || hijo.tipo === 'carpeta')
          .map(([nombre, hijo]) => (hijo.tipo === 'carpeta' ? `${nombre}/` : nombre));
        return { valores, base };
      }
      default:
        return { valores: [], base: '' };
    }
  }

  function completar(entrada: string): Completado {
    const sinCambios: Completado = { entrada, opciones: [] };
    if (entrada.length > LARGO_MAXIMO_ENTRADA) return sinCambios;
    const partes = entrada.trimStart().toLowerCase().split(/\s+/);

    // Primer token: nombre del comando (los huevos de pascua no se autocompletan).
    if (partes.length === 1) {
      const parcial = partes[0] ?? '';
      if (parcial === '') return sinCambios;
      const valores = COMANDOS.filter((c) => c.startsWith(parcial));
      if (valores.length === 1) return { entrada: `${valores[0]} `, opciones: [] };
      const prefijo = prefijoComun(valores);
      return { entrada: prefijo.length > parcial.length ? prefijo : entrada, opciones: valores.length > 1 ? valores : [] };
    }

    // Segundo token: argumento. Solo se completa el primero.
    if (partes.length !== 2) return sinCambios;
    const [comando = '', parcial = ''] = partes;
    const { valores, base } = candidatos(comando, parcial);
    const nombreParcial = parcial.slice(base.length);
    const coinciden = valores.filter((v) => v.startsWith(nombreParcial));
    if (coinciden.length === 0) return sinCambios;
    if (coinciden.length === 1) {
      const elegido = coinciden[0] ?? '';
      return { entrada: `${comando} ${base}${elegido}${elegido.endsWith('/') ? '' : ' '}`, opciones: [] };
    }
    const prefijo = prefijoComun(coinciden);
    return {
      entrada: prefijo.length > nombreParcial.length ? `${comando} ${base}${prefijo}` : entrada,
      opciones: coinciden,
    };
  }

  return {
    ejecutar,
    completar,
    prompt: () => `${interfaz.usuario}@${interfaz.maquina}:${rutaTexto(actual)}$`,
    historial: () => [...historial],
  };
}
