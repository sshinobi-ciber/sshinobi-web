/**
 * Normaliza una ruta del build a su URL limpia:
 * /index.html → /, /contacto.html → /contacto, /sobre-mi/ → /sobre-mi
 */
export function rutaLimpia(pathname: string): string {
  return pathname.replace(/(index)?\.html$/, '').replace(/(.)\/$/, '$1') || '/';
}
