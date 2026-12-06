/**
 * Sistema de archivos FICTICIO y de solo lectura del modo terminal.
 *
 * Se construye a partir de los mismos textos de la web (src/content/*), que se reciben
 * como parámetros: aquí no se escribe ningún texto de contenido. Quien lo monta con los
 * datos reales es src/scripts/terminal/datos.ts; los tests lo montan con datos de prueba.
 *
 * Los imports llevan extensión .ts para que `node --test` pueda cargar este archivo
 * sin compilar (ver tests/terminal/).
 */
import type * as TextosInicio from '../../content/inicio.ts';
import type * as TextosSobreMi from '../../content/sobre-mi.ts';
import type * as TextosContacto from '../../content/contacto.ts';
import type * as TextosRetos from '../../content/retos.ts';
import type * as TextosTerminal from '../../content/terminal.ts';
import type * as TextosBlog from '../../content/blog.ts';
import type { Contacto } from '../../config/contacto.ts';
import type { Perfiles } from '../../config/site.ts';
import type { Retos } from '../retos.ts';
import { PENDIENTE } from '../pendiente.ts';
import { fechaLegible, rutaEntrada, type EntradaTerminal } from '../blog.ts';
import { sinMarcas } from '../negritas.ts';
import { etiquetaEtapa, inspiracionesCompletas, perfilesVisibles } from '../sobre-mi.ts';
import { enlace, tenue, texto, titulo, vacia, type Linea } from './salida.ts';

// --- Árbol ---------------------------------------------------------------------

export interface Archivo {
  readonly tipo: 'archivo';
  readonly lineas: readonly Linea[];
}

export interface Carpeta {
  readonly tipo: 'carpeta';
  readonly hijos: ReadonlyMap<string, Nodo>;
}

export type Nodo = Archivo | Carpeta;

const archivo = (lineas: Linea[]): Archivo => Object.freeze({ tipo: 'archivo', lineas: Object.freeze(lineas) });
const carpeta = (hijos: [string, Nodo][]): Carpeta => Object.freeze({ tipo: 'carpeta', hijos: new Map(hijos) });

// --- Rutas ---------------------------------------------------------------------

/** Nombres válidos de archivo o carpeta: minúsculas, números, punto y guion. */
const NOMBRE = /^[a-z0-9][a-z0-9.-]*$/;
const LARGO_MAXIMO_RUTA = 120;

/**
 * Resuelve una ruta escrita por el usuario (relativa a `actual`) a una lista de
 * segmentos desde la raíz. Solo entiende ~, /, . y ..; cualquier otro nombre debe
 * cumplir NOMBRE. Devuelve null si la ruta no es válida. No comprueba si existe.
 */
export function resolver(actual: readonly string[], ruta: string): string[] | null {
  if (ruta.length === 0 || ruta.length > LARGO_MAXIMO_RUTA) return null;
  let resto = ruta;
  let segmentos: string[] = [...actual];
  if (resto === '~' || resto.startsWith('~/')) {
    segmentos = [];
    resto = resto.slice(1);
  } else if (resto.startsWith('/')) {
    segmentos = [];
  }
  for (const parte of resto.split('/')) {
    if (parte === '' || parte === '.') continue;
    if (parte === '..') {
      segmentos.pop();
      continue;
    }
    if (!NOMBRE.test(parte)) return null;
    segmentos.push(parte);
  }
  return segmentos;
}

/** Busca un nodo por sus segmentos. Solo recorre Map: nada de propiedades de objeto. */
export function buscar(raiz: Carpeta, segmentos: readonly string[]): Nodo | null {
  let nodo: Nodo = raiz;
  for (const segmento of segmentos) {
    if (nodo.tipo !== 'carpeta') return null;
    const hijo = nodo.hijos.get(segmento);
    if (!hijo) return null;
    nodo = hijo;
  }
  return nodo;
}

/** ['sobre-mi', 'recorrido.txt'] → «~/sobre-mi/recorrido.txt». */
export function rutaTexto(segmentos: readonly string[]): string {
  return segmentos.length === 0 ? '~' : `~/${segmentos.join('/')}`;
}

// --- Contenido -----------------------------------------------------------------

export interface FuentesRetos {
  datos: Retos;
  totales: { maquinas: number | null; challenges: number | null };
  textos: Pick<typeof TextosRetos, 'cabecera' | 'perfil' | 'cifras' | 'perfilCtf' | 'ctf'>;
  /** URL del perfil oficial (site.perfiles.hackTheBox). */
  enlacePerfil: string | null;
  formato: { fecha: (iso: string) => string; numero: (n: number) => string };
}

