/**
 * /terminal: sustituye el aviso «necesita JavaScript» por la consola.
 * Sin JavaScript, el aviso y su enlace a la web normal se quedan como están.
 */
import { montarConsola } from './consola';

const zona = document.querySelector<HTMLElement>('[data-terminal-pagina]');
const aviso = document.querySelector<HTMLElement>('[data-terminal-aviso]');

if (zona && aviso) {
  const consola = montarConsola({
    contenedor: zona,
    alSalir: () => window.location.assign('/'),
    alAbrir: (href) => window.location.assign(href),
  });
  aviso.hidden = true;
  zona.hidden = false;
  consola.enfocar();
}
