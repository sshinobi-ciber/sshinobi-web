# CLAUDE.md — sshinobi.com

Reglas para cualquiera (persona o IA) que trabaje en este repositorio. Si algo de aquí choca con una petición, se pregunta antes de actuar.

## Identidad

- Marca: **SSHinobi** (Ángel Ochoa Castro), estudiante de 4º del grado en Ciberseguridad (UNIR), de Pamplona.
- La web es un **portal de marca profesional**, no el catálogo de un servicio concreto. No se le pone nombre de servicio.
- Qué hago: ciberseguridad preventiva y cercana para **autónomos y pymes**. Hacer ver el problema real y, caso por caso, aplicar políticas y contramedidas, una revisión básica pero útil, guía ante incidentes, concienciación y, si no hay web, hacerla estática y segura.
- Qué **no** hago: SOC, monitorización 24/7 ni análisis forense. No se insinúa en ningún texto. Mencionar forense o reversing como **práctica en retos CTF** sí se permite (decidido), siempre dejando claro que no es un servicio.
- No se usa la palabra "consultoría".
- Zona: **solo presencial en Pamplona y Navarra**. No se menciona el trabajo en remoto.
- En los textos visibles, Pamplona y Navarra salen solo en la etiqueta pequeña sobre el título de la portada, en la sección de zona de `/contacto` y en el pie. Para SEO se mantienen en el `title`, la meta description, el JSON-LD y la imagen para compartir.

## Regla de honestidad (la más importante)

- Nunca se afirma nada que no sea verdad.
- Nada de testimonios, logos de clientes, cifras, casos de éxito ni certificaciones inventadas.
- Es preferible dejar un hueco marcado (`[PENDIENTE]`) a escribir un dato falso.

## Formación y credibilidad (redacción exacta)

- Redacciones permitidas:
  - «formación y práctica en ISO 27001, SGSI y protección de datos (RGPD) durante el grado de Ciberseguridad», con tareas y trabajos prácticos;
  - «ISO/IEC 27001, SGSI y protección de datos (RGPD), estudiados y practicados en el grado. Todavía sin certificaciones oficiales.» (la usa `/sobre-mi`).
- Todavía **no hay certificación oficial**.
- Términos **prohibidos** para describirme: «certificado», «experto», «auditor», «años de experiencia en SGSI» y cualquier otro de ese estilo.

## Precios y pagos

- La web no muestra precios, la palabra «gratis», tarifas ni condiciones de pago.
- Los botones de contacto usan textos como «Cuéntame tu caso» o «Hablemos».

## Tono

- Directo, claro y humano, sin jerga innecesaria y **sin vender miedo**.
- Español de España, tuteando al lector y en **primera persona del singular** (decidido: no se menciona ningún «equipo»).
- Cercanía frente a lo estándar del sector: si algo va mal, sabes a quién llamar.

## Marcas de contenido

- `[PROVISIONAL]`: texto que se cambiará. Vive en `src/content/`, nunca escrito directamente en los componentes.
- `[DECIDIR]`: decisión abierta del dueño de la marca.
- `[PENDIENTE]`: dato que falta (por ejemplo, fiscal o legal). Se toma de `src/config/` y se muestra tal cual.
- `[REVISAR]`: texto o dato que ha dado el dueño y que tiene que revisar él. Va en un comentario de `src/content/`, no en la web.
- El build busca las marcas en el HTML generado (`src/integraciones/comprobar-marcas.ts`, reglas en `src/lib/comprobar-marcas.ts`): falla si una página muestra `[REVISAR]`, `[PROVISIONAL]`, `[AÑOS]` o `[DECIDIR]`, y con `[PENDIENTE]` solo avisa. Las marcas de los comentarios no llegan al HTML.
- `**negrita**`: en los textos de `src/content/sobre-mi.ts` se marca así y se pinta con `<strong>` (`src/lib/negritas.ts`, sin `set:html`). Solo en lo clave. Una negrita sin cerrar hace fallar los tests y el build.

## Estética

