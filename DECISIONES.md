# Decisiones

Decisiones tomadas sin supervisión durante el trabajo autónomo del 5 de diciembre de 2026. Cada una lleva su motivo; cualquiera se puede revertir.

## General

- **Rama de trabajo: `fase-2`.** Es la rama que estaba activa (mismo commit que `fase-2-terminal`). No se toca `main` ni se hace push. Motivo: el blog necesita el modo terminal, que solo existe en esta línea de trabajo.

## Tarea 1: blog

- **Resaltado de código con Prism, no con Shiki.** Shiki (el valor por defecto de Astro) pinta cada token con un atributo `style="color:…"`, que la CSP (`style-src 'self'`, sin `'unsafe-inline'`) bloquea y CLAUDE.md prohíbe. Prism viene incluido en Astro (sin dependencias nuevas), genera clases (`token keyword`) y los colores salen de los tokens de la paleta en `src/styles/blog.css`.
- **Los bloques de código se ajustan a la línea (`white-space: pre-wrap`)** en lugar de tener barra de desplazamiento horizontal. Motivo: un `<pre>` desplazable necesita `tabindex="0"` para usarse con teclado (regla de axe `scrollable-region-focusable`) y eso exigiría un plugin de Markdown propio.
- **Rutas sin publicar = rutas que no existen.** `/blog`, `/blog/<slug>` y `/blog/rss.xml` se generan con `getStaticPaths`, que no devuelve nada si no hay entradas visibles. Así se cumple «no se publican rutas vacías» sin condicionales en la configuración.
- **«Publicada» = `draft: false`, en cualquier entorno.** El menú, el pie, el sitemap, el RSS y el terminal solo cuentan entradas publicadas. En `npm run dev` las páginas de los borradores sí se generan (con la marca «borrador» y `noindex`) para poder revisarlas, pero no se enlazan desde ningún sitio. En el build de producción no se generan.
- **El terminal recibe las entradas como JSON incrustado (`<script type="application/json">`)**, solo con los metadatos de las publicadas (título, descripción, fecha, etiquetas, minutos de lectura y slug). Motivo: `astro:content` no se puede importar desde el navegador, el terminal no puede hacer peticiones de red (CLAUDE.md) y un `import.meta.glob` del Markdown metería también los borradores en el JS. Un bloque JSON no se ejecuta, igual que el JSON-LD, así que no choca con la CSP. Mientras no haya entradas publicadas no se genera nada. El JSON se valida al leerlo y los `<` se escapan para que no pueda cerrar la etiqueta.
- **Los archivos de `blog/` en el terminal solo muestran la ficha** (título, descripción, fecha, lectura, etiquetas y enlace), no el artículo entero. Motivo: el contenido completo engordaría el JS del terminal y la regla es no meter contenido que la web no muestre; la ficha es la misma que la de `/blog`.
- **El feed está en `/blog/rss.xml`** (RSS 2.0) y se genera a mano con una función pura y probada, sin `@astrojs/rss`. Se anuncia con `<link rel="alternate">` en todas las páginas cuando hay entradas publicadas.
- **Tiempo de lectura: 200 palabras por minuto, mínimo 1 minuto**, contando el Markdown completo (también el código).
- **Esquema estricto:** un campo desconocido en el frontmatter hace fallar el build, para cazar erratas (`descripton`, `drfat`…). `title` hasta 90 caracteres y `description` hasta 160 (lo que suelen mostrar los buscadores). Las etiquetas van en minúsculas y con guiones.

## Tarea 2: auditoría de seguridad

- **Solo informe.** Las propuestas (actualizar `wrangler`, endurecer `connect-src`, Trusted Types, Dependabot…) quedan en `SEGURIDAD.md` sin aplicar. Motivo: la tarea pedía no cambiar cabeceras ni CSP, y actualizar dependencias es una decisión del dueño.
- **Herramientas fuera del proyecto y con versión fijada:** Lighthouse 12.8.2 con `npx -y lighthouse@12.8.2`; axe-core 4.14.1 y puppeteer-core 26.0.0 en una carpeta temporal, con Edge. No se usa `@axe-core/cli` porque necesita un chromedriver que case con el navegador; inyectar axe-core con puppeteer da el mismo resultado sin descargar más binarios.
- **`npm audit` sí consulta el registro de npm.** Solo envía la lista de paquetes del `package-lock.json`, sin datos personales.

## Tarea 3: SEO técnico

Revisado sobre `dist/` con y sin entradas del blog publicadas:

- `title` y description únicos en cada página;
- canonical y `og:url` iguales;
- `og:title` y `og:description` iguales a los de la página;
- un solo `h1` y `lang="es-ES"`;
- JSON-LD válido;
- ningún enlace interno roto;
- el sitemap sin páginas `noindex` ni URLs que no existan.

**Corregido (error objetivo):**

- **La página 404 declaraba `canonical` y `og:url` = `https://sshinobi.com/404`.** Esa plantilla se sirve en cualquier URL inexistente, y `/404` responde **200**: cada error apuntaba como canónica a un «soft 404». Ahora la 404 no lleva canonical ni `og:url` (prop `canonica={false}` en `SEO.astro`).

**Opinable (sin cambiar):**