export interface FuentesSistema {
  inicio: Pick<typeof TextosInicio, 'fraseDelDia' | 'situaciones' | 'comoTrabajo' | 'hablemos'>;
  /** Frase del día ya elegida (src/lib/frase.ts), según la fecha del dispositivo. */
  frase: string;
  sobreMi: Pick<typeof TextosSobreMi, 'recorrido' | 'loQueSeHacer' | 'inspiraciones' | 'fueraDelTeclado' | 'codigoHonor' | 'perfiles'>;
  perfiles: Perfiles;
  contacto: Pick<typeof TextosContacto, 'canal' | 'queContarme' | 'despues' | 'zona'>;
  canal: Contacto;
  terminal: Pick<typeof TextosTerminal, 'archivos' | 'canal' | 'enlaces'>;
  /** null = /retos no está publicada: la carpeta retos/ no existe. */
  retos: FuentesRetos | null;
  /** null o sin entradas = no hay entradas publicadas: la carpeta blog/ no existe. */
  blog: FuentesBlog | null;
}

export interface FuentesBlog {
  /** Fichas ya validadas (src/lib/blog.ts → leerEntradasTerminal). Solo entradas publicadas. */
  entradas: readonly EntradaTerminal[];
  textos: Pick<typeof TextosBlog, 'textos'>;
}

/** Cabecera común de cada archivo: «# Título» y una línea en blanco. */
const cabecera = (t: string): Linea[] => [titulo(`# ${t}`), vacia()];

/** «frase del día» → «Frase del día». */
const mayuscula = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);

const valor = (v: string | null): string => v ?? PENDIENTE;
const cifra = (v: number | null, numero: (n: number) => string): string => (v === null ? PENDIENTE : numero(v));

/** Líneas del canal de contacto activo (contacto/canal.txt). */
export function lineasCanal(canal: Contacto, textos: FuentesSistema['contacto']['canal'], terminal: FuentesSistema['terminal']['canal']): Linea[] {
  switch (canal.canal) {
    case 'placeholder':
      return [texto(textos.placeholder), tenue(textos.placeholderDetalle)];
    case 'email':
      return [enlace(`${textos.botonEmail}: ${canal.email}`, `mailto:${canal.email}?subject=${encodeURIComponent(canal.asunto)}`)];
    case 'formulario':
      return [texto(terminal.formulario), enlace(terminal.irAContacto, '/contacto')];
    case 'enlace':
      return [enlace(canal.etiqueta, canal.url, true)];
  }
}

function carpetaInicio(f: FuentesSistema): Carpeta {
  const { fraseDelDia, situaciones, comoTrabajo, hablemos } = f.inicio;
  const nombres = f.terminal.archivos.inicio;
  return carpeta([
    [nombres.fraseDelDia, archivo([...cabecera(mayuscula(fraseDelDia.etiqueta)), texto(f.frase)])],
    [
      nombres.situaciones,
      archivo([
        ...cabecera(situaciones.titulo),
        texto(situaciones.entradilla),
        // El id del enlace sale de la lista cerrada de inicio.ts, igual que en la portada.
        ...situaciones.lista.flatMap((s) => [vacia(), titulo(`## ${s.titulo}`), texto(s.texto), enlace(f.terminal.enlaces.situacion, `/contacto?situacion=${s.id}`)]),
      ]),
    ],
    [
      nombres.comoTrabajo,
      archivo([
        ...cabecera(comoTrabajo.titulo),
        texto(comoTrabajo.entradilla),
        ...comoTrabajo.pasos.flatMap((p, i) => [vacia(), titulo(`${i + 1}. ${p.titulo}`), texto(p.texto)]),
      ]),
    ],
    [nombres.hablemos, archivo([...cabecera(hablemos.titulo), texto(hablemos.texto), enlace(hablemos.cta, '/contacto')])],
  ]);
}