- Estilo «Cercano oscuro» con detalles de «Consola sobria»: aire, esquinas de unos 12px, bordes de 1px y micro-etiquetas en fuente mono (`// 01 · situación`).
- La separación vertical entre bloques de todas las páginas sale de un solo token, `--e-seccion` (`tokens.css`): unos 49 px en móvil y 82 px a 1280 px, con un tope de 88 px.
- Paleta (tokens en `src/styles/tokens.css`):
  - fondo `#0E1013`
  - superficie `#161A1F`
  - borde `#242A31`
  - texto `#ECEFF2`
  - texto secundario `#A3ADB8`
  - acento cian `#4CD4E3`
- Prohibido el cliché hacker: nada de lluvia de código, verde Matrix, calaveras ni capuchas.
- Tipografía autoalojada: **Inter** (variable) para el texto y **JetBrains Mono** para los detalles técnicos.
- El logo es un placeholder SVG en `src/assets/logo.svg` y se puede sustituir.
- En pantallas anchas (≥ 90rem), solo con CSS en `global.css`: rejilla de puntos tenue, resplandor cian, líneas guía verticales y etiquetas mono en los márgenes (`// sshinobi` y `// ciberseguridad`), ocultas a lectores de pantalla. No afecta a móvil.
- Malla de los laterales (desde 100rem y solo con ratón; no en `/terminal`): red de nodos muy tenue en dos `<canvas>` decorativos (`aria-hidden`, sin eventos).
  - Lógica pura en `src/lib/malla.ts` (con tests), dibujo en `src/scripts/malla/lienzo.ts`, iconos propios en `src/lib/malla-iconos.ts` y herramientas en `src/content/herramientas.ts` (solo las confirmadas; las demás, comentadas con `[DECIDIR]`). Ningún logotipo de marca.
  - Baldosa periódica con densidad de 16 nodos por 100 000 px², paralaje `FACTOR_PARALAJE` 0,2 con inercia `TAU_PARALAJE` 0,38 s. El ratón eleva los nodos cercanos y resalta en cian la herramienta más cercana con su nombre.
  - El bucle solo corre mientras hay scroll, asentamiento o movimiento: en reposo, cero consumo. Con `prefers-reduced-motion`, red quieta. Opacidades en reposo: 7 %, 18 % y 16 %. Detalles y medidas en el README y en `DECISIONES.md`.
- Imagen para compartir (`public/og-image.png`, 1200×630) e iconos se regeneran con `npm run og` y `npm run iconos`; no se editan a mano.

## Restricciones técnicas (innegociables)

- Astro con sitio 100 % estático, TypeScript `strictest` y CSS propio, sin frameworks CSS pesados.
- Despliegue en Cloudflare Workers (solo archivos estáticos, `wrangler.jsonc`) desde GitHub. **No se hace push ni despliegue sin que el dueño lo pida.**
  - Tests: `npm test` (`node --test`, sin dependencias). Cubren la lógica pura de `src/lib/` (terminal, blog, menú, sitemap, retos, malla y comprobación de la CSP) y las validaciones. Los módulos probados importan con extensión `.ts` y los JSON con `with { type: 'json' }`.
  - Build: `npm run build` (incluye `astro check`). Despliegue: `npx wrangler deploy`. Node 24 (`.node-version`).
  - `wrangler` va fijado a una versión exacta (ahora 4.171.0). Se actualiza a mano o con el PR de Dependabot, después de pasar `npm audit`, el build y `wrangler dev`.
  - GitHub Actions (`.github/workflows/comprobar.yml`) comprueba tipos, tests y build en cada push, con acciones fijadas por hash y sin secretos.
  - Dependabot (`.github/dependabot.yml`) propone cada lunes las actualizaciones de npm y de las acciones, con 7 días de espera para las versiones nuevas. Ningún PR se fusiona sin revisarlo.
- Cero trackers, analítica de terceros, scripts de terceros, CDNs y fuentes externas. Sin cookies.
- Medición: solo **propia** (decidido), en el propio dominio, sin cookies ni almacenamiento en el navegador, sin terceros, sin guardar la IP ni identificadores y solo con datos agregados (página, procedencia, país, tipo de dispositivo y navegador, y eventos de una lista cerrada). Todavía no está implementada: `src/config/medicion.ts` (`activa: false`). Al activarla, la política de privacidad muestra su apartado. Requisitos técnicos en `SEGURIDAD.md` (R12).
- CSP estricta sin `'unsafe-inline'`:
  - no se usan `<style>` ni `<script>` ejecutables dentro del HTML, ni atributos `style=""` u `on*=""`;
  - el JS va en `src/scripts/` o en `<script>` procesados por Astro, que salen a un archivo propio;
  - la configuración de Astro fuerza CSS y JS externos;
  - **el build falla** si `dist/` incumple esto (`src/integraciones/comprobar-csp.ts`, reglas en `src/lib/comprobar-csp.ts`). Solo se permiten `<script>` sin `src` de datos (`application/json` y `application/ld+json`). No se desactiva la comprobación para que pase el build: se corrige el HTML.
