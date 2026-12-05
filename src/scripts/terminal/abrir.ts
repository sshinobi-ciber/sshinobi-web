/**
 * Interruptor «Modo terminal» de la cabecera. Es un enlace normal a /terminal:
 * sin JavaScript funciona tal cual. Con JavaScript, abre el terminal en un diálogo
 * sobre la página actual y descarga su código solo en ese momento (import diferido).
 */
const interruptores = document.querySelectorAll<HTMLAnchorElement>('[data-abrir-terminal]');

for (const interruptor of interruptores) {
  interruptor.addEventListener('click', (evento) => {
    // Ctrl/Cmd/Mayús + clic o clic central: se respeta abrir en otra pestaña.
    if (evento.defaultPrevented || evento.button !== 0 || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
    evento.preventDefault();

    // En /terminal ya está la consola: solo se lleva el foco a ella.
    const enPagina = document.querySelector<HTMLElement>('[data-terminal-pagina]:not([hidden]) input');
    if (enPagina) {
      enPagina.focus();
      return;
    }

    import('./dialogo')
      .then(({ abrirTerminal }) => abrirTerminal(interruptor))
      // Si la descarga del código o del CSS falla (sin conexión, por ejemplo), se va a /terminal.
      .catch(() => window.location.assign(interruptor.href));
  });
}
