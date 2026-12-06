/**
 * Arranca el recuento de las cifras de /retos cuando entran en pantalla (ver Contador.astro).
 * Solo añade clases: no toca el texto ni el número que leen los lectores de pantalla.
 * Sin soporte de @property, sin IntersectionObserver o con movimiento reducido, no hace nada
 * y se ve el valor final.
 */
const contadores = document.querySelectorAll<HTMLElement>('.contador');
const movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const soportado = 'registerProperty' in CSS && 'IntersectionObserver' in window;

if (contadores.length > 0 && soportado && !movimientoReducido) {
  const observador = new IntersectionObserver(
    (entradas) => {
      for (const entrada of entradas) {
        if (!entrada.isIntersecting) continue;
        entrada.target.classList.add('contador--animado');
        observador.unobserve(entrada.target);
      }
    },
    { threshold: 0.5 },
  );

  for (const contador of contadores) {
    contador.classList.add('contador--listo');
    observador.observe(contador);
  }
}