- **Título de la portada: 69 caracteres** (`SSHinobi · Ciberseguridad cercana para negocios de Pamplona y Navarra`). Google suele cortar hacia los 60, así que se vería «…Pamplona y Nav…». Es texto de marca (`site.titular`) y no se toca. Si se quiere acortar, una opción es quitar «SSHinobi · » del principio en la portada.
- **Títulos de las entradas del blog:** el esquema admite hasta 90 caracteres y se añade « · SSHinobi». La guía del README recomienda ahora no pasar de unos 55. No se baja el límite del esquema para no rechazar títulos que el dueño quiera largos.
- **Descriptions cortas en `/404` (31) y `/aviso-legal` (39).** Ambas llevan `noindex`, así que no influyen en los buscadores. La de `/aviso-legal` es de una página legal y no se toca.
- **`/terminal` es indexable pero no está en el sitemap.** Ya estaba decidido (CLAUDE.md): es otra forma de ver el mismo contenido.
- **El sitemap no lleva `<lastmod>`.** `@astrojs/sitemap` no conoce la fecha real de cambio de cada página, y una fecha falsa (la del build) es peor que ninguna. Se podría añadir en las entradas del blog, que sí tienen fecha.
- **Las páginas `noindex` usan `noindex, nofollow`.** El `nofollow` no hace falta (los enlaces de las páginas legales van a páginas propias), pero no perjudica.
- **JSON-LD solo en `/`, `/sobre-mi` y las entradas del blog.** Se podrían añadir `WebSite` o `BreadcrumbList`, pero en una web de pocas páginas apenas aportan.
- **La misma imagen para compartir en todas las páginas.** Una por entrada del blog sería mejor para redes, pero exige generarlas; se deja para cuando haya entradas.

## Tarea 4: accesibilidad y rendimiento

Revisadas todas las páginas en móvil (390 px) y escritorio (1280 px), con el blog publicado mediante una entrada temporal que no se ha commiteado:

- páginas: `/`, `/sobre-mi`, `/contacto`, `/contacto?situacion=plan`, `/retos`, `/terminal`, `/aviso-legal`, `/privacidad`, la 404, `/blog` y una entrada;
- **axe-core 4.14.1** (WCAG 2.0, 2.1 y 2.2 A/AA y buenas prácticas): **0 infracciones** en las 44 comprobaciones, contando cada página con el terminal abierto y tras ejecutar comandos;
- **Lighthouse 12.8.2:** 100 en rendimiento, accesibilidad y buenas prácticas en todas, salvo `/terminal` en móvil (99).

**No había regresiones objetivas, así que no se ha corregido nada.** Notas:

- **`/terminal` en móvil: 99 de rendimiento** (LCP de 1,8 s en la entradilla). Ya pasaba antes de estos cambios, medido en las mismas condiciones.
- **SEO de 63–66 en `/retos`, `/aviso-legal`, `/privacidad` y `/404`:** solo por el `noindex`, que es intencionado. La 404 da 63 y no 66 porque, sin canonical, Lighthouse reparte los pesos de otra forma; la única auditoría que falla es la misma (`is-crawlable`).
- **Lighthouse no audita una URL inexistente** (responde 404, `ERRORED_DOCUMENT_REQUEST`). Se auditó `/404`, que sirve el mismo HTML.
- **Lighthouse marca «recursos que bloquean el renderizado» en todas las páginas:** el CSS va en varios archivos pequeños (base, cabecera de página y página). No es una regresión y no baja la nota. Juntarlos exigiría tocar cómo Astro divide el CSS, sin ganancia medible. No se cambia.

## Página /sobre-mi por etapas (rama `sobre-mi`)

Decididas por el dueño al empezar:

- **Forense y reversing**: se mencionan como práctica en retos CTF. La tarjeta dice expresamente que no es un servicio.
- **Formación**: se acepta la redacción «ISO/IEC 27001, SGSI y protección de datos (RGPD), estudiados y practicados en el grado. Todavía sin certificaciones oficiales.» (añadida a CLAUDE.md).

Tomadas durante el trabajo:

- **Retos y perfiles juntos en «Dónde practico».**
  - La tarjeta de retos y los perfiles van en una sola sección, que no aparece si no hay nada que mostrar.
  - Motivo: con dos secciones opcionales seguidas, la numeración de las etiquetas (`// 05`, `// 06`) tendría huecos según cuál estuviera visible.
- **La sección «Formación» desaparece.**
  - Su contenido está ahora en la etapa «Hoy» y en «Lo que sé hacer».
  - La aclaración «todavía sin certificaciones oficiales» sigue visible en los dos sitios.
- **Párrafos de las etapas.** Los textos largos de las etapas 1, 2 y 3 se han partido en párrafos, sin cambiar ninguna palabra. No se usa `<details>`: el recorrido se lee de corrido y el efecto de scroll necesita el texto visible.
- **Textos breves que no venían en la petición**, marcados `[PROVISIONAL]`:
  - la entradilla de la cabecera;
  - el texto de «Hacking ético y web», que resume las etapas;
  - «Cuando no estoy delante de un ordenador:»;
  - «Leer la guía» como texto del enlace.
- **Idiomas:** solo la lista, sin frase introductoria, para no afirmar nada que no se haya dicho (por ejemplo, en qué idiomas se atiende).
- **Efecto de scroll:**
  - La entrada solo desliza, con opacidad completa. Con desvanecido de entrada, el texto que asoma por abajo tiene poco contraste. Lighthouse lo detectó en escritorio (1,48:1).
  - El desvanecido queda para la salida por arriba. Como `view()` respeta el `scroll-padding` de la página, el texto desaparece justo al pasar bajo la cabecera fija.
  - Se usan propiedades sueltas (`animation-name`, `animation-timeline`…) en vez del atajo `animation`. El minificador de CSS juntaba el atajo y `animation-timeline` en una declaración que el navegador descarta, y reescribía mal `animation-range`. Comprobado en Edge.