function carpetaSobreMi(f: FuentesSistema): Carpeta {
  const { recorrido, loQueSeHacer, inspiraciones, fueraDelTeclado, codigoHonor, perfiles } = f.sobreMi;
  const nombres = f.terminal.archivos.sobreMi;
  const completas = inspiracionesCompletas(inspiraciones.personas);
  const hijos: [string, Nodo][] = [
    [
      nombres.recorrido,
      archivo([
        ...cabecera(recorrido.titulo),
        // Mismas etapas que en la web; las **negritas** se quitan (el terminal es texto plano).
        ...recorrido.etapas.flatMap((e, i) => [
          ...(i === 0 ? [] : [vacia()]),
          tenue(`// ${etiquetaEtapa(i, recorrido.etiquetaEtapa)}`),
          titulo(`## ${e.anios} · ${e.titulo}`),
          ...e.parrafos.map((p) => texto(sinMarcas(p))),
          ...(e.enlace === undefined ? [] : [enlace(e.enlace.texto, e.enlace.href, true)]),
          ...(e.tarjetas ?? []).flatMap((t) => [titulo(`- ${t.titulo}`), ...(t.texto === undefined ? [] : [texto(`  ${sinMarcas(t.texto)}`)])]),
          ...(e.cierre === undefined ? [] : [texto(sinMarcas(e.cierre))]),
        ]),
      ]),
    ],
    [
      nombres.loQueSeHacer,
      archivo([
        ...cabecera(loQueSeHacer.titulo),
        ...loQueSeHacer.tarjetas.flatMap((t, i) => [
          ...(i === 0 ? [] : [vacia()]),
          titulo(`## ${t.titulo}`),
          ...(t.texto === undefined ? [] : [texto(sinMarcas(t.texto))]),
          ...(t.lista ?? []).map((l) => texto(`- ${l}`)),
        ]),
      ]),
    ],
    // inspiraciones.txt solo con las completas (nombre y frase): el terminal no enseña huecos [PENDIENTE].
    ...(completas.length === 0
      ? []
      : [
          [
            nombres.inspiraciones,
            archivo([...cabecera(inspiraciones.titulo), texto(inspiraciones.entradilla), ...completas.flatMap((p) => [vacia(), titulo(`## ${p.nombre}`), texto(`«${p.frase}»`)])]),
          ] satisfies [string, Nodo],
        ]),
    [nombres.fueraDelTeclado, archivo([...cabecera(fueraDelTeclado.titulo), texto(fueraDelTeclado.texto), ...fueraDelTeclado.aficiones.map((a) => texto(`- ${a}`))])],
    [
      nombres.codigoHonor,
      archivo([...cabecera(codigoHonor.titulo), ...codigoHonor.principios.flatMap((p, i) => [...(i === 0 ? [] : [vacia()]), titulo(`## ${p.titulo}`), texto(p.texto)])]),
    ],
  ];
  // Igual que en /sobre-mi: perfiles.txt solo existe si hay algún perfil configurado.
  const visibles = perfilesVisibles(f.perfiles, perfiles);
  if (visibles.length > 0) {
    hijos.push([
      nombres.perfiles,
      archivo([...cabecera(perfiles.titulo), texto(perfiles.entradilla), ...visibles.flatMap((p) => [vacia(), texto(`${p.nombre} · ${p.descripcion}`), enlace(p.url, p.url, true)])]),
    ]);
  }
  return carpeta(hijos);
}

function carpetaContacto(f: FuentesSistema): Carpeta {
  const { canal, queContarme, despues, zona } = f.contacto;
  const nombres = f.terminal.archivos.contacto;
  return carpeta([
    [
      nombres.canal,
      archivo([
        ...cabecera(canal.titulo),
        ...lineasCanal(f.canal, canal, f.terminal.canal),
        // Con el formulario, lineasCanal ya enlaza a /contacto.
        ...(f.canal.canal === 'formulario' ? [] : [vacia(), enlace(f.terminal.canal.irAContacto, '/contacto')]),
      ]),
    ],
    [
      nombres.queContarme,
      archivo([...cabecera(queContarme.titulo), texto(queContarme.entradilla), vacia(), ...queContarme.puntos.map((p) => texto(`- ${p}`)), vacia(), tenue(queContarme.aviso)]),
    ],
    [nombres.despues, archivo([...cabecera(despues.titulo), ...despues.pasos.flatMap((p, i) => [...(i === 0 ? [] : [vacia()]), titulo(`${i + 1}. ${p.titulo}`), texto(p.texto)])])],
    [nombres.zona, archivo([...cabecera(zona.titulo), texto(zona.texto), vacia(), ...zona.detalles.map((d) => texto(`${d.clave}: ${d.valor}`))])],
  ]);
}

