/**
 * Textos de /retos. Las cifras NO van aquí: están en src/content/retos.json.
 * Reglas: solo cifras y nombres; nunca pasos, pistas ni soluciones de contenido activo.
 */

export const seo = {
  titulo: 'Retos',
  /** [PROVISIONAL] */
  descripcion:
    'Mis estadísticas de práctica en Hack The Box: máquinas, challenges, perfil de CTF y eventos. Solo cifras, sin soluciones.',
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
  titulo: 'Perfil de labs en Hack The Box',
  /** Pie del avatar: «<usuario> · Hack The Box». */
  plataforma: 'Hack The Box',
  /** Lo que sale en el círculo de Hack The Box si no hay imagen (src/assets/retos/hack-the-box.*). */
  plataformaIniciales: 'HTB',
  campos: {
    usuario: 'usuario',
    rango: 'rango',
    nivel: 'nivel',
    /** Solo si perfil.rangoClasico tiene valor en retos.json. */
    rangoClasico: 'Rango clásico',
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
};

/** Perfil de CTF de Hack The Box: es otro perfil, con sus propias resoluciones. */
export const perfilCtf = {
  etiqueta: '03 · perfil ctf',
  titulo: 'Perfil de CTF',
  /** [PROVISIONAL] */
  entradilla: 'Los CTF van en otro perfil de Hack The Box, con sus propias resoluciones: estas cifras no están en las de arriba.',
  totales: {
    pwns: 'Pwns totales',
    puntos: 'Puntos totales',
    ctfs: 'CTF jugados',
  },
  masResuelta: 'Categoría más resuelta',
  masJugadas: 'Categorías más jugadas',
  campos: {
    categoria: 'categoría',
    flags: 'flags',
    puntos: 'puntos',
  },
};

export const ctf = {
  etiqueta: '04 · eventos',
  titulo: 'Eventos CTF',
  columnas: {
    nombre: 'Evento',
    fecha: 'Fecha',
    puesto: 'Puesto',
  },
  /** Nombre de la caja desplazable de la tabla (lectores de pantalla). */
  tabla: 'Tabla de eventos CTF',
  vacio: 'Todavía no hay eventos apuntados.',
};
