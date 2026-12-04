/**
 * Textos de /retos. Las cifras NO van aquí: están en src/content/retos.json.
 * Reglas: solo cifras y nombres; nunca pasos, pistas ni soluciones de contenido activo.
 */

export const seo = {
  titulo: 'Retos',
  /** [PROVISIONAL] */
  descripcion:
    'Mis estadísticas de práctica en Hack The Box: máquinas, challenges y eventos CTF. Solo cifras, sin soluciones.',
};

export const cabecera = {
  etiqueta: 'retos',
  titulo: 'Retos',
  /** [PROVISIONAL] */
  entradilla: 'Practico en Hack The Box para no perder la mano con la parte técnica. Aquí tienes las cifras, tal cual.',
  /** Aviso visible: qué se publica y qué no. */
  nota: 'Solo publico cifras y nombres: nada de pasos, pistas ni soluciones.',
};

export const perfil = {
  etiqueta: '01 · perfil',
  titulo: 'Perfil en Hack The Box',
  campos: {
    usuario: 'usuario',
    rango: 'rango',
    nivel: 'nivel',
    actualizado: 'actualizado',
  },
  enlace: 'Ver mi perfil oficial',
  /** Si no hay URL en src/config/site.ts (perfiles.hackTheBox). */
  enlacePendiente: 'perfil oficial',
};

export const cifras = {
  etiqueta: '02 · cifras',
  titulo: 'En números',
  maquinas: {
    titulo: 'Máquinas',
    desglose: 'Por dificultad',
  },
  challenges: {
    titulo: 'Challenges',
    desglose: 'Por categoría',
  },
  ctf: {
    titulo: 'Puntos en CTF',
    enlace: 'Ver eventos',
  },
};

export const ctf = {
  etiqueta: '03 · ctf',
  titulo: 'Eventos CTF',
  columnas: {
    nombre: 'Evento',
    fecha: 'Fecha',
    puesto: 'Puesto',
    puntos: 'Puntos',
  },
  /** Nombre de la caja desplazable de la tabla (lectores de pantalla). */
  tabla: 'Tabla de eventos CTF',
  total: 'Puntuación total',
  vacio: 'Todavía no hay eventos apuntados.',
};
