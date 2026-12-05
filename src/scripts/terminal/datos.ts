/**
 * Datos REALES del modo terminal: une los textos de src/content y la configuración
 * con la lógica pura de src/lib/terminal. Se empaqueta en el build (sin fetch):
 * el «sistema de archivos» es una foto del contenido de la web en ese momento.
 * Las entradas del blog no se pueden empaquetar (astro:content solo existe en el build):
 * se leen del bloque JSON que deja la cabecera y se validan (ver DECISIONES.md).
 */
import * as inicio from '../../content/inicio';
import * as sobreMi from '../../content/sobre-mi';
import * as contacto from '../../content/contacto';
import * as textosRetos from '../../content/retos';
import * as terminal from '../../content/terminal';
import * as textosBlog from '../../content/blog';
import frases from '../../content/frases.json';
import { site } from '../../config/site';
import { contacto as canal } from '../../config/contacto';
import { retos, totales, fechaLarga, numero } from '../../lib/retos';
import { filtrarNavegacion } from '../../lib/navegacion';
import { leerEntradasTerminal } from '../../lib/blog';
import { indiceDelDia } from '../../lib/frase';
import { construirSistema } from '../../lib/terminal/sistema-archivos';
import type { DatosInterprete } from '../../lib/terminal/interprete';

export function crearDatos(): DatosInterprete {
  const ahora = () => new Date();
  const entradasBlog = leerEntradasTerminal(document.querySelector('[data-blog-terminal]')?.textContent);
  const navegacion = filtrarNavegacion(site.navegacion, { retos: retos.publicar, blog: entradasBlog.length > 0 });
  /** «/» → «inicio»; «/sobre-mi» → «sobre-mi». Solo páginas del menú ya publicadas. */
  const paginas = new Map(navegacion.map((e) => [e.href === '/' ? 'inicio' : e.href.slice(1), e.href]));
  return {
    raiz: construirSistema({
      inicio,
      // La misma frase que la portada: la del día según la fecha del dispositivo.
      frase: frases[indiceDelDia(ahora(), frases.length)] ?? '',
      sobreMi,
      perfiles: site.perfiles,
      contacto,
      canal,
      terminal,
      retos: retos.publicar
        ? { datos: retos, totales, textos: textosRetos, enlacePerfil: site.perfiles.hackTheBox, formato: { fecha: fechaLarga, numero } }
        : null,
      blog: entradasBlog.length > 0 ? { entradas: entradasBlog, textos: textosBlog } : null,
    }),
    paginas,
    textos: terminal,
    ahora,
  };
}
