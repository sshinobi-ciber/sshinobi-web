/** Texto con el que se marcan los datos que faltan. */
export const PENDIENTE = '[PENDIENTE]';

/** Devuelve el valor si existe; si no, null (el componente pinta la marca [PENDIENTE]). */
export function tieneValor(valor: string | null | undefined): valor is string {
  return typeof valor === 'string' && valor.trim().length > 0;
}
