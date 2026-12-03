/**
 * Página /contacto: muestra la situación elegida en las tarjetas de la portada.
 *
 * - Lee ?situacion=<id> de la URL y lo VALIDA contra la lista cerrada de ids
 *   (cualquier otro valor se ignora; nunca se inserta texto de la URL en la página).
 * - Refleja la situación en el canal activo (asunto del correo o desplegable del formulario).
 */
import { esIdSituacion } from '../content/inicio';

const panel = document.querySelector<HTMLElement>('[data-contacto]');

function leerTitulos(json: string | undefined): Record<string, string> {
  if (!json) return {};
  try {
    const datos: unknown = JSON.parse(json);
    return typeof datos === 'object' && datos !== null ? (datos as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function aplicar(valor: string | null): void {
  if (!panel || !esIdSituacion(valor)) return;
  const titulo = leerTitulos(panel.dataset['situaciones'])[valor];
  if (!titulo) return;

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
  if (select) select.value = valor;
}

aplicar(new URLSearchParams(window.location.search).get('situacion'));
