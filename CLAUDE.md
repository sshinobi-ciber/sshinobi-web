# CLAUDE.md — sshinobi.com

Reglas para cualquiera (persona o IA) que trabaje en este repositorio. Si algo de aquí choca con una petición, se pregunta antes de actuar.

## Identidad

- Marca: **SSHinobi** (Ángel Ochoa Castro), estudiante de 4º del grado en Ciberseguridad (UNIR), de Pamplona.
- La web es un **portal de marca profesional**, no el catálogo de un servicio concreto. No se le pone nombre de servicio.
- Qué hago: ciberseguridad preventiva y cercana para **autónomos y pymes**. Hacer ver el problema real y, caso por caso, aplicar políticas y contramedidas, una revisión básica pero útil, guía ante incidentes, concienciación y, si no hay web, hacerla estática y segura.
- Qué **no** hago: SOC, monitorización 24/7 ni análisis forense. No se insinúa en ningún texto.
- No se usa la palabra "consultoría".
- Zona: **solo presencial en Pamplona y Navarra**. No se menciona el trabajo en remoto.

## Regla de honestidad (la más importante)

- Nunca se afirma nada que no sea verdad.
- Nada de testimonios, logos de clientes, cifras, casos de éxito ni certificaciones inventadas.
- Es preferible dejar un hueco marcado (`[PENDIENTE]`) a escribir un dato falso.

## Formación y credibilidad (redacción exacta)

- Redacción permitida: «formación y práctica en ISO 27001, SGSI y protección de datos (RGPD) durante el grado de Ciberseguridad», con tareas y trabajos prácticos.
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

## Estética

- Estilo «Cercano oscuro» con detalles de «Consola sobria»: aire, esquinas de unos 12px, bordes de 1px y micro-etiquetas en fuente mono (`// 01 · situación`).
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

## Restricciones técnicas (innegociables)

- Astro con sitio 100 % estático, TypeScript `strictest` y CSS propio, sin frameworks CSS pesados.
- Despliegue en Cloudflare Workers (solo archivos estáticos, `wrangler.jsonc`) desde GitHub. **No se hace push ni despliegue sin que el dueño lo pida.**
- Cero trackers, analítica, scripts de terceros, CDNs y fuentes externas. Sin cookies.
- CSP estricta sin `'unsafe-inline'`:
  - no se usan `<style>` ni `<script>` ejecutables dentro del HTML, ni atributos `style=""` u `on*=""`;
  - el JS va en `src/scripts/` o en `<script>` procesados por Astro, que salen a un archivo propio;
  - la configuración de Astro fuerza CSS y JS externos.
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
- `src/content/`: un archivo de textos por página (`inicio.ts`, `sobre-mi.ts`, `contacto.ts`, `retos.ts`, `no-encontrada.ts`) y `frases.json`.
- `src/content/retos.json`: cifras de Hack The Box, editadas a mano. Se leen solo a través de `src/lib/retos.ts`, que las valida (esquema en `retos.schema.json`).

## Páginas

- `/`: frase del día (barra fina), hero, situaciones, cómo trabajo y bloque corto «Hablemos» que enlaza a `/contacto`.
- `/sobre-mi`: historia, formación (redacción exacta), código de honor y perfiles (solo si están configurados).
- `/contacto`: canal configurable, qué contarme, qué pasa después y zona (Pamplona y Navarra, presencial).
- Las tarjetas de situación llevan a `/contacto?situacion=<id>`; el id se valida contra la lista cerrada de `inicio.ts`.
- `/retos`: estadísticas de Hack The Box (perfil, máquinas por dificultad, challenges por categoría, eventos CTF, fecha de actualización y enlace al perfil oficial).
  - **Solo cifras y nombres**: nunca pasos, pistas ni resoluciones de contenido activo.
  - `null` se muestra como `[PENDIENTE]`; un total solo se calcula si todos sus datos existen. No se inventan cifras.
  - Mientras `"publicar": false`, lleva `noindex` y no aparece en el menú, el sitemap ni `/sobre-mi` (tarjeta y botón).
  - La sincronización automática está preparada (el JSON es la única fuente) pero no implementada.
- Menú: Inicio, Sobre mí, Retos (solo si está publicada), Contacto (en `site.ts`, filtrado en `src/lib/navegacion.ts`). No existe `/como-trabajo`.

## Páginas legales

- `/aviso-legal` y `/privacidad` tienen la estructura habitual y llevan `noindex` hasta que estén completas.
- No se inventan datos fiscales ni se redacta texto legal como si fuera definitivo. Las revisa un gestor antes de publicar.

## Fuera de alcance en la fase 1 (estructura preparada)

Blog, modo terminal, analítica, mascota o minijuego, talleres y bot de contacto.

- Una sección nueva = un componente en `src/components/sections/<página>/`, sus textos en `src/content/<página>.ts` y, si es una página, su entrada en la navegación de `site.ts`.
- El blog usará *content collections* en `src/content/blog/`.
- No se publican rutas vacías.

## Git

- Commits pequeños, uno por cambio lógico.
- Mensajes en español, en infinitivo y en una sola línea de menos de 70 caracteres, sin punto final. Ejemplo: «Crear sección de situaciones».
- Sin prefijos (`feat:`), emojis, cuerpo ni adjetivos grandilocuentes.
- No se cambia la configuración de git. No se hace push sin que se pida.
