/**
 * Fuentes para los tests: los textos REALES de src/content y unos datos de retos de prueba.
 * (Los datos de prueba solo existen aquí; nunca llegan a la web.)
 */
import * as inicio from '../../src/content/inicio.ts';
import * as sobreMi from '../../src/content/sobre-mi.ts';
import * as contacto from '../../src/content/contacto.ts';
import * as textosRetos from '../../src/content/retos.ts';
import * as terminal from '../../src/content/terminal.ts';
import type { FuentesRetos, FuentesSistema } from '../../src/lib/terminal/sistema-archivos.ts';

export const retosDePrueba: FuentesRetos = {
  datos: {
    publicar: true,
    fuente: 'manual',
    actualizado: '2026-01-02',
    perfil: { usuario: 'prueba', rango: null, nivel: null, rangoClasico: null },
    maquinas: [
      { dificultad: 'Fácil', hechas: 3 },
      { dificultad: 'Media', hechas: null },
    ],
    challenges: [{ categoria: 'Web', hechos: 2 }],
    perfilCtf: {
      pwns: 4,
      puntos: null,
      ctfs: 2,
      categoriaMasResuelta: { nombre: 'Web', flags: 3, puntos: null },
      categoriasMasJugadas: [
        { nombre: 'Web', flags: 3 },
        { nombre: null, flags: null },
      ],
    },
    ctf: [],
  },
  totales: { maquinas: null, challenges: 2 },
  textos: textosRetos,
  enlacePerfil: null,
  formato: { fecha: (iso) => iso, numero: (n) => String(n) },
};

export function fuentes(cambios: Partial<FuentesSistema> = {}): FuentesSistema {
  return {
    inicio,
    frase: 'Frase de prueba',
    sobreMi,
    perfiles: { github: null, hackTheBox: null },
    contacto,
    canal: { canal: 'placeholder' },
    terminal,
    retos: null,
    blog: null,
    ...cambios,
  };
}