- `connect-src` es `'self'` (decidido: con `'none'`, Lighthouse no puede descargar `robots.txt` y baja el SEO a 92) y `manifest-src` es `'none'`. La web no hace peticiones desde JS ni tiene manifiesto. Si algún día hace falta otro origen (por ejemplo, un formulario con `fetch`), se añade solo ese origen exacto.
- Las cabeceras de seguridad están en `public/_headers` y su explicación en el README.
- Accesibilidad:
  - diseño mobile-first;
  - contraste AA;
  - todo usable con teclado y con el foco visible;
  - se respeta `prefers-reduced-motion`;
  - HTML semántico.
- Objetivo de Lighthouse: 95 o más en las 4 categorías.
- SEO:
  - `title` y `description` únicos en cada página;
  - Open Graph;
  - sitemap y `robots.txt`;
  - JSON-LD de Person y Organization con `areaServed` Pamplona/Navarra y **sin dirección postal**;
  - todo en español.
- Ningún secreto en el repositorio.

## Configuración centralizada

- `src/config/site.ts`: nombre, titular, zona, URL, navegación y perfiles (GitHub y Hack The Box, que solo se muestran si tienen valor).
- `src/config/contacto.ts`: canal de contacto activo (`placeholder` | `email` | `formulario` | `enlace`). Cambiar de canal **no** debe exigir tocar componentes.
- `src/config/legal.ts`: datos del titular para las páginas legales. Si un valor es `null`, se muestra `[PENDIENTE]`.
- `src/config/seguridad.ts`: contacto de `/.well-known/security.txt`. Mientras sea `null`, el archivo no se publica en el build de Cloudflare.
- `src/config/medicion.ts`: medición propia. Mientras `activa` sea `false`, no se mide nada y `/privacidad` dice que no hay analítica.
- `src/content/`: un archivo de textos por página (`inicio.ts`, `sobre-mi.ts`, `contacto.ts`, `retos.ts`, `terminal.ts`, `blog.ts`, `no-encontrada.ts`) y `frases.json`.
- `src/content/blog/*.md`: entradas del blog (colección de Astro, esquema en `src/content.config.ts`).
- `src/content/retos.json`: cifras de Hack The Box, editadas a mano. Se leen solo a través de `src/lib/retos.ts`, que las valida (esquema en `retos.schema.json`).

## Páginas

- Todas las páginas: frase del día (barra fina bajo la cabecera, `src/components/FraseDelDia.astro`, puesta en `BaseLayout`).
- `/`: hero, situaciones, cómo trabajo y bloque corto «Hablemos» que enlaza a `/contacto`.
- `/sobre-mi`: presentación contada por etapas. Los textos están en `src/content/sobre-mi.ts` y la lógica en `src/lib/sobre-mi.ts`, con tests.
  - Cabecera «Soy Ángel Ochoa y esto es SSHinobi.», con foto opcional (`src/assets/foto.jpg`; si no existe, no se pinta nada).
  - «Mi recorrido»: 5 etapas en una línea vertical (`<ol>`). Cada una lleva etiqueta `// 0N · etapa`, años, título, texto y, opcionalmente, enlace, tarjetas y cierre. `solapaConAnterior` añade la etiqueta «// en paralelo con la etapa N» bajo los años (2 y 3 se solapan en 2023).
  - Efecto de scroll solo con CSS (`animation-timeline: view()`) como mejora progresiva: los años, el título y la etiqueta del solape entran deslizándose sin bajar la opacidad y se desvanecen al salir por arriba. La línea se rellena hasta el centro de la pantalla y los nodos se encienden al llegar al centro, los dos con el mismo color opaco (`--c-linea`). El halo marca la etapa actual: se apaga cuando el nodo siguiente llega al centro o cuando el propio nodo sube hacia el borde de arriba (en las etapas largas), y nunca brillan dos a la vez. Entre etapas hay un separador corto. Con `prefers-reduced-motion` o sin soporte, todo se ve estático, con la línea completa y los nodos encendidos. Se escriben propiedades sueltas, no el atajo `animation`, porque el minificador lo rompe; se comprueba siempre con el build.
  - «Lo que sé hacer», «Inspiraciones», «Fuera del teclado» y el código de honor.
  - «Inspiraciones»: hueco para 4 personas, cada una con avatar redondo (`src/assets/inspiraciones/<id>.*`; sin foto, sus iniciales), nombre y una frase. Solo frases reales y literales: si falta, `[PENDIENTE]`. En el terminal, `inspiraciones.txt` solo con las completas.
  - «Dónde practico» agrupa la tarjeta de retos (solo si `publicar` es `true`) y los perfiles con URL. Si no hay ninguna de las dos cosas, no aparece.
  - Cierre «Cuéntame tu caso» hacia `/contacto`.
  - No se inventan datos, fechas ni cifras de la historia. No se menciona el COVID ni el nombre del restaurante de Irlanda.
