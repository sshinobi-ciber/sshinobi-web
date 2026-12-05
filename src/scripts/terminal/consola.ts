/**
 * Vista del modo terminal: crea la consola dentro de un contenedor y la conecta al
 * intérprete. La usan /terminal (src/scripts/terminal/pagina.ts) y el diálogo que
 * abre la cabecera (src/scripts/terminal/dialogo.ts).
 *
 * El CSS (src/styles/terminal.css) NO se importa aquí: Astro lo añadiría a todas las
 * páginas. Lo importa /terminal y lo carga dialogo.ts solo al abrir el terminal.
 *
 * Seguridad: todo el DOM se crea con createElement y el texto se escribe SIEMPRE con
 * textContent. Nada de innerHTML, eval ni estilos en línea. Los enlaces solo aceptan
 * rutas propias, https: y mailto:.
 */
import { crearInterprete, LARGO_MAXIMO_ENTRADA } from '../../lib/terminal/interprete';
import type { Linea } from '../../lib/terminal/salida';
import { atajos, bienvenida, interfaz } from '../../content/terminal';
import { crearDatos } from './datos';

/** Respuestas que se conservan en pantalla (las más antiguas se borran). */
const MAXIMO_BLOQUES = 200;

export interface OpcionesConsola {
  contenedor: HTMLElement;
  /** `exit`, Esc o el botón «Volver a la web». */
  alSalir: () => void;
  /** `open <página>`: href ya validado contra la lista cerrada. */
  alAbrir: (href: string) => void;
}

export interface Consola {
  /** Pone el foco en la consola: en el campo con ratón o teclado; en la salida si es táctil (sin sacar el teclado). */
  enfocar(): void;
}

let contador = 0;

function crear<K extends keyof HTMLElementTagNameMap>(etiqueta: K, clase?: string, contenido?: string): HTMLElementTagNameMap[K] {
  const elemento = document.createElement(etiqueta);
  if (clase) elemento.className = clase;
  if (contenido !== undefined) elemento.textContent = contenido;
  return elemento;
}

/** Defensa extra: aunque los href vienen de la configuración, solo se aceptan estos esquemas. */
function hrefSeguro(href: string): boolean {
  return (href.startsWith('/') && !href.startsWith('//')) || href.startsWith('https://') || href.startsWith('mailto:');
}

