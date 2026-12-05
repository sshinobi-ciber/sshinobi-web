/**
 * Marcado mínimo para los textos de src/content/: **negrita** entre dobles asteriscos.
 * Se convierte en trozos que el componente pinta con <strong>, sin set:html ni innerHTML,
 * y el terminal los usa sin las marcas. Lógica pura, probada con `npm test`.
 */

export interface Trozo {
  readonly texto: string;
  readonly negrita: boolean;
}

const MARCA = '**';

/**
 * «Me gusta **trastear**.» → [{texto:'Me gusta ', negrita:false}, {texto:'trastear', negrita:true}, {texto:'.', negrita:false}].
 * Lanza un error si una negrita no se cierra o está vacía: así una errata en los textos hace fallar
 * los tests y el build en lugar de verse «**» en la web.
 */
export function trozos(texto: string): Trozo[] {
  const partes = texto.split(MARCA);
  if (partes.length % 2 === 0) throw new Error(`Negrita sin cerrar (falta un «**»): «${texto}»`);
  const resultado: Trozo[] = [];
  partes.forEach((parte, i) => {
    const negrita = i % 2 === 1;
    if (negrita && parte.trim() === '') throw new Error(`Negrita vacía: «${texto}»`);
    if (parte !== '') resultado.push({ texto: parte, negrita });
  });
  return resultado;
}

/** El mismo texto sin las marcas de negrita (para el modo terminal). */
export function sinMarcas(texto: string): string {
  return trozos(texto)
    .map((t) => t.texto)
    .join('');
}
