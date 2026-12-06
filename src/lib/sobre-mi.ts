/**
 * Lógica pura de /sobre-mi (la usan los componentes y el modo terminal; se prueba con `npm test`).
 */
import { tieneValor } from './pendiente.ts';
import { trozos } from './negritas.ts';
import type { Etapa, Inspiracion } from '../content/sobre-mi.ts';

export interface Perfil {
  readonly nombre: string;
  readonly url: string;
  readonly descripcion: string;
}

/** Solo los perfiles con URL (site.perfiles), en orden: GitHub y Hack The Box. */
export function perfilesVisibles(
  urls: { readonly github: string | null; readonly hackTheBox: string | null },
  descripciones: { readonly github: string; readonly hackTheBox: string },
): Perfil[] {
  const todos = [
    { nombre: 'GitHub', url: urls.github, descripcion: descripciones.github },
    { nombre: 'Hack The Box', url: urls.hackTheBox, descripcion: descripciones.hackTheBox },
  ];
  return todos.filter((p): p is Perfil => tieneValor(p.url));
}

export interface Practica {
  /** Tarjeta resumen de /retos: solo si "publicar" es true en retos.json. */
  readonly retos: boolean;
  readonly perfiles: readonly Perfil[];
}

/** Qué muestra «Dónde practico»; null = la sección no aparece (ni retos ni perfiles). */
export function practicaVisible(retosPublicados: boolean, perfiles: readonly Perfil[]): Practica | null {
  if (!retosPublicados && perfiles.length === 0) return null;
  return { retos: retosPublicados, perfiles };
}

/** «// 01 · etapa»: número de la etapa con dos cifras (empieza en 1). */
export function etiquetaEtapa(indice: number, palabra: string): string {
  return `${String(indice + 1).padStart(2, '0')} · ${palabra}`;
}

/**
 * «en paralelo con la etapa 2» para la etapa de índice 2 (la tercera): la anterior es la número
 * `indice` contada desde 1. Solo tiene sentido a partir de la segunda etapa.
 */
export function etiquetaSolape(indice: number, texto: string): string {
  if (!Number.isInteger(indice) || indice < 1) throw new Error(`La etapa ${indice + 1} no tiene etapa anterior con la que solaparse`);
  return `${texto} ${indice}`;
}

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Comprueba que las etapas están bien escritas y devuelve los problemas (vacío = correcto):
 * ids válidos y únicos, título y años, negritas cerradas, enlaces https, la primera no puede
 * solaparse con una anterior y cada etapa tiene algo que contar.
 */
export function problemasEtapas(etapas: readonly Etapa[]): string[] {
  const problemas: string[] = [];
  const ids = new Set<string>();
  etapas.forEach((e, i) => {
    const donde = `etapa ${i + 1} (${e.id})`;
    if (!ID.test(e.id)) problemas.push(`${donde}: id inválido`);
    if (ids.has(e.id)) problemas.push(`${donde}: id repetido`);
    ids.add(e.id);
    if (e.titulo.trim() === '' || e.anios.trim() === '') problemas.push(`${donde}: falta el título o los años`);
    if (i === 0 && e.solapaConAnterior === true) problemas.push(`${donde}: la primera etapa no puede solaparse`);
    if (e.parrafos.length === 0 && (e.tarjetas ?? []).length === 0) problemas.push(`${donde}: sin párrafos ni tarjetas`);
    if (e.enlace !== undefined && !e.enlace.href.startsWith('https://')) problemas.push(`${donde}: el enlace no es https`);
    const textos = [...e.parrafos, ...(e.tarjetas ?? []).flatMap((t) => (t.texto === undefined ? [] : [t.texto])), ...(e.cierre === undefined ? [] : [e.cierre])];
    for (const t of textos) {
      try {
        trozos(t);
      } catch (error) {
        problemas.push(`${donde}: ${(error as Error).message}`);
      }
    }
  });
  return problemas;
}

/**
 * Iniciales para el avatar cuando no hay foto: las dos primeras palabras con mayúscula
 * («Mario Alonso Puig» → «MA»). Sin nombre, cadena vacía (el círculo se queda vacío).
 */
export function iniciales(nombre: string | null): string {
  if (nombre === null) return '';
  return nombre
    .trim()
    .split(/\s+/)
    .filter((p) => p !== '')
    .slice(0, 2)
    .map((p) => p.charAt(0).toLocaleUpperCase('es'))
    .join('');
}

/** Las que tienen nombre y frase (el terminal solo enseña esas: no muestra huecos [PENDIENTE]). */
export function inspiracionesCompletas(personas: readonly Inspiracion[]): { nombre: string; frase: string }[] {
  return personas.flatMap((p) => (tieneValor(p.nombre) && tieneValor(p.frase) ? [{ nombre: p.nombre, frase: p.frase }] : []));
}

/**
 * Comprueba las inspiraciones (vacío = correcto): ids válidos y únicos, como mucho 4,
 * y frases sin comillas propias (las pone la web) ni texto vacío.
 */
export function problemasInspiraciones(personas: readonly Inspiracion[]): string[] {
  const problemas: string[] = [];
  if (personas.length > 4) problemas.push(`hay ${personas.length} inspiraciones y el hueco es para 4`);
  const ids = new Set<string>();
  personas.forEach((p, i) => {
    const donde = `inspiración ${i + 1} (${p.id})`;
    if (!ID.test(p.id)) problemas.push(`${donde}: id inválido`);
    if (ids.has(p.id)) problemas.push(`${donde}: id repetido`);
    ids.add(p.id);
    if (p.nombre !== null && p.nombre.trim() === '') problemas.push(`${donde}: nombre vacío (usa null)`);
    if (p.frase !== null && p.frase.trim() === '') problemas.push(`${donde}: frase vacía (usa null)`);
    if (p.frase !== null && /^["«“']|["»”']$/.test(p.frase.trim())) problemas.push(`${donde}: la frase va sin comillas`);
  });
  return problemas;
}