export function montarConsola({ contenedor, alSalir, alAbrir }: OpcionesConsola): Consola {
  const interprete = crearInterprete(crearDatos());
  const id = `terminal-${++contador}`;

  const raiz = crear('div', 'terminal');

  const barra = crear('div', 'terminal__barra');
  const titulo = crear('p', 'terminal__titulo', `${interfaz.usuario}@${interfaz.maquina}`);
  titulo.setAttribute('aria-hidden', 'true');
  const volver = crear('button', 'terminal__volver', interfaz.volver);
  volver.type = 'button';
  barra.append(titulo, volver);

  const salida = crear('div', 'terminal__salida');
  salida.setAttribute('role', 'log');
  salida.setAttribute('aria-label', interfaz.salida);
  // Se puede desplazar con teclado.
  salida.tabIndex = 0;

  const formulario = crear('form', 'terminal__formulario');
  formulario.setAttribute('autocomplete', 'off');
  const etiqueta = crear('label', 'terminal__prompt');
  etiqueta.htmlFor = `${id}-entrada`;
  const prompt = crear('span', undefined, interprete.prompt());
  prompt.setAttribute('aria-hidden', 'true');
  etiqueta.append(prompt, crear('span', 'solo-lectores', interfaz.entrada));
  const entrada = crear('input', 'terminal__entrada');
  entrada.id = `${id}-entrada`;
  entrada.type = 'text';
  entrada.maxLength = LARGO_MAXIMO_ENTRADA;
  entrada.placeholder = interfaz.pista;
  entrada.autocomplete = 'off';
  entrada.spellcheck = false;
  entrada.enterKeyHint = 'send';
  entrada.setAttribute('autocapitalize', 'off');
  entrada.setAttribute('autocorrect', 'off');
  formulario.append(etiqueta, entrada);

  // Botones con los comandos más útiles: escribir en una consola desde el móvil es incómodo.
  const grupoAtajos = crear('div', 'terminal__atajos');
  grupoAtajos.setAttribute('role', 'group');
  grupoAtajos.setAttribute('aria-label', interfaz.atajos);
  for (const comando of atajos) {
    const boton = crear('button', 'terminal__atajo', comando);
    boton.type = 'button';
    boton.dataset['comando'] = comando;
    grupoAtajos.append(boton);
  }

  raiz.append(barra, salida, formulario, grupoAtajos);
  contenedor.replaceChildren(raiz);

  // --- Salida -------------------------------------------------------------------

  function nodoLinea(linea: Linea): HTMLElement {
    switch (linea.tipo) {
      case 'enlace': {
        const p = crear('p', 'terminal__linea');
        if (!hrefSeguro(linea.href)) {
          p.textContent = linea.texto;
          return p;
        }
        const a = crear('a', undefined, linea.texto);
        a.href = linea.href;
        if (linea.externo) a.rel = 'noopener noreferrer external';
        p.append(a);
        return p;
      }
      case 'opciones': {
        const lista = crear('ul', 'terminal__opciones');
        lista.setAttribute('role', 'list');
        for (const { texto, comando } of linea.elementos) {
          const boton = crear('button', 'terminal__opcion', texto);
          boton.type = 'button';
          boton.dataset['comando'] = comando;
          const item = crear('li');
          item.append(boton);
          lista.append(item);
        }
        return lista;
      }
      default:
        return crear('p', `terminal__linea terminal__linea--${linea.tipo}`, linea.texto);
    }
  }

  /** Añade una respuesta a la salida: un bloque por respuesta, que el lector de pantalla anuncia de una vez. */
  function bloque(nodos: HTMLElement[]): void {
    const contenedorBloque = crear('div', 'terminal__bloque');
    contenedorBloque.append(...nodos);
    salida.append(contenedorBloque);
    while (salida.childElementCount > MAXIMO_BLOQUES) salida.firstElementChild?.remove();
    salida.scrollTop = salida.scrollHeight;
  }

  /** Repite lo escrito tras el prompt, como hace una consola. */
  function eco(texto: string): HTMLElement {
    const p = crear('p', 'terminal__linea terminal__linea--eco');
    p.append(crear('span', 'terminal__eco-prompt', `${interprete.prompt()} `), document.createTextNode(texto));
    return p;
  }

  // --- Ejecución ----------------------------------------------------------------

  let posicionHistorial = -1;

  function ejecutar(texto: string): void {
    const lineaEco = eco(texto);
    const resultado = interprete.ejecutar(texto);
    posicionHistorial = -1;

    if (resultado.accion?.tipo === 'limpiar') salida.replaceChildren();
    else bloque([lineaEco, ...resultado.lineas.map(nodoLinea)]);
    prompt.textContent = interprete.prompt();

    if (resultado.accion?.tipo === 'salir') alSalir();
    if (resultado.accion?.tipo === 'abrir') alAbrir(resultado.accion.href);
  }

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const texto = entrada.value;
    entrada.value = '';
    ejecutar(texto);
  });

  // Botones de la salida (p. ej., entradas de `ls`): ejecutan su comando.
  salida.addEventListener('click', (evento) => {
    const boton = evento.target instanceof Element ? evento.target.closest<HTMLButtonElement>('button[data-comando]') : null;
    const comando = boton?.dataset['comando'];
    if (comando) ejecutar(comando);
  });

  // Con ratón, un clic en la salida (sin seleccionar texto) devuelve el foco al campo.
  salida.addEventListener('pointerup', (evento) => {
    if (evento.pointerType !== 'mouse' || evento.target instanceof HTMLButtonElement || evento.target instanceof HTMLAnchorElement) return;
    if (window.getSelection()?.toString()) return;
    entrada.focus({ preventScroll: true });
  });

  grupoAtajos.addEventListener('click', (evento) => {
    const comando = evento.target instanceof HTMLButtonElement ? evento.target.dataset['comando'] : undefined;
    if (comando) ejecutar(comando);
  });

  volver.addEventListener('click', alSalir);

  entrada.addEventListener('keydown', (evento) => {
    const historial = interprete.historial();
    switch (evento.key) {
      case 'ArrowUp':
        if (historial.length === 0) return;
        evento.preventDefault();
        posicionHistorial = posicionHistorial === -1 ? historial.length - 1 : Math.max(0, posicionHistorial - 1);
        entrada.value = historial[posicionHistorial] ?? '';
        return;
      case 'ArrowDown':
        if (posicionHistorial === -1) return;
        evento.preventDefault();
        posicionHistorial = posicionHistorial + 1 >= historial.length ? -1 : posicionHistorial + 1;
        entrada.value = posicionHistorial === -1 ? '' : (historial[posicionHistorial] ?? '');
        return;
      case 'Tab': {
        // Solo se intercepta si hay algo que completar: si no, Tab mueve el foco (sin trampas de teclado).
        if (evento.shiftKey || entrada.value.trim() === '') return;
        const { entrada: nueva, opciones } = interprete.completar(entrada.value);
        if (nueva === entrada.value && opciones.length === 0) return;
        evento.preventDefault();
        entrada.value = nueva;
        if (opciones.length > 0) bloque([eco(entrada.value), nodoLinea({ tipo: 'tenue', texto: opciones.join('  ') })]);
        return;
      }
      case 'c':
        // Ctrl+C sin texto seleccionado: descarta la línea, como en una consola.
        if (evento.ctrlKey && entrada.selectionStart === entrada.selectionEnd) {
          evento.preventDefault();
          bloque([eco(`${entrada.value}^C`)]);
          entrada.value = '';
        }
        return;
      case 'l':
        if (evento.ctrlKey) {
          evento.preventDefault();
          salida.replaceChildren();
        }
        return;
    }
  });

  // Esc sale del terminal desde cualquier punto de la consola.
  raiz.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') {
      evento.preventDefault();
      alSalir();
    }
  });

  bloque(bienvenida.map((t, i) => nodoLinea({ tipo: i === 0 ? 'titulo' : 'texto', texto: t })));

  return {
    enfocar() {
      if (window.matchMedia('(pointer: coarse)').matches) salida.focus({ preventScroll: true });
      else entrada.focus({ preventScroll: true });
    },
  };
}
