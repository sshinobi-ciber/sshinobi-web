/**
 * Rotación determinista de la frase del día: la misma frase para todo el mundo
 * el mismo día (según la fecha local del visitante). Sin llamadas externas.
 */
export function indiceDelDia(fecha: Date, total: number): number {
  if (total <= 0) return 0;
  // Días desde 1970-01-01 usando la fecha local (no la hora UTC).
  const dias = Math.floor(Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()) / 86_400_000);
  return ((dias % total) + total) % total;
}
