/**
 * Textos del modo terminal (/terminal y el diálogo que abre la cabecera).
 *
 * Todo [PROVISIONAL]. El contenido de los «archivos» NO va aquí: se genera a partir
 * de los textos de cada página (inicio.ts, sobre-mi.ts, contacto.ts, retos.ts) y de las
 * entradas publicadas del blog (src/content/blog/).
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
  'echo',
  'whoami',
  'id',
  'hostname',
  'uname',
  'history',
  'clear',
  'date',
  'exit',
] as const;
export type Comando = (typeof COMANDOS)[number];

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
  entradilla: 'La misma web, en forma de consola: explórala con ls, cd y cat.',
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
  pista: 'escribe ls o help',
  atajos: 'Comandos rápidos',
  volver: 'Volver a la web',
  /** Usuario y máquina del prompt: invitado@sshinobi:~$ */
  usuario: 'invitado',
  maquina: 'sshinobi',
};

/** [PROVISIONAL] Mensaje al abrir. Líneas cortas: una larga se vuelve el LCP de /terminal en móvil. */
export const bienvenida = [
  'SSHinobi · modo terminal',
  'Esto es una simulación: aquí no se ejecuta nada de verdad.',
  'Todo está en archivos: ls los lista y cat los muestra.',
  'Con cd entras en una carpeta. Si te pierdes, help.',
];

/** Descripción de cada comando en `help`. [PROVISIONAL] */
export const ayuda: Record<Comando, { uso: string; texto: string }> = {
  help: { uso: 'help', texto: 'esta ayuda' },
  ls: { uso: 'ls [carpeta]', texto: 'lista lo que hay en una carpeta' },
  cd: { uso: 'cd [carpeta]', texto: 'entra en una carpeta (cd .. para subir)' },
  pwd: { uso: 'pwd', texto: 'dice en qué carpeta estás' },
  cat: { uso: 'cat <archivo>', texto: 'muestra un archivo' },
  open: { uso: 'open <página>', texto: 'abre la página de la web' },
  echo: { uso: 'echo <texto>', texto: 'repite lo que escribas' },
  whoami: { uso: 'whoami', texto: 'con qué usuario has entrado' },
  id: { uso: 'id', texto: 'tu usuario y tus grupos' },
  hostname: { uso: 'hostname', texto: 'el nombre de esta máquina' },
  uname: { uso: 'uname [-a]', texto: 'el sistema (ficticio) en el que estás' },
  history: { uso: 'history', texto: 'los comandos que has escrito' },
  clear: { uso: 'clear', texto: 'limpia la pantalla' },
  date: { uso: 'date', texto: 'fecha y hora de tu dispositivo' },
  exit: { uso: 'exit', texto: 'vuelve a la web (también con Esc)' },
};

export const ayudaPie = [
  'Para empezar: ls, cd <carpeta> y cat <archivo>. Las entradas de ls se pueden pulsar.',
  'Tab autocompleta y las flechas ↑ ↓ recorren el historial.',
];

/**
 * Botones táctiles: comandos completos que se ejecutan al pulsarlos. La primera
 * palabra debe estar en COMANDOS (los tests lo comprueban).
 */
export const atajos: readonly string[] = ['help', 'ls', 'cd ..', 'cd ~', 'exit'];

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
  historialVacio: 'Todavía no has escrito ningún comando.',
  demasiadoLargo: 'Ese comando es demasiado largo.',
  soloLectura: (comando: string) => `${comando}: no se puede escribir: este sistema es de solo lectura`,
  saliendo: 'Hasta pronto.',
};

/**
 * Datos FICTICIOS de la máquina para id, hostname y uname. No describen ningún
 * servidor real: todo corre en tu navegador. [PROVISIONAL]
 */
export const sistema = {
  uid: 1000,
  nucleo: 'SSHinobiOS',
  version: '1.0-simulado',
  arquitectura: 'navegador',
};

/** Canal de contacto (contacto/canal.txt). [PROVISIONAL] */
export const canal = {
  formulario: 'El formulario está en la página de contacto:',
  irAContacto: 'Abrir la página de contacto',
};

/** Enlaces dentro de los archivos. [PROVISIONAL] */
export const enlaces = {
  /** Debajo de cada situación de inicio/situaciones.txt. */
  situacion: 'Contarme esta situación',
};

/** Un huevo de pascua: un patrón de comando y lo que responde. */
export interface Huevo {
  /** Primeras palabras de la entrada, en minúsculas y separadas por un espacio. */
  readonly patron: string;
  readonly respuesta: readonly string[];
}

/**
 * Huevos de pascua. Añadir uno es añadir una línea.
 * - Encaja si la entrada empieza por las palabras del patrón (sin distinguir mayúsculas).
 *   Si encajan varios, gana el más largo («sudo su» antes que «sudo»).
 * - Tienen prioridad sobre los comandos, así que un patrón nunca debe ser un comando
 *   suelto (los tests lo comprueban). No salen en help ni en el autocompletado.
 * - Son solo mensajes: no ejecutan nada ni explican ataques reales.
 * Originales y sin contenido de terceros. [PROVISIONAL]
 */
export const huevos: readonly Huevo[] = [
  { patron: 'sudo', respuesta: ['Muy bien intentado, pero no es el caso: aquí nadie es root.', 'Este sistema es de solo lectura, también para mí.'] },
  { patron: 'sudo su', respuesta: ['Pedir permiso para pedir permiso. Muy bien intentado, pero no es el caso.', 'Sigues siendo invitado, y se está muy bien.'] },
  { patron: 'sudo -i', respuesta: ['Muy bien intentado, pero no es el caso: no hay ninguna sesión de root que abrir.'] },
  { patron: 'su', respuesta: ['¿Cambiar de usuario? Muy bien intentado, pero no es el caso.', 'Aquí solo existe invitado.'] },
  { patron: 'chmod +s', respuesta: ['Muy bien intentado, pero no es el caso: aquí no se cambian permisos.', 'Todo es de solo lectura, archivo por archivo.'] },
  { patron: 'chmod u+s', respuesta: ['Muy bien intentado, pero no es el caso: aquí no se cambian permisos.', 'Todo es de solo lectura, archivo por archivo.'] },
  { patron: 'rm', respuesta: ['Nada que borrar: este sistema es de solo lectura.', 'Y en el de verdad, mejor con una copia de seguridad antes.'] },
];

/** Nombres de los «archivos» del sistema ficticio. */
export const archivos = {
  inicio: {
    fraseDelDia: 'frase-del-dia.txt',
    situaciones: 'situaciones.txt',
    comoTrabajo: 'como-trabajo.txt',
    hablemos: 'hablemos.txt',
  },
  sobreMi: {
    recorrido: 'recorrido.txt',
    loQueSeHacer: 'lo-que-se-hacer.txt',
    inspiraciones: 'inspiraciones.txt',
    fueraDelTeclado: 'fuera-del-teclado.txt',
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
    perfilCtf: 'perfil-ctf.txt',
    ctf: 'ctf.txt',
  },
};
