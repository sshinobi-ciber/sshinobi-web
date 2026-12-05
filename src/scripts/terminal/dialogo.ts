/**
 * Terminal en un <dialog> modal sobre la página actual. Este módulo (y la consola,
 * los textos y su CSS) solo se descarga cuando alguien pulsa «Modo terminal»:
 * lo importa de forma diferida src/scripts/terminal/abrir.ts.
 *
 * <dialog> + showModal() atrapa el foco dentro del terminal y deja inerte el resto
 * de la página. Al cerrar, el foco vuelve al interruptor que lo abrió.
 */
import { montarConsola, type Consola } from './consola';
import { interfaz } from '../../content/terminal';
import { rutaLimpia } from '../../lib/ruta';
// ?url: Vite emite el CSS como archivo propio (con hash) y aquí solo llega su ruta.
// Un import normal haría que Astro lo enlazara en todas las páginas.
import urlCss from '../../styles/terminal.css?url';

let dialogo: HTMLDialogElement | null = null;
let consola: Consola | null = null;
let origen: HTMLElement | null = null;

/** Añade el CSS del terminal (una vez) y espera a que cargue, para no mostrarlo sin estilos. */
function cargarCss(): Promise<void> {
  if (document.querySelector('link[data-terminal-css]')) return Promise.resolve();
  return new Promise((resolver, rechazar) => {
    const enlace = document.createElement('link');
    enlace.rel = 'stylesheet';
    enlace.href = urlCss;
    enlace.dataset['terminalCss'] = '';
    enlace.addEventListener('load', () => resolver(), { once: true });
    enlace.addEventListener('error', () => {
      enlace.remove();
      rechazar(new Error('No se pudo cargar el CSS del terminal'));
    }, { once: true });
    document.head.append(enlace);
  });
}

function cerrar(): void {
  if (dialogo?.open) dialogo.close();
}

/** Devuelve el foco al interruptor; si quedó oculto (menú móvil cerrado), al botón del menú. */
function devolverFoco(): void {
  const menuCerrado = origen?.closest('details:not([open])');
  const destino = menuCerrado?.querySelector<HTMLElement>('summary') ?? origen;
  destino?.focus();
}

function crearDialogo(): { dialogo: HTMLDialogElement; consola: Consola } {
  const nuevo = document.createElement('dialog');
  nuevo.className = 'terminal-dialogo';
  nuevo.setAttribute('aria-label', interfaz.nombre);
  const nuevaConsola = montarConsola({
    contenedor: nuevo,
    alSalir: cerrar,
    alAbrir: (href) => {
      // Si ya estás en esa página, basta con cerrar el terminal.
      if (rutaLimpia(window.location.pathname) === href) cerrar();
      else window.location.assign(href);
    },
  });
  // Esc nativo del diálogo: mismo camino que `exit`.
  nuevo.addEventListener('cancel', (evento) => {
    evento.preventDefault();
    cerrar();
  });
  nuevo.addEventListener('close', devolverFoco);
  document.body.append(nuevo);
  return { dialogo: nuevo, consola: nuevaConsola };
}

export async function abrirTerminal(desde: HTMLElement): Promise<void> {
  await cargarCss();
  origen = desde;
  if (!dialogo || !consola) ({ dialogo, consola } = crearDialogo());
  if (!dialogo.open) dialogo.showModal();
  consola.enfocar();
}