- `/contacto`: canal configurable, qué contarme, qué pasa después y zona (Pamplona y Navarra, presencial).
- Las tarjetas de situación llevan a `/contacto?situacion=<id>`; el id se valida contra la lista cerrada de `inicio.ts`.
- `/retos`: estadísticas de Hack The Box (perfil de labs, máquinas por dificultad, challenges por categoría, perfil de CTF, eventos CTF, fecha de actualización y enlace al perfil oficial).
  - Perfil de labs: «<usuario> · Hack The Box» (misma letra y negrita) entre dos avatares redondos opcionales, `src/assets/retos/avatar.*` y `src/assets/retos/hack-the-box.*` (sin foto, las iniciales y «HTB»), y una ficha compacta. Lo principal es el sistema de XP (`rango` y `nivel`). `rangoClasico` es opcional: si tiene valor, sale en pequeño como «Rango clásico».
  - «En números» lleva solo máquinas y challenges. Los puntos de CTF están en el perfil de CTF.
  - Las cajas de cifras miden lo mismo, con el contenido centrado; de 1 a 8 se reparten solas (`columnasMural`). Al abrir un desglose solo crece su caja, con una apertura suave solo con CSS (`::details-content`). Los totales tienen recuento animado (`Contador.astro`): CSS con `@property` y un script propio que solo pone clases. El número real está siempre en el HTML y, sin soporte o con movimiento reducido, se ve el valor final.
  - El perfil de CTF es otro perfil de HTB con sus propias resoluciones (`perfilCtf`: pwns, puntos y CTF totales, categoría más resuelta y las 3 más jugadas). Sus cifras se copian tal cual, no se calculan. Los eventos no llevan puntos.
  - **Solo cifras y nombres**: nunca pasos, pistas ni resoluciones de contenido activo.
  - `null` se muestra como `[PENDIENTE]`; un total solo se calcula si todos sus datos existen. No se inventan cifras.
  - Mientras `"publicar": false`, lleva `noindex` y no aparece en el menú, el sitemap ni `/sobre-mi` (tarjeta y botón).
  - La sincronización automática está preparada (el JSON es la única fuente) pero no implementada.
- `/blog`, `/blog/<slug>` y `/blog/rss.xml`: blog en Markdown.
  - Solo existen si hay al menos una entrada publicada (`draft: false`); entonces aparece también en el menú, el pie, el sitemap y la carpeta `blog/` del terminal.
  - En producción los borradores no generan nada. En `npm run dev` se pueden revisar (con `noindex`), sin enlaces.
  - Resaltado de código con Prism (clases), nunca Shiki (usa `style=""`).
  - **Nunca soluciones, pasos ni pistas de contenido activo de Hack The Box.**
  - Las entradas siguen las mismas reglas de honestidad y tono. No se publica ninguna entrada sin que lo pida el dueño.
- Menú: Inicio, Sobre mí, Retos (solo si está publicada), Blog (solo si hay entradas publicadas), Contacto (en `site.ts`, filtrado en `src/lib/navegacion.ts`). No existe `/como-trabajo`.

