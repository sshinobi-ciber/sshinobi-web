# sshinobi-web

Portal de marca de **SSHinobi**: ciberseguridad cercana para autónomos y pymes de Pamplona y Navarra.

Es un sitio **100 % estático** hecho con [Astro](https://astro.build) y TypeScript. No tiene trackers, cookies, scripts de terceros ni fuentes externas.

> Las reglas del proyecto (tono, paleta, honestidad, restricciones técnicas) están en [`CLAUDE.md`](CLAUDE.md). Las decisiones tomadas y sus motivos, en [`DECISIONES.md`](DECISIONES.md). La auditoría de seguridad, en [`SEGURIDAD.md`](SEGURIDAD.md).

---

## Puesta en marcha

Requisitos: Node.js 22.23 o superior (probado con Node 24).

```bash
npm install        # instala dependencias
npm run dev        # servidor de desarrollo en http://localhost:4321
npm run build      # comprueba tipos y genera la web en dist/
npm test           # tests de la lógica pura (node --test, sin dependencias; ver «Tests»)
npm run preview    # sirve dist/ para revisarla
npm run og         # regenera public/og-image.png (si cambias el título del hero, la zona o el logo)
npm run iconos     # regenera favicon.ico y apple-touch-icon.png desde public/favicon.svg
```

**Qué es el *build*:** Astro convierte los componentes `.astro` en archivos HTML, CSS y JS normales dentro de `dist/`. Esa carpeta es la web entera y es lo único que se sube al servidor.

### Tests

`npm test` ejecuta con `node --test` (sin dependencias) los tests de la lógica pura, en `tests/`:

| Archivo | Qué comprueba |
| --- | --- |
| `tests/terminal/` | Intérprete, rutas del sistema de archivos ficticio, validaciones y carpetas que aparecen o no (`retos/`, `blog/`, `perfiles.txt`) |
| `tests/blog/` | Borradores, orden, tiempo de lectura, fechas, RSS (y su escapado) y las fichas que recibe el terminal |
| `tests/navegacion.test.ts` | Qué páginas salen en el menú según estén publicados `/retos` y el blog |
| `tests/sitemap.test.ts` | Qué rutas quedan fuera del sitemap |
| `tests/retos.test.ts` | Validación de `retos.json` (también el real, con el perfil de CTF y el rango clásico opcional), totales sin inventar, formatos, reparto del mural de cajas (de 1 a 8) y dígitos del recuento animado |
| `tests/comprobar-marcas.test.ts` | La comprobación de marcas del build: `[PENDIENTE]` avisa y `[REVISAR]`, `[PROVISIONAL]`, `[AÑOS]` y `[DECIDIR]` hacen fallar (también con los corchetes escapados) |
| `tests/comprobar-csp.test.ts` | La comprobación de la CSP del build: qué cuenta como `<style>`, `style=""`, `on*=""` o `<script>` en línea y qué no (texto escapado, comentarios, scripts de datos) |
| `tests/sobre-mi.test.ts` | `/sobre-mi`: perfiles visibles, tarjeta de retos solo con `publicar: true`, numeración de etapas, erratas en las etapas y en las inspiraciones y términos prohibidos |
| `tests/negritas.test.ts` | El marcado `**negrita**` de los textos (y que falle si no se cierra) |
| `tests/utilidades.test.ts` | URLs limpias, frase del día, `[PENDIENTE]` e ids de situación |
| `tests/malla.test.ts` | Malla de los laterales: baldosa igual con la misma semilla, nodos según la densidad, aristas periódicas (iguales que con la red repetida y sin cortes en ninguna altura, también en el empalme), paralaje con módulo sin saltos visibles, amortiguación de la inercia (converge, no se pasa y no depende del paso de tiempo), nodo más cercano con la baldosa desplazada, colina del cursor, muelle, tamaño interno del lienzo con y sin `devicePixelContentBoxSize` y la lista de herramientas |

Para que `node` pueda cargarlos sin compilar, los módulos probados importan con extensión `.ts` (y los JSON con `with { type: 'json' }`).

---

## Dónde se cambia cada cosa

| Quiero cambiar…                         | Archivo                                    |
| --------------------------------------- | ------------------------------------------ |
| Nombre, titular, descripción, zona      | `src/config/site.ts`                       |
| Enlaces a GitHub / Hack The Box         | `src/config/site.ts` → `perfiles`          |
| Canal de contacto (correo, formulario…) | `src/config/contacto.ts`                   |
| Datos para las páginas legales          | `src/config/legal.ts`                      |
| Contacto de security.txt                | `src/config/seguridad.ts`                  |
| Textos de la portada (/)                | `src/content/inicio.ts`                    |
| Textos de /sobre-mi                     | `src/content/sobre-mi.ts`                  |
| Textos de /contacto                     | `src/content/contacto.ts`                  |
| Cifras de Hack The Box (/retos)         | `src/content/retos.json`                   |
| Textos de /retos                        | `src/content/retos.ts`                     |
| Menú de navegación                      | `src/config/site.ts` → `navegacion`        |
| Frases del día                          | `src/content/frases.json`                  |
| Textos y comandos del modo terminal     | `src/content/terminal.ts`                  |
| Entradas del blog                       | `src/content/blog/*.md` (ver «Blog»)       |
| Textos de /blog y del feed RSS          | `src/content/blog.ts`                      |
| Colores, tipografías, espaciados        | `src/styles/tokens.css`                    |
| Separación entre bloques (todas las páginas) | `src/styles/tokens.css` → `--e-seccion` |
| Fondo de pantallas anchas (≥1440 px)    | `src/styles/global.css` (al final)         |
| Logo                                    | `src/assets/logo.svg` + `public/favicon.svg` (y `npm run iconos`) |
| Foto de /sobre-mi (cabecera)            | coloca `src/assets/foto.jpg` (o `.png`/`.webp`) |
| Avatares de «Inspiraciones»             | coloca `src/assets/inspiraciones/<id>.jpg` (o `.png`/`.webp`) |
| Avatares del perfil de labs (/retos)    | coloca `src/assets/retos/avatar.jpg` y `src/assets/retos/hack-the-box.jpg` (o `.png`/`.webp`) |
| Imagen al compartir en redes            | `npm run og` → `public/og-image.png`       |

### Activar un canal de contacto

En `src/config/contacto.ts` cambia el objeto `contacto`. Los ejemplos están comentados en el propio archivo:

- `placeholder`: muestra «Muy pronto, formas de contacto». Es el canal actual.
- `email`: muestra un botón que abre el correo, con la situación elegida añadida al asunto.
- `formulario`: un formulario que se envía por POST a la URL indicada. Si esa URL es de otro dominio, añádela a `form-action` en `public/_headers`.
- `enlace`: un botón hacia un servicio externo, como una agenda.

No hay que tocar ningún componente: TypeScript avisa si falta algún dato.

### /sobre-mi (etapas)

Todos los textos están en [`src/content/sobre-mi.ts`](src/content/sobre-mi.ts). Los componentes no tienen texto propio.

- **Etapas** (`recorrido.etapas`): cada una tiene `id` (minúsculas y guiones), `anios` (tal como se muestra: `'2020 – 2023'`), `titulo` y `parrafos`. Opcionalmente lleva también:
  - `enlace` (siempre `https://`);
  - `tarjetas` (como en «Hoy»);
  - `cierre`;
  - `solapaConAnterior: true`, cuando empieza antes de que termine la anterior. Bajo los años aparece la etiqueta «// en paralelo con la etapa N»; el texto está en `recorrido.etiquetaSolape` y el número se calcula solo.
- La etiqueta `// 0N · etapa` se numera sola según el orden.
- **Negritas:** `**así**`, solo en lo clave. Se pintan con `<strong>`, sin HTML en los textos. Si una negrita queda sin cerrar, o si un id está repetido, fallan `npm test` y el build, que indican qué etapa revisar.
- **Efecto de scroll:** solo con CSS (`animation-timeline`), sin JavaScript y sin tocar el scroll:
  - años, título y la etiqueta del solape entran deslizándose y se desvanecen al salir por arriba;
  - la línea vertical se rellena en cian hasta el centro de la pantalla a medida que bajas, y se vacía al subir. Lo que falta por recorrer queda en gris;
  - la línea y los nodos tienen el mismo color (`--c-linea`, cian al 80 % ya mezclado con el fondo), así que no cambia de tono en ningún punto. La línea va en su propia capa (`will-change: transform`) para que se vea igual de brillante antes y después del primer scroll con el escalado de pantalla de Windows;
  - cada nodo se enciende cuando llega al centro de la pantalla y se queda encendido. El de la etapa actual lleva además un halo suave, que se apaga justo cuando el nodo siguiente llega al centro o, en una etapa larga, cuando su nodo sube hacia el borde de arriba (así se ve apagarse). Nunca brillan dos a la vez, ni bajando ni subiendo;
  - en navegadores sin soporte o con «reducir movimiento» activado, todo se ve quieto y completo: línea entera en cian y todos los nodos encendidos.
- **Separadores:** una raya corta y tenue entre etapa y etapa, que empieza donde empieza el texto, lejos de la línea.
- Si tocas la animación, compruébala con el build (`npm run build` y `npm run preview`), no solo con `npm run dev`. El minificador de CSS ya rompió una vez el atajo `animation`; por eso se usan propiedades sueltas.
- **«Inspiraciones»** (`inspiraciones.personas`, hueco para 4): avatar redondo, nombre y una frase.
  - Cada persona tiene `id` (minúsculas y guiones), `nombre` y `frase`. Lo que esté a `null` sale como `[PENDIENTE]`.
  - La frase va literal y sin comillas: las comillas «» las pone la web. Solo frases que hayan dicho de verdad.
  - Avatar: `src/assets/inspiraciones/<id>.jpg` (o `.jpeg`/`.png`/`.webp`), cuadrado y de al menos 128 px; Astro lo recorta y optimiza. Si no hay foto, salen las iniciales. Ojo con los derechos de la foto: mejor una con licencia libre o propia.
  - En el terminal, `inspiraciones.txt` solo aparece cuando alguna tiene nombre y frase, y solo con esas.
- **«Dónde practico»** junta la tarjeta de `/retos` y los perfiles. La tarjeta solo aparece con `publicar: true`, y cada perfil solo si tiene URL en `site.ts`. Si no hay ninguna de las dos cosas, la sección no aparece.
- Lo marcado `[REVISAR]` en los comentarios está pendiente de revisión.
- El modo terminal usa los mismos textos (`cat ~/sobre-mi/recorrido.txt`).

### Situaciones

Cada tarjeta de «¿Cuál es tu situación?» lleva a `/contacto?situacion=<id>`. Los identificadores son `sin-web`, `web-heredada`, `plan` e `incidente` (definidos en `src/content/inicio.ts`).

La página de contacto **valida** el valor contra esa lista cerrada: cualquier otro valor se ignora y nunca se copia texto de la URL a la página. Si es válido, muestra la situación elegida y la pasa al canal activo (asunto del correo o desplegable del formulario).

### /retos (estadísticas de Hack The Box)

Las cifras están en [`src/content/retos.json`](src/content/retos.json) y se editan a mano. **Solo cifras y nombres**: nunca pasos, pistas ni soluciones.

- **`null` = dato pendiente**: se muestra `[PENDIENTE]`. Los totales de máquinas y de challenges se calculan solos, y solo si todos sus datos están rellenos. Si falta uno, el total sale como `[PENDIENTE]`; nunca se inventa una cifra.
- **`publicar`**: mientras sea `false`, `/retos` lleva `noindex` y no aparece en el menú, en el sitemap ni en `/sobre-mi` (tarjeta resumen y botón). Al poner `true`, aparece en los cuatro sitios sin tocar nada más.
- **`perfil`**: el perfil de labs. `rango` y `nivel` son los del sistema de XP, que es el principal (por ejemplo, `"Apprentice"` y `"21"`). `rangoClasico` es **opcional**: el rango del sistema clásico (por ejemplo, `"Script Kiddie"`). Si tiene valor, sale en pequeño con la etiqueta «Rango clásico»; si es `null` o no está, no se muestra.
  - La tarjeta muestra «SSHinobi · Hack The Box», los dos nombres en la misma letra y en negrita, entre dos avatares redondos: `src/assets/retos/avatar.jpg` (el tuyo) a la izquierda y `src/assets/retos/hack-the-box.jpg` a la derecha (también valen `.jpeg`/`.png`/`.webp`; cuadradas y de al menos 192 px). Si no hay foto, salen tus iniciales y «HTB». Pon solo imágenes que puedas usar.
- **`actualizado`**: fecha de la última actualización, en formato `AAAA-MM-DD`.
- **Números sin comillas** (`6`, no `"6"`) y **fechas como `AAAA-MM-DD`** (`2024-10-21`, no `21/10/2024`). Si no, el build falla.
- Puedes añadir o quitar dificultades, categorías de challenges y eventos CTF. Cada evento lleva `nombre`, `fecha` y `puesto` (sin puntos: Hack The Box no los da por evento).
- **`perfilCtf`**: el perfil de CTF de Hack The Box, que es otro perfil distinto del de labs y tiene sus propias resoluciones. Se copia tal cual de la web de HTB, no se calcula:
  - `pwns` (Total Pwns), `puntos` (Total Points) y `ctfs` (Total CTFs);
  - `categoriaMasResuelta` (Most Solved Category): `nombre`, `flags` y `puntos`;
  - `categoriasMasJugadas` (Most Played Categories): hasta 3, con `nombre` y `flags`.
  - `perfilCtf.puntos` sale en el perfil de CTF, en el resumen de `/sobre-mi` y en `retos/perfil-ctf.txt` del terminal. Ya no está en «En números», que solo lleva máquinas y challenges.
- El enlace al perfil oficial es `perfiles.hackTheBox` en `src/config/site.ts` (el mismo que usa `/sobre-mi`).
- Si algo está mal escrito (un número negativo, una fecha con otro formato…), el build falla y dice qué campo es. VS Code también avisa mientras editas, gracias a [`retos.schema.json`](src/content/retos.schema.json).
- Los desplegables son `<details>`, un elemento nativo de HTML: funcionan con teclado y sin JavaScript. Cada caja crece sola al abrirse (la de al lado no cambia) y se despliega con suavidad solo con CSS (`interpolate-size` y `::details-content`). En navegadores sin soporte o con «reducir movimiento», se abre al momento.
- **Cajas de cifras:** todas las de un mural miden lo mismo y llevan el contenido centrado. De 1 a 8 cajas se reparten solas (`columnasMural` en `src/lib/retos.ts`): hasta 4 en una fila y, con más, en dos filas parejas, con la incompleta centrada.
- **Recuento animado** ([`Contador.astro`](src/components/Contador.astro)): los totales suben desde 0 al entrar en pantalla. Cada dígito sube con CSS (`@property` con un entero y `counter()`), así que el separador de miles se mantiene. Un script mínimo propio (`src/scripts/contador.ts`, sin código en línea) solo pone las clases que lo arrancan. El número real está siempre en el HTML y es lo único que leen los lectores de pantalla. Sin JavaScript, sin soporte, al imprimir o con «reducir movimiento» se ve el valor final.

**Sincronización automática (preparada, no implementada).** La web solo lee `retos.json` a través de [`src/lib/retos.ts`](src/lib/retos.ts), que lo valida. Un futuro script solo tendría que escribir ese mismo archivo, con `"fuente": "sincronizacion"`, y no habría que tocar ningún componente. Ideas para cuando se haga:

- Un script en `scripts/` que pida los datos a Hack The Box y escriba el JSON validándolo con el mismo esquema.
- Ejecutarlo con GitHub Actions de forma programada y que abra un *pull request* con los cambios, para revisarlos antes de publicar.
- El token de Hack The Box iría como **secreto de GitHub Actions**, nunca en el repositorio ni en la web. La web seguiría siendo estática: el navegador no llama a ninguna API, así que la CSP no cambia.

### Blog (/blog)

Cada entrada es un archivo Markdown en [`src/content/blog/`](src/content/blog/). El nombre del archivo es la URL: `copias-de-seguridad-3-2-1.md` → `/blog/copias-de-seguridad-3-2-1`.

**Escribir una entrada**

1. Crea `src/content/blog/<slug>.md`. El slug solo admite minúsculas, números y guiones (sin tildes ni ñ).
2. Empieza con este frontmatter:

   ```markdown
   ---
   title: 'Título de la entrada'
   description: 'Resumen de una o dos frases (buscadores, listado y RSS).'
   date: 2026-12-05
   tags: ['rgpd', 'pymes']
   draft: true
   ---
   ```

   | Campo | Obligatorio | Qué es |
   | --- | --- | --- |
   | `title` | sí | Título (el `<h1>` y el `<title>`). Hasta 90 caracteres; mejor unos 55, porque Google corta los títulos largos y se añade « · SSHinobi». |
   | `description` | sí | Resumen. Hasta 160 caracteres. |
   | `date` | sí | Fecha de publicación, `AAAA-MM-DD`. Ordena el listado y el RSS. |
   | `tags` | no | Etiquetas en minúsculas y con guiones. Hasta 8. |
   | `draft` | no | `true` = borrador. Si no se pone, la entrada **se publica**. |

3. Escribe debajo en Markdown. Usa `##` y `###` para los apartados: el `#` ya es el título.
4. Para el código, usa bloques con el lenguaje (```` ```bash ````, ```` ```js ````…): se resalta en el build, sin JavaScript en la página.
5. Revisa con `npm run dev` en `http://localhost:4321/blog`. Los borradores se ven ahí, con la marca «borrador» y `noindex`.
6. Para publicar, cambia `draft` a `false` (o bórralo) y haz el build.

Si algo del frontmatter está mal (falta un campo, sobra uno, una fecha mal escrita, una etiqueta con mayúsculas…), el build falla y dice qué entrada y qué campo es.

**Qué se publica y dónde.**

- En producción, los borradores no generan página ni aparecen en ningún sitio.
- Con al menos una entrada publicada aparecen solos:
  - «Blog» en el menú y en el pie (con el enlace al RSS);
  - `/blog`, `/blog/<slug>` y `/blog/rss.xml` en el sitemap y en el feed;
  - la carpeta `blog/` del modo terminal, con una ficha por entrada.
- Sin entradas publicadas, ninguna de esas rutas existe.
- Cada entrada lleva su `title`, `description`, `canonical`, Open Graph de tipo `article` y datos estructurados `BlogPosting`.
- El tiempo de lectura se calcula solo, a 200 palabras por minuto.

**Reglas de contenido.** Las mismas que el resto de la web (CLAUDE.md): primera persona, sin vender miedo, sin cifras ni casos inventados y sin términos como «experto» o «certificado».

> **Hack The Box: nunca publiques soluciones, pasos, pistas ni *writeups* de máquinas, challenges o eventos que sigan activos.** Va contra sus normas y contra el código de honor de la web. Si escribes sobre algo retirado, comprueba antes que de verdad lo está.

**Cómo está hecho** (por si hay que tocarlo):

| Archivo | Qué hace |
| --- | --- |
| `src/content.config.ts` | La colección y su esquema |
| `src/lib/blog.ts` | Lógica pura: borradores, orden, lectura, fechas, RSS y fichas del terminal (con tests) |
| `src/lib/blog-coleccion.ts` | Lee la colección (solo en el build) |
| `src/pages/blog/` | Listado, entrada y feed |
| `src/components/blog/` | Fecha y etiquetas, y los datos estructurados |
| `src/styles/blog.css` | Estilos del artículo y colores del código |

- El código se resalta con Prism, que usa clases. Shiki, el que trae Astro por defecto, usa `style=""` y la CSP lo bloquearía.
- El RSS se genera sin dependencias.
- El terminal recibe las fichas de las entradas publicadas en un bloque JSON que no se ejecuta.
- Los motivos de cada decisión están en [`DECISIONES.md`](DECISIONES.md).

### Modo terminal (/terminal)

Una forma opcional de recorrer la web como si fuera una consola de Linux. La web normal sigue siendo la experiencia por defecto.

- **Entradas:**
  - el interruptor «Modo terminal» de la cabecera, que abre el terminal en un diálogo sobre la página actual;
  - la ruta `/terminal`, que lo muestra como página.
- **Salidas:** `exit`, la tecla Esc o el botón «Volver a la web». En `/terminal` llevan a `/`.
- **Sin JavaScript:**
  - el interruptor es un enlace normal a `/terminal`;
  - `/terminal` muestra un aviso y un enlace a la web normal.

Es una terminal «de verdad»: la información no sale de comandos informativos, se descubre recorriendo archivos con `ls`, `cd` y `cat`.

**Comandos** (lista cerrada en `src/content/terminal.ts`): `help`, `ls`, `cd`, `pwd`, `cat`, `open`, `echo`, `whoami`, `id`, `hostname`, `uname`, `history`, `clear`, `date` y `exit`.

- `whoami` solo responde `invitado`. `id`, `hostname` y `uname` (con `-a`, `-s`, `-n`, `-r` o `-m`) dan datos ficticios, definidos en `sistema` de `terminal.ts`.
- `echo` devuelve el texto tal cual, como texto plano. Si lleva `>`, avisa de que el sistema es de solo lectura.
- Tab autocompleta comandos y rutas; si no hay nada que completar, mueve el foco como siempre.
- ↑ ↓ recorren el historial.
- En móvil hay botones con `help`, `ls`, `cd ..`, `cd ~` y `exit`. Las entradas de `ls` también son botones: una carpeta hace `ls` y un archivo hace `cat`.

**Huevos de pascua.** Son una lista de datos en `huevos` de `src/content/terminal.ts`: un patrón de comando y su respuesta. Ahora responden a intentos de escalada de privilegios (`sudo`, `sudo su`, `sudo -i`, `su`, `chmod +s`, `chmod u+s`) y a `rm`.

- Un patrón encaja si la entrada empieza por sus palabras, sin distinguir mayúsculas. Si encajan varios, gana el más largo (`sudo su` antes que `sudo`).
- Tienen prioridad sobre los comandos, así que un patrón no puede ser un comando suelto (los tests lo comprueban).
- No salen en `help` ni en el autocompletado. Solo devuelven texto: no ejecutan nada.
- **Añadir uno** es añadir una línea: `{ patron: 'chown root', respuesta: ['…'] }`.

**Sistema de archivos ficticio y de solo lectura.**

- Se genera en el build a partir de los mismos textos de la web. No duplica ningún texto: si cambias `inicio.ts`, cambia también `cat ~/inicio/situaciones.txt`.
- Tiene las carpetas `inicio/`, `sobre-mi/`, `contacto/`, `retos/` y `blog/`:
  - `inicio/frase-del-dia.txt` tiene la misma frase que la portada, según la fecha del dispositivo;
  - `inicio/situaciones.txt` enlaza cada situación con `/contacto?situacion=<id>`, con el id de la lista cerrada;
  - `contacto/canal.txt` muestra el canal activo y enlaza a `/contacto`;
  - la presentación está en `sobre-mi/`: `recorrido.txt` (las etapas, sin las marcas de negrita), `lo-que-se-hacer.txt`, `inspiraciones.txt` (solo las completas), `fuera-del-teclado.txt` y `codigo-de-honor.txt`;
  - `retos/` solo aparece si `publicar` es `true`, con `perfil.txt`, `cifras.txt`, `perfil-ctf.txt` y `ctf.txt`;
  - `blog/` solo aparece si hay entradas publicadas, con un `<slug>.txt` por entrada (título, resumen, fecha, lectura, etiquetas y enlace);
  - `sobre-mi/perfiles.txt` solo aparece si hay algún perfil configurado.
- `open <página>` solo acepta las páginas del menú que están publicadas.

**Seguridad.** Es una simulación: no ejecuta nada real, no hace peticiones de red y no guarda nada (ni cookies ni `localStorage`). El historial vive en memoria y desaparece al cerrar.

- Toda la salida se escribe con `textContent` o con nodos creados uno a uno. No hay `innerHTML`, `eval` ni `new Function`, así que lo que escribe el usuario nunca se interpreta como HTML.
- Los comandos y sus argumentos se validan contra listas cerradas: rutas del árbol ficticio, páginas publicadas y opciones de `uname`. Las búsquedas usan `Map` o comparan palabra a palabra, nunca `objeto[entrada]`, así que `__proto__` o `constructor` no encuentran nada.
- Ninguna URL se construye con texto del usuario. `open https://…` no hace nada.
- La entrada tiene un máximo de 200 caracteres, el historial de 50 comandos y la pantalla de 200 respuestas.
- No hace falta cambiar la CSP: no hay scripts ni estilos en línea.

**Carga diferida.**

- Las páginas normales solo cargan el script del interruptor, unos 3 KB sin comprimir.
- La consola, el contenido y su CSS se descargan al pulsar «Modo terminal».
- El CSS se importa con `?url` en `src/scripts/terminal/dialogo.ts`. Un import normal haría que Astro lo enlazara en todas las páginas.

**Dónde está cada pieza:**

| Archivo | Qué hace |
| --- | --- |
| `src/content/terminal.ts` | Textos, lista de comandos, ayuda, atajos, datos ficticios, huevos de pascua y nombres de los archivos |
| `src/lib/terminal/sistema-archivos.ts` | Construye el árbol y resuelve rutas (lógica pura) |
| `src/lib/terminal/interprete.ts` | Ejecuta comandos y autocompleta (lógica pura, sin DOM) |
| `src/scripts/terminal/datos.ts` | Une la lógica con el contenido real |
| `src/scripts/terminal/consola.ts` | La vista: DOM, teclado y foco |
| `src/scripts/terminal/abrir.ts` / `dialogo.ts` | Interruptor de la cabecera y diálogo |
| `src/pages/terminal.astro` + `src/scripts/terminal/pagina.ts` | La página `/terminal` |
| `tests/terminal/` | Tests de la lógica pura (`npm test`) |

**Añadir un comando:** añádelo a `COMANDOS` y a `ayuda` en `src/content/terminal.ts` y escribe su función en el `Map` de `interprete.ts`. TypeScript avisa si falta alguna de las tres cosas. Añade también un test.

**SEO:** `/terminal` es indexable y tiene su propio `title` y `description`. Está fuera del sitemap porque es otra forma de ver el mismo contenido.

### Malla de los laterales

Red de nodos muy tenue en los márgenes de las pantallas anchas. Es pura decoración: si se nota a la primera, sobra.

- **Dónde:** solo desde **100rem (1600 px)** de ancho y con ratón (`(hover: hover) and (pointer: fine)`). Por debajo, en táctil o sin JavaScript no se ve nada y no se descarga el código del lienzo. Tampoco sale en `/terminal` (`malla={false}` en `BaseLayout`).
- **Margen libre medido** (ventana con barra de scroll de 15 px): 24,5 px por lado a 1280 px, 104,5 px a 1440 px y 344,5 px a 1920 px. El lienzo va del borde de la ventana a 3rem de la línea guía, para no pisar las etiquetas `// sshinobi` y `// ciberseguridad`: 144 px por lado a 1600 px y unos 300 px a 1920 px.
- **La red:** una baldosa vertical que se repite sin costuras. Los nodos salen de una cuadrícula con semilla fija (siempre iguales), uno por celda; cada uno se une a sus 2 vecinos más cercanos y al más cercano de la fila siguiente, con distancias periódicas en vertical. Las aristas se calculan una vez, con la cuadrícula como índice espacial.
- **Cuántos nodos:** no es un número fijo, sale de una **densidad de 16 nodos por cada 100 000 px²** del área útil. La baldosa mide al menos 1200 px y siempre más que la ventana más 320 px. Así, a 1920 × 1080 son 60 nodos por lado (3 columnas × 20 filas, unos 45 a la vista) y a 1600 × 900, 24 (2 × 12): igual de aireado. Solo los de `herramientas.ts` llevan icono y nombre; el resto son puntos anónimos, más pequeños (radio 1,2 px).
- **Paralaje:** la red se desplaza `scrollY × FACTOR_PARALAJE` (**0,2**, constante al principio de `lienzo.ts`), con módulo sobre el alto de la baldosa: va mucho más lenta que la página y parece que está al fondo. Hay una sola capa (se probaron dos; ver DECISIONES.md).
- **Inercia:** la red no sigue el scroll de forma rígida. La posición que se pinta persigue a la del scroll con `mostrada += (objetivo − mostrada) · (1 − e^(−dt/TAU_PARALAJE))`, con **`TAU_PARALAJE` = 0,38 s** (constante al principio de `lienzo.ts`; 0 = sin inercia). No depende de los fotogramas por segundo y nunca se pasa. Con scroll rápido o saltos de rueda, la red va con retraso y se asienta sola: a los 0,38 s ha hecho el 63 % del camino y a 1,1 s, el 95 %. Cuando le falta menos de 0,2 px (`UMBRAL_PARALAJE`), el bucle se para. El resalte y el ratón usan esa posición suavizada. Se suaviza el scroll sin envolver, antes del módulo, así que la baldosa sigue sin costuras.
- **El ratón:** al entrar en el margen, los nodos cercanos se elevan (más brillo) y se acercan al cursor con una caída suave, con un muelle amortiguado; al salir, vuelven despacio. El nodo con herramienta más cercano (a menos de 44 px) se ilumina en cian con un halo y muestra su nombre. Todo se recalcula también cuando es el fondo el que se mueve bajo un cursor quieto: el cursor se pasa a coordenadas de la baldosa con el desplazamiento.
- **Opacidades en reposo:** líneas al 7 %, puntos al 18 % e iconos al 16 % (las de antes). Con más nodos, el brillo que añade la malla al margen pasa de +0,11 a +0,17 sobre 255 a 1920 px: no se aprecia.
- **Archivos:**

  | Archivo | Qué hay |
  | --- | --- |
  | `src/content/herramientas.ts` | Herramientas (id, nombre, categoría, icono). Solo las que se usan de verdad; las pendientes de confirmar están comentadas. |
  | `src/lib/malla.ts` | Lógica pura: baldosa con semilla y densidad, aristas periódicas, paralaje, inercia (`amortiguar`), nodo más cercano, colina del cursor, muelle y tamaño interno del lienzo (con tests). |
  | `src/lib/malla-iconos.ts` | Iconos propios y genéricos por categoría, como rutas SVG para `Path2D`. Ningún logotipo de marca. |
  | `src/components/Malla.astro` | Los dos `<canvas>` (`aria-hidden`, `hidden` hasta que el script los activa, sin eventos). |
  | `src/scripts/malla/iniciar.ts` | Puerta: comprueba ancho y ratón y carga el lienzo. Se importa desde el script de `Header.astro` para no añadir peticiones al arranque. |
  | `src/scripts/malla/lienzo.ts` | Dibujo, eventos y bucle. Al principio: `FACTOR_PARALAJE`, `TAU_PARALAJE`, `CAPAS` (densidad de cada capa) y `AJUSTES` (radio, intensidad, opacidades). |

- **Rendimiento:** el bucle solo corre mientras hay scroll, la red se está asentando o algo se mueve, y se para en cuanto todo llega al reposo (medido: 0 % de CPU y 0 fotogramas en 5 s, también con el ratón sobre una herramienta). En cada fotograma solo se procesan los nodos cercanos al cursor o que aún se mueven, y solo se dibujan los visibles. Scroll y ratón con eventos pasivos que solo guardan valores: el bucle no lee el layout. Se pausa con la pestaña oculta y no reacciona con el terminal abierto. Resolución limitada a `devicePixelRatio` 2.
- **Medido en un scroll largo** (bajar y subir `/sobre-mi` con la rueda, unos 7 s, Edge 158 sin ventana; entre paréntesis, la versión con factor 0,35 y sin inercia):

  | Ancho | CPU del hilo principal | Fotogramas de más de 33 ms | Se asienta tras la última rueda |
  | --- | --- | --- | --- |
  | 1280 px (sin malla) | 3,2–3,3 % (3,5 %) | 1, del arranque de la página | — |
  | 1440 px (sin malla) | 3,8 % (3,9 %) | 0 | — |
  | 1600 px | 6,4 % (6,9–7,0 %) | 1 de unos 1280, el primero de un navegador recién abierto | 2,7 s |
  | 1920 px | 7,2 % (7,5–7,9 %) | 0 | 2,6 s |

  El asentamiento de 2,6 s es tras un scroll muy rápido (unos 3700 px/s): la red se queda unos 280 px atrás y recupera casi todo en el primer segundo. El resto son ajustes de menos de 1 px. Después, 0 fotogramas.
- **Nitidez:** el tamaño interno del lienzo sale de `devicePixelContentBoxSize` (píxeles físicos exactos, también con el escalado de Windows) si cuadra con ancho × `devicePixelRatio`; si no existe (Firefox, Safari) o no cuadra, se usa ancho × `devicePixelRatio` redondeado (`tamanoInterno`, con tests).
- **Movimiento reducido:** la red se pinta una vez, quieta, sin paralaje ni inercia y sin seguir al ratón.
- **Colores:** se leen de `tokens.css` (`--c-texto-2`, `--c-texto`, `--c-acento`, `--c-acento-hover` y `--f-mono`).
- **Cambiar la lista:** edita `src/content/herramientas.ts`. Las herramientas se reparten alternando: la 1.ª a la izquierda, la 2.ª a la derecha, etc. Hay nodos de sobra.

---

## Estructura

```
public/            archivos que se copian tal cual (_headers, robots.txt, favicon, og-image)
scripts/           utilidades de desarrollo (generar imagen OG)
src/
  config/          configuración centralizada (site, contacto, legal)
  content/         textos, frases y entradas del blog (content/blog/)
  assets/          logo y foto
  styles/          tokens de diseño y estilos base
  layouts/         plantillas (BaseLayout, LegalLayout)
  components/      piezas reutilizables, secciones por página y canales de contacto
  scripts/         JS del navegador (frase del día, situación elegida, modo terminal)
  lib/             funciones auxiliares (y la lógica pura del modo terminal)
  pages/           cada archivo es una URL
tests/             tests de la lógica pura (npm test)
```

### Páginas

| URL | Contenido |
| --- | --- |
| Todas | Frase del día (barra fina bajo la cabecera) |
| `/` | Hero, situaciones, cómo trabajo y bloque corto «Hablemos» |
| `/sobre-mi` | Presentación por etapas (recorrido en línea vertical), lo que sé hacer, inspiraciones, fuera del teclado, código de honor, «Dónde practico» (retos y perfiles, si los hay) y cierre hacia `/contacto` |
| `/contacto` | Canal de contacto, qué contarme, qué pasa después y zona de trabajo |
| `/retos` | Estadísticas de Hack The Box: perfil de labs, máquinas, challenges, perfil de CTF y eventos CTF (oculta mientras `publicar` sea `false`) |
| `/terminal` | Modo terminal: la web en forma de consola (fuera del sitemap) |
| `/blog`, `/blog/<slug>`, `/blog/rss.xml` | Blog y su feed (solo existen si hay entradas publicadas) |
| `/aviso-legal`, `/privacidad` | Borradores legales con `noindex` |
| `404` | Página no encontrada |

Las secciones de cada página están en `src/components/sections/<página>/`.

---

## Cabeceras de seguridad

Las cabeceras son instrucciones que el servidor envía al navegador junto con cada página. Cloudflare las lee del archivo [`public/_headers`](public/_headers).

La última auditoría de seguridad (cabeceras, CSP, dependencias, peticiones externas y riesgos) está en [`SEGURIDAD.md`](SEGURIDAD.md).

### Content-Security-Policy (CSP)

Es la lista de orígenes desde los que la página puede cargar o ejecutar cosas. Si alguien consiguiera inyectar código en la web (un ataque XSS), el navegador se negaría a ejecutarlo.

| Directiva | Valor | Qué significa |
| --- | --- | --- |
| `default-src` | `'none'` | Por defecto no se permite nada, y se abre solo lo necesario. |
| `script-src` | `'self'` | Solo JavaScript desde archivos de este dominio. **Sin `'unsafe-inline'`**: no se ejecuta código metido en el HTML. |
| `style-src` | `'self'` | Solo CSS desde archivos propios. Astro está configurado para no incrustar CSS en el HTML. |
| `img-src` / `font-src` | `'self'` | Imágenes y fuentes solo del propio dominio (las fuentes están autoalojadas). |
| `connect-src` | `'self'` | El JS solo puede hacer peticiones (`fetch`, `XMLHttpRequest`, WebSocket…) al propio dominio; a cualquier otro se bloquean. La web no hace ninguna, pero Lighthouse descarga `robots.txt` con `fetch` desde la página, y con `'none'` daba SEO 92. Si algún día hay un formulario que envíe con `fetch` a otro dominio, se añade solo ese origen exacto. |
| `manifest-src` | `'none'` | No hay manifiesto de app. Si algún día lo hay, pasar a `'self'`. |
| `base-uri` | `'none'` | Impide que un `<base>` inyectado redirija todos los enlaces relativos. |
| `form-action` | `'self'` | Los formularios solo pueden enviarse a este dominio. |
| `frame-ancestors` | `'none'` | Nadie puede meter esta web dentro de un `<iframe>` (protege contra el *clickjacking*). |
| `object-src` | `'none'` | Bloquea plugins antiguos (`<object>`, `<embed>`). |
| `upgrade-insecure-requests` | | Si algo se pidiera por `http://`, el navegador lo pasa a `https://`. |

El JSON-LD (`<script type="application/ld+json">`) no choca con la CSP: el navegador no lo ejecuta, solo lo leen los buscadores.

**El build comprueba la CSP.** Al terminar, la integración [`src/integraciones/comprobar-csp.ts`](src/integraciones/comprobar-csp.ts) revisa todo el HTML de `dist/` y **hace fallar el build** si encuentra algo que la CSP bloquearía. El error indica archivo, línea y motivo. Las reglas están en `src/lib/comprobar-csp.ts`, con tests. Detecta:

- bloques `<style>`;
- atributos `style=""`;
- atributos de evento (`onclick=""`, `onerror=""`…);
- `<script>` ejecutables sin `src`. Solo se permiten sin `src` los de datos: `application/json` y `application/ld+json`.

Así, una entrada del blog con HTML en bruto o un componente nuevo no se publica roto sin aviso.

**El build comprueba también las marcas de contenido.** La integración [`src/integraciones/comprobar-marcas.ts`](src/integraciones/comprobar-marcas.ts) busca las marcas en todo el HTML de `dist/` y las lista por página. Las reglas están en `src/lib/comprobar-marcas.ts`, con tests:

- `[REVISAR]`, `[PROVISIONAL]`, `[AÑOS]` o `[DECIDIR]` en una página → **el build falla**, con archivo y línea;
- `[PENDIENTE]` → solo un aviso, porque las páginas legales y los datos que faltan la muestran a propósito.

Las marcas de los comentarios del código no llegan al HTML, así que no cuentan.

### Strict-Transport-Security (HSTS)

`max-age=31536000; includeSubDomains` obliga al navegador a usar siempre HTTPS con este dominio y sus subdominios durante un año. Así se evita que alguien en la misma red wifi fuerce una conexión sin cifrar.

Más adelante, cuando todo esté estable, se puede añadir `preload` y registrar el dominio en hstspreload.org. Es difícil de deshacer, así que conviene hacerlo sin prisa.

### X-Content-Type-Options: nosniff

Hace que el navegador respete el tipo de cada archivo y no "adivine". Por ejemplo, evita que un archivo de texto se ejecute como si fuera un script.

### Referrer-Policy: strict-origin-when-cross-origin

Cuando alguien sale de tu web a otra, el destino solo ve el dominio (`https://sshinobi.com`), no la URL completa con parámetros.

### Permissions-Policy

Desactiva funciones del navegador que la web no usa: cámara, micrófono, geolocalización, pagos, USB, etc. Así, aunque se inyectara código, no podría pedirlas.

### X-Frame-Options: DENY

Es la versión antigua de `frame-ancestors 'none'`. Se mantiene para navegadores viejos.

### Cross-Origin-Opener-Policy / Cross-Origin-Resource-Policy: same-origin

Aíslan la web de otras pestañas y orígenes. Otra web no puede manipular la ventana de esta ni incrustar sus recursos.

### Otras reglas en `_headers`

- `/_astro/*` se cachea durante un año: los nombres llevan un *hash* y cambian con cada versión.
- Las URLs `*.workers.dev` (la de producción y las de vista previa) llevan `X-Robots-Tag: noindex` para que Google no las indexe como duplicados de `sshinobi.com`.

### Cómo comprobarlas tras desplegar

- https://securityheaders.com
- https://developer.mozilla.org/en-US/observatory
- En el navegador: F12 → Red → clic en el documento → Cabeceras de respuesta.

### security.txt

`/.well-known/security.txt` es un archivo estándar (RFC 9116) que dice a quien encuentre un fallo de seguridad en la web cómo avisarte. Se genera en cada build con los datos de `src/config/seguridad.ts`:

- `Contact`: dónde avisar (`mailto:…` o `https://…`).
- `Expires`: fecha de caducidad. Se calcula sola (fecha del build + 180 días), así que se renueva con cada despliegue.
- `Preferred-Languages` y `Canonical`.

> **[PENDIENTE] Falta el correo profesional.** Mientras `contacto` sea `null`, en local el archivo sale con `[PENDIENTE]` y un aviso de no desplegarlo así, y en el build de Cloudflare (variable `WORKERS_CI=1`) **no se publica** (el build avisa en el log). Cuando tengas el correo, ponlo en `src/config/seguridad.ts` y se publicará solo.

---

## Comprobación automática (GitHub Actions)

`.github/workflows/comprobar.yml` se ejecuta en cada push: instala dependencias con `npm ci`, comprueba los tipos (`npm run check`), ejecuta los tests (`npm test`) y genera la web (`astro build`). Si algo falla, GitHub lo marca con una ✗ roja en el commit.

- No despliega nada: el despliegue lo hace Cloudflare Workers por su cuenta.
- No usa secretos y solo tiene permiso de lectura sobre el repositorio.
- Las acciones están fijadas a un commit concreto (SHA) en lugar de a una etiqueta como `v7`, que su autor podría mover a otro código. Para actualizarlas, cambia el SHA y el comentario con la versión (o acepta el PR de Dependabot).
- El build incluye la comprobación de la CSP (ver «Cabeceras de seguridad»): un `style=""` o un `<script>` en línea lo hace fallar.

### Actualizaciones automáticas (Dependabot)

[`.github/dependabot.yml`](.github/dependabot.yml) hace que GitHub abra cada lunes PR con las versiones nuevas de:

- las dependencias de npm: las menores y los parches van juntos en un PR y las mayores, por separado;
- las acciones del workflow: actualiza el SHA y el comentario de versión.

Cada PR pasa el workflow «Comprobar» (tipos, tests y build con la comprobación de la CSP).

- **Nada se fusiona solo.** Antes de aceptar un PR, revisa qué cambia, sobre todo las versiones mayores y `wrangler`.
- Las versiones recién publicadas esperan 7 días (`cooldown`) antes de proponerse, para dar tiempo a que se detecte un paquete comprometido. Los avisos de seguridad no esperan.
- Para que funcione, el repositorio tiene que estar en GitHub. En **Settings → Advanced Security** se activan además *Dependabot alerts* y *Dependabot security updates* (no dependen de este archivo).

---

## Despliegue en Cloudflare Workers (cuando se decida)

La web se publica como un Worker **solo con archivos estáticos** (sin código de servidor). La configuración está en [`wrangler.jsonc`](wrangler.jsonc):

- `name`: `sshinobi-web`.
- `assets.directory`: `./dist`, la carpeta que genera `npm run build`.
- `not_found_handling: "404-page"`: las rutas que no existen muestran `dist/404.html` con estado 404.
- `html_handling: "auto-trailing-slash"`: URLs limpias. `/sobre-mi` sirve `sobre-mi.html`, y `/sobre-mi.html` y `/sobre-mi/` redirigen a `/sobre-mi`.

Pasos:

1. En Cloudflare: **Workers & Pages → Create → Workers → Import a repository** (o *Connect to Git*) y elegir el repositorio.
2. Configuración de build:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
   - **Preview command** (ramas que no son la principal): déjalo con su valor por defecto. Esas ramas generan una vista previa en `*.workers.dev`, sin tocar la web publicada.
   - La versión de Node sale de [`.node-version`](.node-version) (24). No hace falta variable de entorno.
3. Añadir el dominio `sshinobi.com` en **Settings → Domains & Routes → Custom domain**.

Notas:

- **`wrangler` está fijado en `package.json`** a la versión exacta `4.171.0`. Cloudflare usa esa versión al desplegar, así que no se descarga una nueva sin que tú la actualices.
- Con esa versión, `npm audit` da 0 vulnerabilidades. La anterior, 4.166.0, arrastraba un aviso de `ws` que solo afectaba al servidor de pruebas local.
- Para actualizarlo: `npm install --save-dev --save-exact wrangler@<versión>`, después `npm audit`, `npm run build` y probar con `npx wrangler dev`. Dependabot propone las versiones nuevas (ver «Actualizaciones automáticas»).
- **`compatibility_date`** es obligatoria. Con un sitio sin código apenas influye. Si actualizas wrangler, puedes moverla a una fecha más reciente.
- **`_headers` sí se aplica** con los archivos estáticos de Workers, incluida la página 404 ([documentación](https://developers.cloudflare.com/workers/static-assets/headers/)). Dejaría de aplicarse si algún día se añade código de Worker (`main` en `wrangler.jsonc`). En ese caso habría que poner las cabeceras desde el código.
- Para probarlo en local tal como lo serviría Cloudflare: `npm run build` y luego `npx wrangler dev`.

**Importante:** algunas funciones de Cloudflare insertan scripts en la página. La CSP los bloquearía y además rompen la regla de "cero scripts de terceros". Hay que dejar **desactivadas**:

- *Web Analytics* (inyección automática).
- *Email Address Obfuscation* (Scrape Shield). Se nota sobre todo cuando se active el canal `email`.
- *Rocket Loader*.
- *Zaraz*.

---

## Páginas legales

`/aviso-legal` y `/privacidad` tienen la **estructura** habitual (LSSI-CE y RGPD), pero:

- Los datos que faltan salen de `src/config/legal.ts` y se muestran como **[PENDIENTE]**.
- Los textos son un **borrador** y no son definitivos.
- Llevan `noindex` y están fuera del sitemap mientras `legal.indexable` sea `false`.

> **Antes de publicar, revisa ambos textos con tu gestor o asesor.** No se han inventado datos fiscales y nada de esto es asesoramiento legal.

---

## Accesibilidad y rendimiento

- Diseño mobile-first, contraste AA (el texto secundario está en torno a 8:1 y el cian a 11:1 sobre el fondo).
- Foco visible y enlace "Saltar al contenido".
- Menú móvil que funciona sin JavaScript.
- Se respeta `prefers-reduced-motion`.
- Fuentes autoalojadas (`@fontsource`), con precarga de la principal.
- Modo terminal:
  - la salida es una región `role="log"`, que los lectores de pantalla anuncian;
  - el campo tiene su etiqueta;
  - el diálogo atrapa el foco y lo devuelve al interruptor al cerrar;
  - en pantallas táctiles el foco va a la salida, para no sacar el teclado de golpe;
  - no tiene animaciones.
- Resultado del 5 de diciembre de 2026, en local con las cabeceras de producción (`wrangler dev`), en móvil y en escritorio, con una entrada del blog publicada de prueba:
  - **Lighthouse 12.8.2:** 100 en rendimiento, accesibilidad y buenas prácticas en todas las páginas, salvo `/terminal` en móvil (99 de rendimiento, LCP de unos 1,8 s).
  - En SEO, 100 en las páginas indexables. `/retos`, las páginas legales y la 404 bajan solo por su `noindex` intencionado.
  - **axe-core 4.14.1:** sin infracciones en ninguna página, tampoco con el terminal abierto.
  - El detalle está en `DECISIONES.md` («Tarea 4»).
