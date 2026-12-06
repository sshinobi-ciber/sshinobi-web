/**
 * Datos de /retos (estadísticas de Hack The Box).
 *
 * Única puerta de entrada a src/content/retos.json: valida el archivo en cada build
 * (si algo está mal escrito, el build falla con un mensaje claro) y calcula los totales.
 * Reglas:
 * - null = dato pendiente: se muestra [PENDIENTE]. Nunca se inventa un número.
 * - Un total solo se calcula si TODOS sus sumandos tienen valor; si falta alguno, es null.
 * - Solo cifras y nombres: nada de pasos, pistas ni soluciones.
 *
 * Preparado para una sincronización futura: un script podría escribir el mismo JSON
 * (con "fuente": "sincronizacion") y la web no cambiaría. Ver README («/retos»).
 * El enlace al perfil oficial está en src/config/site.ts (perfiles.hackTheBox).
 */
import datos from '../content/retos.json' with { type: 'json' };

export type Fuente = 'manual' | 'sincronizacion';

export interface PerfilHtb {
  usuario: string | null;
  /** Rango del sistema de XP (el principal). */
  rango: string | null;
  nivel: string | null;
  /** Rango del sistema clásico (opcional): si es null o no está, no se muestra. */
  rangoClasico: string | null;
}

export interface Maquinas {
  dificultad: string;
  hechas: number | null;
}

export interface Challenges {
  categoria: string;
  hechos: number | null;
}

export interface EventoCtf {
  nombre: string | null;
  /** AAAA-MM-DD */
  fecha: string | null;
  puesto: number | null;
}

/** Perfil de CTF de Hack The Box: distinto del de labs, con sus propias resoluciones. */
export interface PerfilCtf {
  /** Total Pwns. */
  pwns: number | null;
  /** Total Points. */
  puntos: number | null;
  /** Total CTFs. */
  ctfs: number | null;
  /** Most Solved Category. */
  categoriaMasResuelta: { nombre: string | null; flags: number | null; puntos: number | null };
  /** Most Played Categories (hasta 3). */
  categoriasMasJugadas: { nombre: string | null; flags: number | null }[];
}

export interface Retos {
  publicar: boolean;
  fuente: Fuente;
  /** AAAA-MM-DD */
  actualizado: string | null;
  perfil: PerfilHtb;
  maquinas: Maquinas[];
  challenges: Challenges[];
  perfilCtf: PerfilCtf;
  ctf: EventoCtf[];
}

// --- Validación (sin dependencias) ---------------------------------------------

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

function fallo(ruta: string, esperado: string): never {
  throw new Error(`src/content/retos.json: «${ruta}» debe ser ${esperado}.`);
}

function objeto(valor: unknown, ruta: string): Record<string, unknown> {
  if (typeof valor !== 'object' || valor === null || Array.isArray(valor)) fallo(ruta, 'un objeto');
  return valor as Record<string, unknown>;
}

function lista(valor: unknown, ruta: string): unknown[] {
  if (!Array.isArray(valor)) fallo(ruta, 'una lista');
  return valor;
}

function texto(valor: unknown, ruta: string): string {
  if (typeof valor !== 'string' || !valor.trim()) fallo(ruta, 'un texto');
  return valor;
}

function textoONulo(valor: unknown, ruta: string): string | null {
  if (valor === null) return null;
  return texto(valor, ruta);
}

function fechaONula(valor: unknown, ruta: string): string | null {
  if (valor === null) return null;
  if (typeof valor !== 'string' || !FECHA.test(valor) || Number.isNaN(Date.parse(valor))) {
    fallo(ruta, 'una fecha AAAA-MM-DD o null');
  }
  return valor;
}

function enteroONulo(valor: unknown, ruta: string, minimo: number): number | null {
  if (valor === null) return null;
  if (typeof valor !== 'number' || !Number.isInteger(valor) || valor < minimo) {
    fallo(ruta, `un número entero ≥ ${minimo} o null`);
  }
  return valor;
}