- **Las tarjetas de «Hoy» van una debajo de otra también en escritorio:** en tres columnas, dentro del ancho del texto, quedaban demasiado estrechas.
- **La foto va en la cabecera** (`src/assets/foto.jpg`, el mismo mecanismo que antes). Si no existe, no se pinta nada: sin hueco vacío visible.
- **El terminal sigue a la página:** `historia.txt` y `formacion.txt` se sustituyen por `recorrido.txt`, `lo-que-se-hacer.txt` y `fuera-del-teclado.txt`, generados de los mismos textos sin las marcas de negrita.

## Animación del recorrido (rama `sobre-mi-animacion`)

- **La «línea de lectura» es el centro de la pantalla.**
  - La lista y cada etapa tienen una línea de tiempo con nombre (`view-timeline`) y `view-timeline-inset: 50% 50%`: la ventana se reduce a la franja central.
  - El relleno de la línea llega exactamente hasta el centro. Medido en Edge, coincide con el cálculo en cada posición.
  - Un nodo se enciende cuando su etapa cruza el centro.
  - «Etapa actual» es la que está cruzando el centro: solo su nodo lleva halo.
- **El relleno se recorta con `clip-path` en vez de escalarse.** Así el degradado del final de la línea se queda abajo en lugar de comprimirse.
- **El nodo encendido es un círculo cian relleno.**
  - Apagado: borde gris y fondo de la página.
  - Halo: dos sombras cian de baja opacidad (4 px de anillo y 10 px de brillo), sin parpadeos: la transición va ligada al scroll, no al tiempo.
- **Sin soporte o con movimiento reducido, el estado por defecto es el «final»:** línea entera en cian (al 80 %) y todos los nodos encendidos, sin halo. El efecto solo apaga lo que aún no se ha recorrido.
- **Separadores como pseudo-elementos sin contenido, no como `<span aria-hidden>`.**
  - Dentro de un `<ol>` solo puede haber `<li>`. Un pseudo-elemento sin texto tampoco existe para los lectores de pantalla.
  - Son una raya de 1 px que se apaga hacia la derecha. Empiezan donde empieza el texto, a 27 px de la línea en móvil y a 43 px en escritorio.
- **La etiqueta del solape lleva `aria-hidden`,** como las demás etiquetas mono, porque la petición pedía que los textos no cambiaran para los lectores de pantalla. La información no se pierde: los años («2020 – 2023» y «2023 – 2024») ya muestran el solape.
- **El terminal no muestra la etiqueta del solape:** `recorrido.txt` se queda como estaba, con los años.
- **La lista ya no lleva `overflow-x: clip`.** Recortaba el halo de los nodos por la izquierda, porque están en su borde; ampliar `overflow-clip-margin` no sirvió, ya que con recorte en un solo eje no se aplica. El recorte no hacía falta: el deslizamiento de los títulos va hacia la izquierda y no sale de la lista, y lo que sobresale por la izquierda no crea scroll. Comprobado sin scroll horizontal a 360, 390 y 1280 px.

## `connect-src 'self'` (rama `csp-self`, 6 de diciembre de 2026)

- **`connect-src` vuelve de `'none'` a `'self'`.** Es la única directiva que cambia: `manifest-src` sigue en `'none'` y el resto de la CSP queda igual.
- **Motivo:** Lighthouse descarga `robots.txt` con `fetch` desde la propia página. Con `connect-src 'none'` se lo bloqueaba, marcaba «robots.txt no válido» y el SEO bajaba a 92 en todas las páginas. Los buscadores reales piden `robots.txt` directamente, sin pasar por la página, y nunca tuvieron problema: responde 200.
- **Riesgo residual: mínimo.**
  - `'self'` sigue bloqueando cualquier conexión a otro dominio, así que no se pueden sacar datos fuera.
  - La web no usa `fetch`, `XMLHttpRequest` ni WebSocket.
  - El propio dominio solo sirve archivos estáticos, sin ningún punto que reciba datos.
  - Para usar esa directiva, un atacante tendría que ejecutar código, y eso ya lo impide `script-src 'self'` sin `'unsafe-inline'`.
- **La comprobación de CSP del build no cambia:** revisa estilos y scripts en línea en el HTML, no las cabeceras. Los tests tampoco dependen de `connect-src`.

## «Inspiraciones» en /sobre-mi (rama `inspiraciones`, 6 de diciembre de 2026)

- **Va como sección 03, entre «Lo que sé hacer» y «Fuera del teclado».** Las siguientes se renumeran: 04 fuera del teclado, 05 código y 06 práctica.
- **Sin frases inventadas.** Solo se dio el nombre de Mario Alonso Puig, así que su frase y los otros 3 huecos salen como `[PENDIENTE]`. No se le atribuye ninguna frase de memoria: muchas de las que circulan no tienen fuente.
- **Avatar decorativo (`alt=""`).** El nombre está justo al lado; repetirlo en el `alt` haría que el lector de pantalla lo leyera dos veces.
- **Sin foto, iniciales** en un círculo con el mismo borde. No se descargan fotos de nadie: las pone el dueño, que debe tener derecho a usarlas.
- **Marcado:** lista `<ul>` con un `<h3>` por nombre y la frase en `<blockquote>`. Las comillas «» las pone el componente, para que las frases se escriban siempre igual (los tests rechazan comillas en el texto).
- **Terminal:** `inspiraciones.txt` solo existe si alguna está completa (nombre y frase), y solo muestra esas. Un archivo lleno de `[PENDIENTE]` no aporta nada en el terminal.
- **Tu cambio de aficiones** (Snowboard, Pádel, Impresión 3D y Tenis) estaba sin guardar en `main`; va como primer commit de la rama, separado del resto.

