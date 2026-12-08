/**
 * Medición propia de visitas (decidida, todavía sin implementar).
 *
 * Reglas (ver CLAUDE.md y SEGURIDAD.md): solo de primera parte, en el propio dominio;
 * sin cookies ni almacenamiento en el navegador; sin terceros; sin guardar la IP ni
 * ningún identificador; solo datos agregados (página, procedencia, país, tipo de
 * dispositivo y navegador, y eventos de una lista cerrada).
 *
 * Mientras `activa` sea false, la web no mide nada y la política de privacidad dice
 * que no hay analítica. Al activarla, la política muestra el apartado de medición.
 */
export interface DatosMedicion {
  /** true solo cuando la medición esté implementada y publicada. */
  activa: boolean;
}

export const medicion: DatosMedicion = {
  activa: false,
};