export function validarRetos(crudo: unknown): Retos {
  const r = objeto(crudo, 'raíz');
  if (typeof r['publicar'] !== 'boolean') fallo('publicar', 'true o false');
  if (r['fuente'] !== 'manual' && r['fuente'] !== 'sincronizacion') fallo('fuente', '"manual" o "sincronizacion"');
  const perfil = objeto(r['perfil'], 'perfil');
  const perfilCtf = objeto(r['perfilCtf'], 'perfilCtf');
  const masResuelta = objeto(perfilCtf['categoriaMasResuelta'], 'perfilCtf.categoriaMasResuelta');
  const masJugadas = lista(perfilCtf['categoriasMasJugadas'], 'perfilCtf.categoriasMasJugadas');
  if (masJugadas.length > 3) fallo('perfilCtf.categoriasMasJugadas', 'una lista de 3 como mucho');
  return {
    publicar: r['publicar'],
    fuente: r['fuente'],
    actualizado: fechaONula(r['actualizado'], 'actualizado'),
    perfil: {
      usuario: textoONulo(perfil['usuario'], 'perfil.usuario'),
      rango: textoONulo(perfil['rango'], 'perfil.rango'),
      nivel: textoONulo(perfil['nivel'], 'perfil.nivel'),
      // Opcional: si el campo no está en el JSON, cuenta como null.
      rangoClasico: 'rangoClasico' in perfil ? textoONulo(perfil['rangoClasico'], 'perfil.rangoClasico') : null,
    },
    maquinas: lista(r['maquinas'], 'maquinas').map((m, i) => {
      const o = objeto(m, `maquinas[${i}]`);
      return {
        dificultad: texto(o['dificultad'], `maquinas[${i}].dificultad`),
        hechas: enteroONulo(o['hechas'], `maquinas[${i}].hechas`, 0),
      };
    }),
    challenges: lista(r['challenges'], 'challenges').map((c, i) => {
      const o = objeto(c, `challenges[${i}]`);
      return {
        categoria: texto(o['categoria'], `challenges[${i}].categoria`),
        hechos: enteroONulo(o['hechos'], `challenges[${i}].hechos`, 0),
      };
    }),
    perfilCtf: {
      pwns: enteroONulo(perfilCtf['pwns'], 'perfilCtf.pwns', 0),
      puntos: enteroONulo(perfilCtf['puntos'], 'perfilCtf.puntos', 0),
      ctfs: enteroONulo(perfilCtf['ctfs'], 'perfilCtf.ctfs', 0),
      categoriaMasResuelta: {
        nombre: textoONulo(masResuelta['nombre'], 'perfilCtf.categoriaMasResuelta.nombre'),
        flags: enteroONulo(masResuelta['flags'], 'perfilCtf.categoriaMasResuelta.flags', 0),
        puntos: enteroONulo(masResuelta['puntos'], 'perfilCtf.categoriaMasResuelta.puntos', 0),
      },
      categoriasMasJugadas: masJugadas.map((c, i) => {
        const o = objeto(c, `perfilCtf.categoriasMasJugadas[${i}]`);
        return {
          nombre: textoONulo(o['nombre'], `perfilCtf.categoriasMasJugadas[${i}].nombre`),
          flags: enteroONulo(o['flags'], `perfilCtf.categoriasMasJugadas[${i}].flags`, 0),
        };
      }),
    },
    ctf: lista(r['ctf'], 'ctf').map((e, i) => {
      const o = objeto(e, `ctf[${i}]`);
      return {
        nombre: textoONulo(o['nombre'], `ctf[${i}].nombre`),
        fecha: fechaONula(o['fecha'], `ctf[${i}].fecha`),
        puesto: enteroONulo(o['puesto'], `ctf[${i}].puesto`, 1),
      };
    }),
  };
}

// --- Datos listos para usar -----------------------------------------------------

export const retos: Retos = validarRetos(datos);

/** Suma solo si todos los valores existen; si falta alguno (o no hay ninguno), null. */
export function sumaCompleta(valores: (number | null)[]): number | null {
  if (valores.length === 0 || valores.some((v) => v === null)) return null;
  return (valores as number[]).reduce((a, b) => a + b, 0);
}

export const totales = {
  maquinas: sumaCompleta(retos.maquinas.map((m) => m.hechas)),
  challenges: sumaCompleta(retos.challenges.map((c) => c.hechos)),
};

/** «2026-03-05» → «5 de marzo de 2026». */
export function fechaLarga(iso: string): string {
  return new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}

/**
 * Columnas de un mural de cajas en pantallas anchas, para 1 a 8 cajas sin una fila casi vacía:
 * hasta 4 van en una fila; con más, en dos filas lo más parejas posible (5 → 3 + 2, 8 → 4 + 4).
 * La fila incompleta se centra en el componente, así que no quedan huecos en un lado.
 */
export function columnasMural(cajas: number): number {
  if (!Number.isInteger(cajas) || cajas < 1) return 1;
  return cajas <= 4 ? cajas : Math.ceil(cajas / 2);
}

/** Números con separador de miles español: 12345 → «12.345». */
export function numero(n: number): string {
  return new Intl.NumberFormat('es-ES').format(n);
}