## Perfil de CTF en /retos (rama `retos-ctf`, 6 de diciembre de 2026)

- **Los eventos CTF ya no llevan puntos.** Hack The Box no da esa cifra por evento, así que la columna y la «Puntuación total» (que era su suma) desaparecen.
- **Nuevo bloque `perfilCtf` en `retos.json`**, porque los CTF van en otro perfil de HTB con sus propias resoluciones: pwns, puntos y CTF totales, la categoría más resuelta (nombre, flags y puntos) y hasta 3 categorías más jugadas (nombre y flags). Se copian tal cual; no se calculan.
- **Los «Puntos en CTF»** de la tarjeta de cifras y del resumen de `/sobre-mi` pasan a ser `perfilCtf.puntos`. Así se cierra el `[DECIDIR]` de la puntuación total.
- **En la página** va como sección nueva «03 · perfil ctf», entre las cifras y los eventos (que pasan a «04 · eventos»). La sección del perfil se llama ahora «Perfil de labs en Hack The Box», para distinguir los dos perfiles.
- **Textos en español:** Pwns totales, Puntos totales, CTF jugados, Categoría más resuelta y Categorías más jugadas. «Pwns» y «flags» se dejan como en HTB.
- **Terminal:** archivo nuevo `retos/perfil-ctf.txt`; `ctf.txt` lista los eventos sin puntos.
- **Formato de los datos:** el `retos.json` que rellenaste traía los números entre comillas y las fechas como `21/10/2024`. Solo se ha cambiado el formato (números sin comillas y `2024-10-21`), sin tocar ningún valor.
- **La tarjeta «Puntos en CTF» no lleva enlace.** El perfil de CTF no se puede compartir, así que la tarjeta solo muestra la cifra, sin botón para ir a él.

## Ajustes visuales (rama `ajustes-visuales`, 6 de diciembre de 2026)

- **Separación entre bloques: un solo token.** `--e-seccion` ya era el espacio común de secciones, cierres y pie en todas las páginas, así que basta con cambiar su valor. Pasa de `clamp(4rem, 3rem + 5vw, 7.5rem)` a `clamp(3rem, 2.25rem + 3.6vw, 5.5rem)`, un 26-27 % menos: de 66 a 49 px a 360 px, de 67 a 50 px a 390 px, de 112 a 82 px a 1280 px y de 120 a 88 px como máximo. No se toca el relleno interno de las tarjetas ni el hueco entre etapas del recorrido.
- **Línea del recorrido (fallo A).** El «punto» que se ponía mucho más brillante era el nodo: se encendía en cian puro con un halo fuerte, mientras que la línea iba al 80 % de opacidad. Ahora la línea y los nodos usan el mismo color opaco, `--c-linea: #40adb9` (cian al 80 % ya mezclado con el fondo), y el halo es más suave. Es un valor fijo, no `color-mix()`, para que ningún navegador antiguo se quede sin línea. Sin `opacity` en la línea, el cian tampoco se mezcla con el carril gris.
- **Halo de la etapa 2 (fallo B).** El cálculo era el mismo para todos los nodos, pero el halo duraba mientras la etapa cruzaba el centro. La etapa 2 es la más larga, así que su nodo salía por arriba todavía brillando y nunca se le veía apagarse. El solape de 2023 no tenía nada que ver. Ahora:
  - el halo va en una capa propia (`::before` del nodo) y necesita dos condiciones, que se multiplican (`opacity` × `filter: opacity()`): que su etapa sea la actual y que el nodo no haya subido hacia el 20 % superior de la pantalla;
  - la ventana de cada etapa se alarga el hueco entre etapas, así que el halo se apaga justo cuando el nodo siguiente cruza el centro;
  - medido a 390 y a 1280 px, bajando y subiendo: nunca hay dos halos a la vez.
- **Recuento animado: CSS y un script mínimo.** Con CSS solo no se puede pasar el valor final sin estilos en línea (`attr()` con tipo solo existe en Chromium) ni arrancar una animación por tiempo al entrar en pantalla. Por eso:
  - cada dígito es un `<span class="digito digito--7">` y su `::before` cuenta de 0 a su valor con `@property --digito` (entero) y `counter()`, así que el separador de miles («74.600») se mantiene;
  - `src/scripts/contador.ts` solo añade clases (con `IntersectionObserver`) y nunca cambia texto. El número real va en un `<span class="solo-lectores">` y los dígitos visibles llevan `aria-hidden`;
  - los dígitos suben a la vez, cada uno hasta su valor, como un marcador, en lugar de recorrer todos los números intermedios;
  - sin JavaScript, sin `@property`, al imprimir o con movimiento reducido, se ve el valor final.
