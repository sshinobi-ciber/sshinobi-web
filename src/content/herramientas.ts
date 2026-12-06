/**
 * Herramientas que aparecen en la malla de los laterales (pantallas anchas, solo con ratón).
 * Es decoración: los nombres se dibujan en un <canvas> y los lectores de pantalla no los leen.
 *
 * Solo herramientas que uso de verdad: nada de relleno. Cada una lleva un icono genérico de su
 * categoría (src/lib/malla-iconos.ts), nunca el logotipo de la marca.
 */
import type { Icono } from '../lib/malla-iconos.ts';

export type Categoria =
  | 'web'
  | 'red'
  | 'contrasenas'
  | 'programacion'
  | 'osint'
  | 'forense'
  | 'reversing'
  | 'sistema';

export interface Herramienta {
  /** Identificador único, en minúsculas y con guiones. */
  id: string;
  /** Nombre tal cual se muestra junto al nodo. */
  nombre: string;
  categoria: Categoria;
  icono: Icono;
}

export const herramientas = [
  // Confirmadas por el dueño
  { id: 'burp-suite', nombre: 'Burp Suite', categoria: 'web', icono: 'red' },
  { id: 'john-the-ripper', nombre: 'John the Ripper', categoria: 'contrasenas', icono: 'terminal' },
  { id: 'nmap', nombre: 'Nmap', categoria: 'red', icono: 'red' },
  { id: 'python', nombre: 'Python', categoria: 'programacion', icono: 'codigo' },
  { id: 'osint', nombre: 'OSINT', categoria: 'osint', icono: 'lupa' },
  { id: 'forense', nombre: 'Forense', categoria: 'forense', icono: 'disco' },
  { id: 'reversing', nombre: 'Reversing', categoria: 'reversing', icono: 'engranaje' },

  // [DECIDIR] Por confirmar: no se muestran hasta que el dueño las confirme.
  // { id: 'kali-linux', nombre: 'Kali Linux', categoria: 'sistema', icono: 'terminal' },
  // { id: 'linux', nombre: 'Linux', categoria: 'sistema', icono: 'terminal' },
  // { id: 'windows', nombre: 'Windows', categoria: 'sistema', icono: 'portatil' },
  // { id: 'maquina-virtual', nombre: 'Máquina virtual', categoria: 'sistema', icono: 'maquina-virtual' },
  // { id: 'servidor-casero', nombre: 'Servidor casero', categoria: 'sistema', icono: 'servidor' },
] satisfies Herramienta[] as readonly Herramienta[];