function carpetaRetos(r: FuentesRetos, nombres: FuentesSistema['terminal']['archivos']['retos']): Carpeta {
  const { datos, totales, textos, formato } = r;
  const n = (v: number | null) => cifra(v, formato.numero);
  return carpeta([
    [
      nombres.perfil,
      archivo([
        ...cabecera(textos.perfil.titulo),
        texto(`${textos.perfil.campos.usuario}: ${valor(datos.perfil.usuario)}`),
        texto(`${textos.perfil.campos.rango}: ${valor(datos.perfil.rango)}`),
        texto(`${textos.perfil.campos.nivel}: ${valor(datos.perfil.nivel)}`),
        ...(datos.perfil.rangoClasico ? [texto(`${textos.perfil.campos.rangoClasico.toLowerCase()}: ${datos.perfil.rangoClasico}`)] : []),
        texto(`${textos.perfil.campos.actualizado}: ${datos.actualizado ? formato.fecha(datos.actualizado) : PENDIENTE}`),
        vacia(),
        r.enlacePerfil ? enlace(textos.perfil.enlace, r.enlacePerfil, true) : texto(`${textos.perfil.enlacePendiente}: ${PENDIENTE}`),
        vacia(),
        tenue(textos.cabecera.nota),
      ]),
    ],
    [
      nombres.cifras,
      archivo([
        ...cabecera(textos.cifras.titulo),
        titulo(`## ${textos.cifras.maquinas.titulo}: ${n(totales.maquinas)}`),
        ...datos.maquinas.map((m) => texto(`- ${m.dificultad}: ${n(m.hechas)}`)),
        vacia(),
        titulo(`## ${textos.cifras.challenges.titulo}: ${n(totales.challenges)}`),
        ...datos.challenges.map((c) => texto(`- ${c.categoria}: ${n(c.hechos)}`)),
      ]),
    ],
    [
      nombres.perfilCtf,
      archivo([
        ...cabecera(textos.perfilCtf.titulo),
        texto(textos.perfilCtf.entradilla),
        vacia(),
        texto(`${textos.perfilCtf.totales.pwns}: ${n(datos.perfilCtf.pwns)}`),
        texto(`${textos.perfilCtf.totales.puntos}: ${n(datos.perfilCtf.puntos)}`),
        texto(`${textos.perfilCtf.totales.ctfs}: ${n(datos.perfilCtf.ctfs)}`),
        vacia(),
        titulo(`## ${textos.perfilCtf.masResuelta}: ${valor(datos.perfilCtf.categoriaMasResuelta.nombre)}`),
        texto(`${textos.perfilCtf.campos.flags}: ${n(datos.perfilCtf.categoriaMasResuelta.flags)}`),
        texto(`${textos.perfilCtf.campos.puntos}: ${n(datos.perfilCtf.categoriaMasResuelta.puntos)}`),
        vacia(),
        titulo(`## ${textos.perfilCtf.masJugadas}`),
        ...datos.perfilCtf.categoriasMasJugadas.map((c, i) => texto(`${i + 1}. ${valor(c.nombre)} · ${n(c.flags)} ${textos.perfilCtf.campos.flags}`)),
      ]),
    ],
    [
      nombres.ctf,
      archivo([
        ...cabecera(textos.ctf.titulo),
        ...(datos.ctf.length === 0
          ? [texto(textos.ctf.vacio)]
          : [
              ...datos.ctf.flatMap((e, i) => [
                ...(i === 0 ? [] : [vacia()]),
                titulo(`## ${valor(e.nombre)}`),
                texto(`${textos.ctf.columnas.fecha.toLowerCase()}: ${e.fecha ? formato.fecha(e.fecha) : PENDIENTE}`),
                texto(`${textos.ctf.columnas.puesto.toLowerCase()}: ${n(e.puesto)}`),
              ]),
            ]),
      ]),
    ],
  ]);
}

/** blog/<slug>.txt: la ficha de cada entrada (la misma que en /blog) y el enlace al artículo. */
function carpetaBlog({ entradas, textos: { textos } }: FuentesBlog): Carpeta {
  return carpeta(
    entradas.map((e) => [
      `${e.slug}.txt`,
      archivo([
        ...cabecera(e.titulo),
        texto(e.descripcion),
        vacia(),
        tenue(`${fechaLegible(new Date(`${e.fecha}T00:00:00Z`))} · ${textos.lectura(e.minutos)}`),
        ...(e.etiquetas.length > 0 ? [tenue(e.etiquetas.map((t) => `#${t}`).join(' '))] : []),
        vacia(),
        // El slug ya está validado contra SLUG; rutaEntrada lo vuelve a comprobar.
        enlace(textos.leer, rutaEntrada(e.slug)),
      ]),
    ]),
  );
}

/** Nombres de las carpetas de primer nivel (coinciden con las páginas de la web). */
export const CARPETAS = { inicio: 'inicio', sobreMi: 'sobre-mi', contacto: 'contacto', retos: 'retos', blog: 'blog' } as const;

/** Construye el árbol completo. Es inmutable: el terminal es de solo lectura. */
export function construirSistema(f: FuentesSistema): Carpeta {
  const hijos: [string, Nodo][] = [
    [CARPETAS.inicio, carpetaInicio(f)],
    [CARPETAS.sobreMi, carpetaSobreMi(f)],
    [CARPETAS.contacto, carpetaContacto(f)],
  ];
  if (f.retos) hijos.push([CARPETAS.retos, carpetaRetos(f.retos, f.terminal.archivos.retos)]);
  if (f.blog && f.blog.entradas.length > 0) hijos.push([CARPETAS.blog, carpetaBlog(f.blog)]);
  return carpeta(hijos);
}