- **Recuento también en los totales del perfil de CTF** (pwns, puntos y CTF jugados), porque la petición original era animar los puntos de CTF, que ahora solo están ahí.
- **«En números» sin puntos de CTF.** `perfilCtf.puntos` se sigue usando en el perfil de CTF, en el resumen de `/sobre-mi` y en `retos/perfil-ctf.txt`. El terminal quita la línea de `cifras.txt` para seguir a la página. El texto `cifras.ctf` desaparece porque ya no se usa. En el esquema no había ningún campo `puntosCtf`: es `perfilCtf.puntos`.
- **Cajas iguales y de 1 a 8 sin huecos.** El mural usa flex con un ancho fijo por columna (`columnasMural`): hasta 4 cajas en una fila y, con más, dos filas parejas (5 → 3 + 2, 7 → 4 + 3). La fila incompleta se centra, así que no queda un hueco a un lado. El contenido va centrado; el desplegable de cada caja, alineado a la izquierda para leer la lista.
- **Ficha del perfil de labs.**
  - El usuario pasa al pie del avatar («SSHinobi · Hack The Box») y sale de la ficha.
  - El nivel sigue sin mostrarse si es `null`, como antes.
  - El avatar es opcional y decorativo (`alt=""`), en `src/assets/retos/avatar.*`; sin foto, las iniciales del usuario.
  - `rangoClasico` no se ha añadido a `retos.json`: lo pone el dueño.
- **Comprobación de marcas.** También falla con `[DECIDIR]`, que en una página sería tan visible como `[REVISAR]`. Mira texto y atributos, y los corchetes escapados como entidades.
- **Marcas quitadas:** solo el `[PENDIENTE]` del comentario de `perfiles` en `site.ts`, porque los dos perfiles ya tienen URL. Las demás siguen abiertas.
- **Commits sin la línea `Co-Authored-By`,** porque CLAUDE.md pide commits de una línea sin cuerpo.

### Segunda vuelta (tras la revisión del dueño)

- **La línea más brillante tras el primer scroll.** En las capturas del dueño, toda la línea se veía más apagada al cargar y más brillante después de un solo giro de rueda. La causa probable es el escalado de pantalla de Windows (125 %, 150 %…): una línea de 1 px cae entre dos píxeles físicos y el navegador la pinta difuminada; al empezar el scroll pasa la animación a la GPU y la pinta ajustada al píxel, más nítida. Con DPR 1 (el navegador de pruebas) no se puede reproducir. Arreglo: `will-change: transform` en el carril y el relleno, para que tengan su propia capa desde el principio y se pinten siempre igual. **Queda por confirmar en la pantalla del dueño.**
- **«Hack The Box» como «SSHinobi»:** misma letra y negrita; solo el punto va en gris. Cada nombre va entero en su línea (`white-space: nowrap`), así que en móvil se parte tras el punto y no dentro de «Hack The Box».
- **Segundo avatar a la derecha** para Hack The Box (`src/assets/retos/hack-the-box.*`). Sin imagen, «HTB» (`perfil.plataformaIniciales` en `src/content/retos.ts`). No se ha descargado su logo: es una marca registrada y lo pone el dueño si puede usarlo.
- **Desgloses independientes:** el mural ya no estira las cajas a la misma altura (`align-items: flex-start`), así que al abrir «Máquinas» solo crece esa caja. Cerradas siguen midiendo lo mismo, porque tienen el mismo contenido. No es un acordeón exclusivo: se pueden abrir las dos.
- **Apertura suave solo con CSS:** `interpolate-size: allow-keywords` y una transición de `block-size` en `::details-content` (280 ms, tanto al abrir como al cerrar). Es una mejora progresiva: donde no hay soporte, el `<details>` se abre al momento como siempre. Con movimiento reducido, también al momento.

## «Inspiraciones» con dos personas (6 de diciembre de 2026)

- **Solo Mario Alonso Puig y Yokoi Kenji,** como pidió el dueño. Se quitan los dos huecos vacíos, así que `/sobre-mi` ya no muestra ningún `[PENDIENTE]`. El componente sigue admitiendo de 1 a 4, y el test ya no exige exactamente 4.
- **Las frases van sin «»:** venían con comillas y la web ya las pone, así que el build habría fallado. El texto no se toca. La de Yokoi Kenji lleva «más» con tilde, que con el sentido de «pero» se escribe «mas»: queda como `[REVISAR]` para el dueño, porque la frase es suya y tiene que ser literal.
- **Fotos recortadas en cuadrado, centradas en la cara y en `.webp`** (`src/assets/inspiraciones/<id>.webp`): la de Mario Alonso Puig (2000 × 1334, de cuerpo entero en un teatro) a 400 px y la de Yokoi Kenji (700 × 350) a 300 px, sin el logo de «Smart Speakers» que tenía en una esquina. Astro las vuelve a optimizar al tamaño del avatar. Las originales se borraron después: ya no hacían falta. Los derechos de las fotos son cosa del dueño.

## Logos en el perfil de labs de /retos (6 de diciembre de 2026)

- **Los avatares son los logos que ha dado el dueño:** el de SSHinobi (`sshinobi-logo-avatar.png`, 400 × 400) y el de Hack The Box (`htb.webp`, 256 × 256), los dos convertidos a `.webp` de 384 px en `src/assets/retos/avatar.webp` y `hack-the-box.webp`. Astro los optimiza al tamaño del avatar (96 y 192 px).
- **El de SSHinobi lleva 16 px de margen negro** para que el texto no toque el borde del círculo. **Al de Hack The Box se le quita parte del margen** (recorte central de 200 px) para que el cubo y el nombre se vean más grandes dentro del círculo. No se toca nada más de los logos.
- El uso del logo de Hack The Box es decisión del dueño, que lo ha descargado y pedido ponerlo.

## Revisiones cerradas por el dueño (6 de diciembre de 2026)

