/**
 * Puerta de la malla de los laterales (ver src/components/Malla.astro).
 * Solo carga el código del lienzo con ratón y ventana ancha. Si al principio no se cumple
 * (por ejemplo, una ventana estrecha que luego se agranda), espera al cambio.
 */
const CONDICION = '(min-width: 100rem) and (hover: hover) and (pointer: fine)';

const consulta = window.matchMedia(CONDICION);
let cargada = false;

function cargar(): void {
  if (cargada || !consulta.matches) return;
  cargada = true;
  consulta.removeEventListener('change', cargar);
  // Es decoración: si la descarga falla, no pasa nada.
  import('./lienzo')
    .then(({ iniciarMalla }) => iniciarMalla(consulta))
    .catch(() => undefined);
}

if (document.querySelector('[data-malla]')) {
  cargar();
  if (!cargada) consulta.addEventListener('change', cargar);
}
