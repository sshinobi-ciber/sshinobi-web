/**
 * Datos REALES del modo terminal: une los textos de src/content y la configuración
 * con la lógica pura de src/lib/terminal. Se empaqueta en el build (sin fetch):
 * el «sistema de archivos» es una foto del contenido de la web en ese momento.
 */
import * as inicio from '../../content/inicio';
import * as sobreMi from '../../content/sobre-mi';
import * as contacto from '../../content/contacto';
import * as textosRetos from '../../content/retos';
import * as terminal from '../../content/terminal';
import frases from '../../content/frases.json';
import { site } from '../../config/site';
import { contacto as canal } from '../../config/contacto';
import { retos, totales, fechaLarga, numero } from '../../lib/retos';
import { navegacionVisible } from '../../lib/navegacion';
import { construirSistema, lineasCanal } from '../../lib/terminal/sistema-archivos';
import type { DatosInterprete } from '../../lib/terminal/interprete';
import { enlace, texto, vacia, type Linea } from '../../lib/terminal/salida';

/** «/» → «inicio»; «/sobre-mi» → «sobre-mi». Solo páginas del menú ya publicadas. */
const paginas = new Map(navegacionVisible.map((e) => [e.href === '/' ? 'inicio' : e.href.slice(1), e.href]));

const lineasContacto: Linea[] = [
  ...lineasCanal(canal, contacto.canal, terminal.canal),
  // Con el formulario, lineasCanal ya enlaza a /contacto.
  ...(canal.canal === 'formulario' ? [] : [vacia(), enlace(terminal.canal.irAContacto, '/contacto')]),
];

export function crearDatos(): DatosInterprete {
  return {
    raiz: construirSistema({
      inicio,
      sobreMi,
      perfiles: site.perfiles,
      contacto,
      canal,
      terminal,
      retos: retos.publicar
        ? { datos: retos, totales, textos: textosRetos, enlacePerfil: site.perfiles.hackTheBox, formato: { fecha: fechaLarga, numero } }
        : null,
    }),
    paginas,
    situaciones: inicio.situaciones.lista,
    frases,
    contacto: lineasContacto,
    quienSoy: [texto(`${terminal.quienSoy.yo} ${site.nombre} (${site.persona})`), texto(sobreMi.cabecera.entradilla), texto(sobreMi.formacion.destacado)],
    textos: terminal,
    ahora: () => new Date(),
  };
}