El dueño da por cerradas estas revisiones. Se quitan sus comentarios `[REVISAR]` de `src/content/sobre-mi.ts` y sus pendientes de CLAUDE.md, para que ninguna revisión futura las vuelva a sacar:

- **Prácticas:** el texto de la revisión básica de la empresa de las prácticas se queda como está. Zanjado.
- **Enlace de la guía:** el enlace acortado `lnkd.in` funciona y lleva a la publicación, así que se queda.
- **Idiomas:** francés y euskera siguen como «básico-medio» por ahora.
- **Frase de Yokoi Kenji:** se queda tal como la puso el dueño, también «más» con tilde.
- **/retos:** el rango del perfil de labs sigue en inglés (`Apprentice`), sin `rangoClasico`. El perfil de CTF va aparte, con sus puntos. `publicar: true` se mantiene.
- **Enlace de Hack The Box en `site.ts`:** se quita `?utm_medium=copy_url`, un parámetro de seguimiento que no hace falta. El enlace lleva al mismo perfil.

## Puntos de la cabecera en pantallas anchas (rama `fix-puntos-cabecera`, 6 de diciembre de 2026)

- **Problema:** desde 90rem el fondo general pinta una rejilla de puntos fija (`body::before` en `global.css`), y `PageHeader.astro` dibujaba otra de 24 px en `.cabecera-pagina::before` que se mueve con la página. Al hacer scroll se cruzaban y parecía que los puntos se duplicaban.
- **Arreglo:** igual que en el Hero. Desde 90rem, `.cabecera-pagina::before` deja solo el halo cian y quita sus puntos. Por debajo de 90rem no cambia nada, porque ahí no hay fondo general.
- **Afecta a todas las páginas con `PageHeader`:** /contacto, /sobre-mi, /retos, /terminal y, cuando se publique, el blog. /terminal tenía el mismo problema y queda arreglada igual.
- **No hay más rejillas duplicadas.** Solo `global.css`, `Hero.astro` y `PageHeader.astro` dibujan puntos (`radial-gradient` de 1 px en 24 px). Los otros degradados (`Canal`, `Hablemos`, `Recorrido`) son halos o líneas. Las páginas legales (`LegalLayout`) y la 404 no dibujan fondo propio.
- **Comprobado** con capturas de antes y después a 390, 1280, 1439, 1440 y 1920 px, con scroll de 0, 300 y 900:
  - por debajo de 90rem y en /, las páginas legales y la 404, las capturas son iguales, salvo un ruido de 1/255 de las animaciones de scroll;
  - desde 1440 px solo cambia la zona de la cabecera.
- **Resultados:** `npm test` (92), build con la CSP comprobada, axe sin infracciones y Lighthouse 100 en las cuatro categorías en /, /sobre-mi, /contacto y /retos, en móvil, escritorio y 1920.

## Frase del día en todas las páginas (6 de diciembre de 2026)

- A petición del dueño, la barra de la frase del día sale en todas las páginas, igual que en el inicio. Se incluyen /terminal, las legales y la 404, que también usan `BaseLayout`.
- El componente pasa de `sections/inicio/` a `src/components/FraseDelDia.astro` y se pone una sola vez en `BaseLayout`, al principio del `<main>`. Los textos siguen en `src/content/inicio.ts` y `frases.json`.
- **Resultados:** `npm test` (92), build con la CSP comprobada, axe sin infracciones y Lighthouse 100 en las cuatro categorías en /, /sobre-mi, /contacto y /retos, en móvil, escritorio y 1920.

## Malla de los laterales (rama `malla-laterales`, 6 de diciembre de 2026)

Prueba visual en una rama aparte, revisada por el dueño y fusionada en `main` el 6 de diciembre de 2026.

- **Desde 100rem (1600 px), no desde 90rem.** Medido en el navegador con barra de scroll: el hueco fuera del contenedor (76rem) es de 24,5 px por lado a 1280 px, 104,5 px a 1440 px y 344,5 px a 1920 px. Además hay que dejar libres las etiquetas mono del margen (unos 3rem desde la línea guía). A 1440 px quedarían unos 40 px de malla, que no da para nada; a 1600 px quedan 144 px por lado.
- **Puerta pequeña y lienzo aparte.** `iniciar.ts` (unos 400 bytes) solo comprueba `matchMedia` y carga `lienzo.ts` (unos 4 KB comprimido) si toca. Va dentro del script de `Header.astro`, que ya carga cada página: como componente propio añadía una petición más y Vite sacaba `preload-helper` a otro archivo.
- **Sin `round()` en el CSS.** Se usó `width: round(down, …, 1px)` para que el lienzo midiera píxeles enteros, pero con ese bloque Lighthouse móvil subía el primer pintado simulado de 1,23 s a 1,38 s (rendimiento 99). Se comprobó aislándolo: con el CSS de la rama en el build de `main` bajaba a 99, y quitando solo ese bloque volvía a 100. La nitidez la da `devicePixelContentBoxSize`.
- **Solo se resaltan los nodos con herramienta.** Los demás forman la red; resaltar un punto sin nombre no aporta nada.
- **Colina con elevación y atracción.** La «elevación» (de 0 a 1, máxima bajo el cursor) aumenta el brillo y el tamaño del nodo; además los nodos se acercan al cursor una fracción de la distancia (`atraccion`), con caída `(1 − (d/r)²)²`, que llega a cero en el borde sin escalón. Así la red se curva hacia el cursor «como si quisiera atraparlo».
- **Muelle con amortiguamiento crítico** (amortiguación = 2·√rigidez): llega sin rebotar ni temblar. Más rígido con el cursor dentro y más blando al volver, para que la vuelta sea lenta. Paso fijo de 1/120 s, para que no dependa de la velocidad de los fotogramas.
- **Al cambiar el tamaño de la ventana se conserva el estado** de los muelles y el último cursor, para que no parpadee.
- **Las líneas se cortan antes de llegar a los iconos**, en lugar de tapar la red con un disco del color del fondo (se vería sobre la rejilla de puntos).
- **Herramientas repartidas alternando** entre izquierda y derecha. Las 5 por confirmar (Kali Linux, Linux, Windows, máquina virtual, servidor casero) están comentadas en `src/content/herramientas.ts` con `[DECIDIR]`.
- **Iconos propios y genéricos:** Burp Suite y Nmap con «red», John the Ripper con «terminal», Python con «código», OSINT con «lupa», Forense con «disco» y Reversing con «engranaje». Se dibujaron también portátil, servidor y máquina virtual para las pendientes.

