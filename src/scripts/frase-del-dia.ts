/**
 * Sustituye la frase renderizada en el build por la que toca hoy.
 * Las frases vienen empaquetadas desde src/content/frases.json (sin fetch).
 */
import frases from '../content/frases.json';
import { indiceDelDia } from '../lib/frase';

const destino = document.querySelector<HTMLElement>('[data-frase-del-dia]');
const frase = frases[indiceDelDia(new Date(), frases.length)];

if (destino && frase) {
  destino.textContent = frase;
}