## Modo terminal (fase 2)

- Es opcional: la web normal es la experiencia por defecto y todo funciona sin JavaScript.
- Entradas:
  - el interruptor «Modo terminal» de la cabecera, que es un enlace a `/terminal` y, con JS, abre un `<dialog>` sobre la página actual;
  - la ruta `/terminal` (indexable, con su propio `title` y `description`, fuera del sitemap). Sin JS muestra un aviso con enlace a la web normal.
- Salidas: `exit`, Esc y el botón «Volver a la web».
- Terminal «de verdad»: la información se descubre con `ls`, `cd` y `cat`, no con comandos informativos. No se añaden comandos que muestren contenido (nada de `contacto`, `situaciones` o `frase`): el contenido va en archivos.
- Comandos: solo la lista cerrada `COMANDOS` de `src/content/terminal.ts` (`help`, `ls`, `cd`, `pwd`, `cat`, `open`, `echo`, `whoami`, `id`, `hostname`, `uname`, `history`, `clear`, `date`, `exit`). `whoami` solo devuelve «invitado»; `id`, `hostname` y `uname` dan datos ficticios (`sistema` en `terminal.ts`); `echo` solo devuelve el texto y rechaza `>`.
- Huevos de pascua: lista `huevos` de `terminal.ts` (patrón de comando → respuesta, una línea cada uno). Gana el patrón más largo y tienen prioridad sobre los comandos, así que un patrón nunca es un comando suelto. Solo mensajes: no ejecutan nada ni explican ataques reales. Originales y sin contenido de terceros.
- Argumentos: se validan contra listas cerradas (árbol ficticio, páginas publicadas, opciones de `uname`).
- El sistema de archivos es ficticio, de solo lectura y se genera desde `src/content/`. **Nunca se duplican textos** ni se mete contenido que la web no muestre: `retos/` solo existe si `publicar` es `true`, `blog/` solo si hay entradas publicadas (solo la ficha, que llega en un bloque JSON validado), y no entran datos legales.
- Seguridad (innegociable):
  - salida solo con `textContent` o nodos creados con `createElement`;
  - sin `innerHTML`, `eval` ni `new Function`;
  - ninguna URL construida con texto del usuario;
  - sin red, sin cookies y sin `localStorage` (decidido: no se guarda ninguna preferencia).
- Carga diferida: las páginas normales solo cargan `src/scripts/terminal/abrir.ts`. La consola y su CSS se cargan al abrir; el CSS con `?url`, nunca con un import normal desde un script.
- Accesibilidad:
  - salida con `role="log"`;
  - foco al campo al entrar (a la salida en táctil) y de vuelta al interruptor al salir;
  - Tab solo autocompleta si hay algo que completar;
  - botones táctiles de 44 px como mínimo;
  - sin animaciones.
- La lógica pura está en `src/lib/terminal/`, con imports `.ts` explícitos para que `npm test` la cargue. Los tests están en `tests/terminal/`.

## Páginas legales

- `/aviso-legal` y `/privacidad` tienen la estructura habitual y llevan `noindex` hasta que estén completas.
- No se inventan datos fiscales ni se redacta texto legal como si fuera definitivo. Las revisa un gestor antes de publicar.

## Fuera de alcance en la fase 1 (estructura preparada)

Medición propia (decidida, sin implementar), mascota o minijuego, talleres y bot de contacto. (El modo terminal y el blog ya están hechos: ver arriba.)

- Una sección nueva = un componente en `src/components/sections/<página>/`, sus textos en `src/content/<página>.ts` y, si es una página, su entrada en la navegación de `site.ts`.
- No se publican rutas vacías.

## Estado actual (6 de diciembre de 2026)

Todo está fusionado en `main` y subido a GitHub, también los ajustes visuales (separaciones, línea de `/sobre-mi`, cifras y perfil de `/retos`, y comprobación de marcas en el build).

Hecho:

- Fase 1: portada, `/sobre-mi`, `/contacto`, páginas legales (con `noindex`), 404 propia (sin canonical), favicon, imagen para compartir, `security.txt`, fondo de pantallas anchas, workflow de GitHub Actions y configuración de Workers.
- Modo terminal (`/terminal` y diálogo desde la cabecera), «de verdad»: contenido en archivos, `echo`, `id`, `hostname`, `uname` y huevos de pascua dirigidos por datos.
- Blog en Markdown (`/blog`, `/blog/<slug>`, RSS), oculto mientras no haya entradas publicadas. Solo hay una entrada de ejemplo en borrador.
- `/sobre-mi` por etapas, con la animación de scroll, «Inspiraciones» (Mario Alonso Puig y Yokoi Kenji, con sus fotos; hueco para 4) y la carpeta `sobre-mi/` del terminal: `recorrido.txt`, `lo-que-se-hacer.txt`, `inspiraciones.txt` (solo con las completas), `fuera-del-teclado.txt`, `codigo-de-honor.txt` y `perfiles.txt`.
- `/retos` **publicada** (`publicar: true`) con los datos reales de Hack The Box: perfil de labs (con el logo de SSHinobi y el de Hack The Box como avatares), máquinas, challenges, perfil de CTF y eventos. Los puntos de CTF solo salen en el perfil de CTF, que no enlaza a HTB porque no se puede compartir.
- Perfiles de GitHub y Hack The Box en `site.ts`.
- Frase del día en todas las páginas (en `BaseLayout`) y sin puntos duplicados en las cabeceras de pantallas anchas.
- Malla de los laterales con paralaje e inercia (desde 1600 px y con ratón).
- 107 tests de la lógica pura con `node --test`.
- `SEGURIDAD.md`: auditoría de seguridad (cero peticiones externas). Resueltos:
  - R1: `wrangler` 4.171.0, `npm audit` con 0 vulnerabilidades;
  - R2: comprobación de la CSP en el build;
  - R3: `manifest-src` a `'none'` y `connect-src` a `'self'` (primero fue `'none'`; se reabrió al propio dominio por Lighthouse);
  - R8: Dependabot.
- `DECISIONES.md`: decisiones tomadas sin supervisión, con su motivo.
- Lighthouse 12.8.2 y axe-core 4.14.1, en móvil y escritorio (medido de nuevo tras los ajustes visuales):
  - 100 en las cuatro categorías en `/`, `/sobre-mi`, `/contacto` y `/retos`; `/terminal` da 99 en rendimiento en móvil (conocido);
  - axe sin infracciones, también con el terminal abierto.

Falta, a cargo del dueño:

- `[PENDIENTE]` Comprobar en GitHub que el workflow pasa en `main` y confirmar si Cloudflare despliega desde `main`.
- `[PENDIENTE]` Mantener al día `src/content/retos.json` (números sin comillas y fechas `AAAA-MM-DD`; si no, falla el build).
- `[PENDIENTE]` Correo profesional en `src/config/seguridad.ts` (hasta entonces `security.txt` no se despliega).
- `[DECIDIR]` Canal de contacto en `src/config/contacto.ts` (ahora `placeholder`).
- `[PENDIENTE]` Datos de `src/config/legal.ts`, revisión del gestor y después `indexable: true`.
- `[PROVISIONAL]` Textos de `src/content/blog.ts` y la entrada de ejemplo `src/content/blog/copias-de-seguridad-3-2-1.md` (borrador). Escribir y publicar entradas es cosa del dueño.
- `[PROVISIONAL]` Todos los textos de `src/content/`, incluidos los del modo terminal (bienvenida, ayuda, datos ficticios de `sistema` y huevos de pascua).
- `[DECIDIR]` Propuestas pendientes de `SEGURIDAD.md`:
  - R4: Trusted Types;
  - R5: `form-action` cuando haya formulario;
  - R6: HSTS `preload`;
  - R7: correo de `security.txt`;
  - R9–R11: configuración de Cloudflare, DNS y correo.
- `[PENDIENTE]` Activar en GitHub *Dependabot alerts* y *security updates*.

## Git

- Commits pequeños, uno por cambio lógico.
- Mensajes en español, en infinitivo y en una sola línea de menos de 70 caracteres, sin punto final. Ejemplo: «Crear sección de situaciones».
- Sin prefijos (`feat:`), emojis, cuerpo ni adjetivos grandilocuentes.
- No se cambia la configuración de git. No se hace push sin que se pida.
