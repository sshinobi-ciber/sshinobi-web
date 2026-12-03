/**
 * Lleva la situación elegida en las tarjetas hasta la sección de contacto.
 *
 * - Lee ?situacion=<id> de la URL (funciona aunque se llegue desde un enlace).
 * - Al pulsar una tarjeta, evita recargar la página: actualiza la URL y baja a Contacto.
 * - Refleja la situación en el canal activo (asunto del correo o desplegable del formulario).
 * Sin JavaScript, las tarjetas siguen llevando a #contacto.
 */

const panel = document.querySelector<HTMLElement>('[data-contacto]');
const titulos = leerTitulos(panel?.dataset['situaciones']);

function leerTitulos(json: string | undefined): Record<string, string> {
  if (!json) return {};
  try {
    const datos: unknown = JSON.parse(json);
    return typeof datos === 'object' && datos !== null ? (datos as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function aplicar(id: string | null): void {
  if (!panel || !id || !Object.hasOwn(titulos, id)) return;
  const titulo = titulos[id] ?? '';

  const aviso = panel.querySelector<HTMLElement>('[data-situacion-elegida]');
  const destino = panel.querySelector<HTMLElement>('[data-situacion-titulo]');
  if (aviso && destino) {
    destino.textContent = titulo;
    aviso.hidden = false;
  }

  const email = panel.querySelector<HTMLAnchorElement>('[data-contacto-email]');
  if (email?.dataset['email']) {
    const asunto = `${email.dataset['asunto'] ?? ''} · ${titulo}`;
    email.href = `mailto:${email.dataset['email']}?subject=${encodeURIComponent(asunto)}`;
  }

  const select = panel.querySelector<HTMLSelectElement>('[data-contacto-select]');
  if (select) select.value = id;
}

// 1) Situación que venga en la URL
aplicar(new URLSearchParams(window.location.search).get('situacion'));

// 2) Clic en una tarjeta: sin recarga
document.querySelectorAll<HTMLAnchorElement>('a[data-situacion]').forEach((tarjeta) => {
  tarjeta.addEventListener('click', (evento) => {
    if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey || evento.button !== 0) return;
    const id = tarjeta.dataset['situacion'] ?? null;
    if (!panel || !id) return;
    evento.preventDefault();

    aplicar(id);
    const url = new URL(window.location.href);
    url.searchParams.set('situacion', id);
    url.hash = 'contacto';
    history.pushState(null, '', url);

    const seccion = document.getElementById('contacto');
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    seccion?.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth' });
    // Mueve el foco al título de contacto para lectores de pantalla y teclado
    const titulo = document.getElementById('contacto-titulo');
    if (titulo) {
      titulo.setAttribute('tabindex', '-1');
      titulo.focus({ preventScroll: true });
    }
  });
});