### Ideas tomadas y de dónde

No se ha copiado código ni instalado nada; solo ideas, reescritas a nuestra manera:

- Red de nodos que reacciona al cursor dentro de un radio y une vecinos cercanos: el patrón habitual de los fondos «constelación» en canvas, por ejemplo [este artículo de DEV Community](https://dev.to/rgerjeki/a-cursor-reactive-constellation-background-in-plain-canvas-3e1e) y [esta demo de CodePen](https://codepen.io/mavrK/pen/WMgvRN). Aquí, en cambio, los nodos no se mueven solos (reposo = consumo cero), se acercan al cursor en vez de huir y las aristas se calculan una vez (vecinos más cercanos), no en cada fotograma.
- Muelle amortiguado con Euler semiimplícito (primero velocidad, luego posición), paso fijo y amortiguamiento crítico 2·√k: [apuntes de simulación física del MIT](https://web.mit.edu/1.124/LectureNotes/simulation.html) y [este artículo sobre animaciones con muelles](https://dev.to/hexshift/how-to-create-physics-based-spring-animations-with-custom-damping-in-javascript-1e08).
- Lienzo nítido en pantallas de alta densidad (tamaño interno × `devicePixelRatio`): [MDN, Optimizing canvas](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas), [MDN, devicePixelRatio](https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio) y [web.dev, High DPI Canvas](https://web.dev/articles/canvas-hidipi). Lo del medio píxel en líneas de 1 px: [Konva, Canvas Blurry](https://konvajs.org/docs/posts/Canvas_Blurry.html). Como aquí las líneas son diagonales, el medio píxel no aplica; lo que importa es que el lienzo no se reescale, de ahí `devicePixelContentBoxSize`.

### Segunda vuelta: más nodos y paralaje

- **Baldosa periódica en lugar de nodos sueltos.** Cuadrícula con un nodo por celda (posición al azar con semilla dentro de la celda) y distancias periódicas en vertical: el nodo de abajo se une con los de arriba de la siguiente copia. Un test compara las aristas con las de la red repetida tres veces calculadas por fuerza bruta, y otro recorre la baldosa cada 2 px para comprobar que ninguna altura queda sin cruzar.
- **Vecinos más cercanos y, además, el más cercano de la fila siguiente.** Solo con los 2 (o 3) más cercanos, la red se partía en grupos: entre el 2 % y el 21 % de las líneas horizontales no las cruzaba ninguna arista, sobre todo en el lateral estrecho, y se veían como cortes. Con el enlace a la fila siguiente no queda ninguna. Grado medio: 2,9 líneas por nodo a 1920 px y 3,3 a 1600 px.
- **Densidad de 16 nodos por cada 100 000 px²**, no un número fijo: 60 nodos por lado a 1920 × 1080 (unos 45 a la vista) y 24 a 1600 × 900. Celdas de unos 88 × 71 px a 1920 y de 52 × 120 px a 1600, donde se fuerzan 2 columnas para que sea una red y no una cadena; el área por nodo es la misma.
- **Baldosa de al menos 1200 px y más alta que la ventana más 2 × 160 px**, para que un nodo nunca salga dos veces en pantalla y la física de cada nodo sea una sola.
- **Factor de paralaje 0,35** (`FACTOR_PARALAJE`). El desplazamiento usa módulo sobre el alto de la baldosa; la «vuelta» de cada nodo pasa siempre fuera de la pantalla (lo comprueba un test, píxel a píxel de scroll, durante 8000 px).
- **Una sola capa.** Se probaron dos (lejana: factor 0,2, densidad 12, mitad de opacidad y puntos al 75 %; cercana: factor 0,4, densidad 12). En movimiento da algo de profundidad, pero quieta parecen dos redes enredadas, el brillo añadido sube de +0,17 a +0,26 sobre 255 y la CPU durante el scroll de 7,5 % a 8,3 %. Queda preparado en `CAPAS` por si se quiere volver a probar.
- **Puntos anónimos más pequeños** (radio 1,2 px en lugar de 1,5) y las mismas opacidades de reposo (7 %, 18 % y 16 %). Brillo medio que añade la malla al margen: +0,17/255 a 1920 px (antes +0,11) y +0,20 a 1600 px (antes +0,19). No hace falta bajar nada.
- **Solo se procesa lo necesario.** El estado animado (muelles) solo existe para los nodos que se mueven o están cerca del cursor (`celdasCerca`, con la cuadrícula). Se dibujan solo las aristas y los nodos visibles. El bucle sigue mientras haya scroll o movimiento y se para al quedar todo quieto.
- **El resalte usa `nodoMasCercanoBaldosa`** (posición de reposo y distancia periódica), la misma función que prueban los tests, y se recalcula en cada fotograma de scroll aunque el ratón no se mueva.
- **El tamaño físico del lienzo se comprueba antes de usarlo.** Con un devicePixelRatio emulado de 1,25, `devicePixelContentBoxSize` devolvía el tamaño CSS (305 px en lugar de 381) y el lienzo se pintaba a baja resolución. Ahora solo se acepta si cuadra con ancho × devicePixelRatio (±1,5 px); si no, o si el navegador no lo da (Firefox, Safari), se usa ancho × devicePixelRatio. Comprobado a mano con DPR 1,25, 1,5 y 3, con y sin la propiedad (quitándola del navegador), y con tests de `tamanoInterno`.
- **Un fotograma largo (110–150 ms) a 1600 px** salía solo en la primera página de un navegador recién abierto y sin tareas JS largas; al repetir la prueba no aparece. Parece el coste de la primera vez que se dibuja el halo con el renderizado por software del modo sin ventana. No se ha tocado nada por ello.
- **Navegadores probados:** Microsoft Edge 158 (Chromium) sin ventana con puppeteer, y el navegador del panel de la app (Chromium). No hay Firefox ni Chrome instalados; el camino de Firefox y Safari (sin `devicePixelContentBoxSize`) se ha simulado quitando la propiedad en Edge.

### Tercera vuelta: paralaje más lento y con inercia

- **Factor 0,2** (antes 0,35). Se compararon 0,18, 0,20 y 0,22 con números, no a ojo: el navegador sin ventana no sirve para juzgar la sensación. Por cada paso de rueda (100 px) la red se mueve 18, 20 o 22 px, y en todo `/sobre-mi` (unos 4300 px de scroll), unos 770, 850 o 940 px, menos de una baldosa. Las diferencias entre los tres son pequeñas. Se queda 0,2, en el medio y fácil de recordar. Para cambiarlo, `FACTOR_PARALAJE`. El CPU no depende del factor. El dueño lo ajusta a su gusto en un navegador de verdad.
- **Inercia con amortiguación exponencial**, `amortiguar` en `src/lib/malla.ts`: `actual + (objetivo − actual) · (1 − e^(−dt/τ))`. Se eligió frente a un muelle porque no puede pasarse ni rebotar. No depende de los fotogramas por segundo: un paso de 2·dt da lo mismo que dos de dt. Lo comprueba un test a 30, 60, 144 y 240 fps y con pasos irregulares, junto con que converge y no se pasa, también con pasos enormes.
- **τ = 0,38 s** (`TAU_PARALAJE`), hacia la mitad del rango pedido de 300–450 ms: llega al 95 % en 1,1 s. Tampoco se ha juzgado a ojo. Si se nota pegada, súbelo hacia 0,45; si se queda demasiado atrás, bájalo hacia 0,3.
- **Lo que se suaviza es el scroll sin envolver**, y después se aplican el factor y el módulo. Así no hay saltos en el empalme de la baldosa, aunque la posición suavizada lo cruce.
- **Umbral de parada: 0,2 px de pantalla** (`UMBRAL_PARALAJE`). Con 0,05 px la cola duraría ln 4 · τ ≈ 0,5 s más, pintando cambios invisibles. Tras un scroll muy rápido, la red se asienta en unos 2,6 s y después hay 0 fotogramas.
- **Resalte y ratón con la posición suavizada.** Comprobado con el cursor sobre una herramienta a scroll 0, 600 y 1500: el halo sale a menos de 1 px del nodo calculado con `scrollY × 0,2`. Mientras la red se asienta tras tres saltos de rueda, en ninguna de las 36 capturas aparece un halo lejos del cursor.
- **Medidas** (scroll largo de unos 7 s): CPU 6,4 % a 1600 px y 7,2 % a 1920 px, algo menos que con 0,35 sin inercia. Sin fotogramas perdidos a 1920 px. A 1600 px sigue el fotograma largo de la primera página de un navegador recién abierto, que también sale sin inercia y no al repetir. En reposo, 0 % de CPU y 0 fotogramas. Con movimiento reducido, en el terminal y en `/terminal`, 0 fotogramas.

## Medición propia, sin cookies ni terceros (8 de diciembre de 2026)

- **Decisión del dueño:** la web podrá medir visitas, pero solo con medición propia, en el propio dominio, sin cookies ni almacenamiento en el navegador, sin terceros y sin guardar la IP ni identificadores. Se descartan Google Analytics (cookies, aviso obligatorio y transferencias a EE. UU.) y los scripts de Cloudflare Web Analytics, Plausible, Umami y similares (terceros y cambios en la CSP).
- **Todavía no está implementada.** De momento solo cambian las reglas: CLAUDE.md, la R12 de `SEGURIDAD.md` con los requisitos técnicos y `src/config/medicion.ts` con `activa: false`.
- **La política de privacidad no cambia mientras no se mida nada**, para no afirmar algo que no es verdad. El apartado de medición ya está escrito en `/privacidad` y solo se muestra con `activa: true`, con un `[PENDIENTE]` para la base jurídica, el plazo de conservación y el proveedor, que revisará el gestor.
- **Sin aviso de cookies:** el artículo 22.2 de la LSSI exige consentimiento para guardar o leer información en el dispositivo. Sin cookies ni almacenamiento local, no aplica. El RGPD sí, si se tratan datos personales: por eso no se guarda la IP.
