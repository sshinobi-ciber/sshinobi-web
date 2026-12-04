/**
 * Textos del modo terminal (/terminal y el diálogo que abre la cabecera).
 *
 * Todo [PROVISIONAL]. El contenido de los «archivos» NO va aquí: se genera a partir
 * de los textos de cada página (inicio.ts, sobre-mi.ts, contacto.ts, retos.ts).
 * Es una simulación: no ejecuta nada, no hace peticiones de red y no guarda datos.
 * Mismas reglas de tono que el resto de la web (ver CLAUDE.md).
 */

/** Comandos disponibles (lista cerrada). El orden es el de `help`. */
export const COMANDOS = [
  'help',
  'ls',
  'cd',
  'pwd',
  'cat',
  'open',
  'whoami',
  'contacto',
  'situaciones',
  'frase',
  'history',
  'clear',
  'date',
  'exit',
] as const;
export type Comando = (typeof COMANDOS)[number];

/** Huevos de pascua: responden, pero no salen en `help` ni en el autocompletado. */
export const HUEVOS = ['sudo', 'rm'] as const;
export type Huevo = (typeof HUEVOS)[number];

export const seo = {
  titulo: 'Modo terminal',
  /** [PROVISIONAL] */
  descripcion:
    'Recorre la web de SSHinobi como si fuera una consola de Linux: escribe help y navega con ls, cd y cat. Es una simulación, no ejecuta nada.',
};

export const pagina = {
  etiqueta: 'terminal',
  titulo: 'Modo terminal',
  /** [PROVISIONAL] */
  entradilla: 'La misma web, en forma de consola. Escribe help para empezar.',
  /** Aviso que se ve sin JavaScript. */
  sinJs: 'El modo terminal necesita JavaScript. Toda la web funciona igual sin él.',
  sinJsEnlace: 'Ir a la web normal',
};

export const interfaz = {
  /** Interruptor de la cabecera. */
  interruptor: 'Modo terminal',
  /** Nombre accesible del diálogo y de la consola. */
  nombre: 'Modo terminal',
  salida: 'Salida del terminal',
  entrada: 'Comando',
  /** Pista visible dentro del campo vacío. */
  pista: 'escribe help',
  atajos: 'Comandos rápidos',
  volver: 'Volver a la web',
  /** Usuario y máquina del prompt: invitado@sshinobi:~$ */
  usuario: 'invitado',
  maquina: 'sshinobi',
};

/** [PROVISIONAL] Mensaje al abrir. */
export const bienvenida = [
  'SSHinobi · modo terminal',
  'Esto es una simulación: aquí no se ejecuta nada de verdad.',
  'Escribe help para ver lo que puedes hacer.',
];

/** Descripción de cada comando en `help`. [PROVISIONAL] */
export const ayuda: Record<Comando, { uso: string; texto: string }> = {
  help: { uso: 'help', texto: 'esta ayuda' },
  ls: { uso: 'ls [carpeta]', texto: 'lista lo que hay en una carpeta' },
  cd: { uso: 'cd [carpeta]', texto: 'entra en una carpeta (cd .. para subir)' },
  pwd: { uso: 'pwd', texto: 'dice en qué carpeta estás' },
  cat: { uso: 'cat <archivo>', texto: 'muestra un archivo' },
  open: { uso: 'open <página>', texto: 'abre la página de la web' },
  whoami: { uso: 'whoami', texto: 'quién eres tú y quién soy yo' },
  contacto: { uso: 'contacto', texto: 'cómo hablar conmigo' },
  situaciones: { uso: 'situaciones [id]', texto: 'las situaciones con las que te ayudo' },
  frase: { uso: 'frase', texto: 'la frase del día' },
  history: { uso: 'history', texto: 'los comandos que has escrito' },
  clear: { uso: 'clear', texto: 'limpia la pantalla' },
  date: { uso: 'date', texto: 'fecha y hora de tu dispositivo' },
  exit: { uso: 'exit', texto: 'vuelve a la web (también con Esc)' },
};

export const ayudaPie = 'Tab autocompleta y las flechas ↑ ↓ recorren el historial.';

/** Comandos de los botones táctiles (deben estar en COMANDOS). */
export const atajos: readonly Comando[] = ['help', 'ls', 'whoami', 'situaciones', 'contacto', 'frase', 'exit'];

/** Mensajes del intérprete. [PROVISIONAL] */
export const mensajes = {
  desconocido: (comando: string) => `No conozco «${comando}». Escribe help para ver lo que puedo hacer.`,
  noExiste: (comando: string, ruta: string) => `${comando}: ${ruta}: no existe`,
  noEsCarpeta: (comando: string, ruta: string) => `${comando}: ${ruta}: no es una carpeta`,
  esCarpeta: (comando: string, ruta: string) => `${comando}: ${ruta}: es una carpeta (prueba con ls)`,
  faltaArgumento: (uso: string) => `Uso: ${uso}`,
  demasiadosArgumentos: (comando: string) => `${comando}: sobran argumentos`,
  opcionNoAdmitida: (comando: string, opcion: string) => `${comando}: la opción ${opcion} no está disponible`,
  paginaDesconocida: (pagina: string) => `open: no hay ninguna página «${pagina}»`,
  paginasDisponibles: 'Páginas:',
  abriendo: (ruta: string) => `Abriendo ${ruta}…`,
  situacionDesconocida: (id: string) => `situaciones: no hay ninguna situación «${id}»`,
  situacionesPie: 'Escribe situaciones <id> para ver una o abre la tuya:',
  situacionEnlace: 'Contarme esta situación',
  historialVacio: 'Todavía no has escrito ningún comando.',
  demasiadoLargo: 'Ese comando es demasiado largo.',
  saliendo: 'Hasta pronto.',
};

/** Canal de contacto (`contacto` y contacto/canal.txt). [PROVISIONAL] */
export const canal = {
  formulario: 'El formulario está en la página de contacto:',
  irAContacto: 'Abrir la página de contacto',
};

/** whoami. [PROVISIONAL] */
export const quienSoy = {
  tu: 'invitado',
  yo: 'Al otro lado:',
};

/** Huevos de pascua. Originales y sin contenido de terceros. [PROVISIONAL] */
export const huevos: Record<Huevo, string[]> = {
  sudo: ['Buen intento. Aquí nadie es root: todo es de solo lectura.'],
  rm: ['Nada que borrar: este sistema es de solo lectura.', 'Y en el de verdad, mejor con una copia de seguridad antes.'],
};

/** Nombres de los «archivos» del sistema ficticio. */
export const archivos = {
  inicio: {
    situaciones: 'situaciones.txt',
    comoTrabajo: 'como-trabajo.txt',
    hablemos: 'hablemos.txt',
  },
  sobreMi: {
    historia: 'historia.txt',
    formacion: 'formacion.txt',
    codigoHonor: 'codigo-de-honor.txt',
    perfiles: 'perfiles.txt',
  },
  contacto: {
    canal: 'canal.txt',
    queContarme: 'que-contarme.txt',
    despues: 'despues.txt',
    zona: 'zona.txt',
  },
  retos: {
    perfil: 'perfil.txt',
    cifras: 'cifras.txt',
    ctf: 'ctf.txt',
  },
};
