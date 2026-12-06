/**
 * Animación de recuento de las cifras de /retos (componente Contador.astro).
 *
 * La cifra ya formateada («74.600») se parte en trozos: cada dígito sube de 0 a su valor con
 * CSS (@property con un entero y counter()) y los separadores se quedan fijos. Así el formato
 * español se mantiene durante toda la animación y el valor de cada dígito sale de una clase
 * (.digito--7), sin estilos en línea. El número real va aparte para los lectores de pantalla.
 */

export type Trozo = { tipo: 'digito'; valor: number } | { tipo: 'texto'; valor: string };

/** «74.600» → 7, 4, «.», 6, 0, 0. Junta los caracteres que no son dígitos seguidos. */
export function trozosCifra(cifra: string): Trozo[] {
  const trozos: Trozo[] = [];
  for (const caracter of cifra) {
    if (caracter >= '0' && caracter <= '9') {
      trozos.push({ tipo: 'digito', valor: Number(caracter) });
      continue;
    }
    const ultimo = trozos.at(-1);
    if (ultimo?.tipo === 'texto') ultimo.valor += caracter;
    else trozos.push({ tipo: 'texto', valor: caracter });
  }
  return trozos;
}
