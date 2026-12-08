# Auditoría de seguridad de la web

Fecha: 5 de diciembre de 2026. Rama `fase-2` (con el blog y el modo terminal). La auditoría fue **solo un informe**.

> **Actualización (5 de diciembre de 2026): R1, R2, R3 y R8 están resueltos** (ver la tabla del apartado 6):
>
> - `wrangler` actualizado a 4.171.0: `npm audit` da 0 vulnerabilidades;
> - el build falla si el HTML incumple la CSP;
> - `manifest-src` pasa a `'none'`. `connect-src` se cerró a `'none'` y el 6 de diciembre se reabrió al propio dominio (`'self'`) por Lighthouse (ver R3);
> - Dependabot semanal para npm y acciones.
>
> Del resto de cabeceras y de la CSP no ha cambiado nada. Lo demás del informe describe el estado en el momento de la auditoría.

**Resumen.** La web está en muy buen estado para ser un sitio estático:

- cabeceras estrictas;
- CSP sin `'unsafe-inline'`, respetada en todo el HTML generado;
- cero peticiones a terceros;
- sin cookies ni almacenamiento local;
- sin secretos en el repositorio;
- CI con permisos mínimos.

Los únicos avisos de npm afectan a una herramienta de desarrollo (`wrangler`), no a la web publicada. Los riesgos que quedan son sobre todo de **configuración futura**, cuando se active el formulario o el dominio, y de **cadena de suministro**.

## Cómo se ha comprobado

- Build de producción (`npm run build`) servido con `npx wrangler dev`, que aplica `public/_headers` como lo haría Cloudflare.
- Cabeceras leídas con `curl -I` en `/`, en una URL inexistente (404) y en `/.well-known/security.txt`.
- Análisis de todo `dist/`:
  - etiquetas `<script>` y `<style>`, atributos `style=""` y `on*=""`, URLs `javascript:`;
  - mapas de código y dominios externos.
- Navegador sin interfaz (Edge con puppeteer-core 26.0.0, fuera del proyecto) que abre todas las páginas y el terminal y registra **cada petición**, las cookies y el `localStorage`/`sessionStorage`. Páginas: `/`, `/sobre-mi`, `/contacto`, `/contacto?situacion=plan`, `/retos`, `/terminal`, `/aviso-legal`, `/privacidad` y una 404.
- `npm audit` (todas las dependencias y solo las de producción), `npm ls` y `npm outdated`.
- Búsqueda de secretos (claves, tokens, contraseñas, claves privadas) en los archivos versionados y en todo el historial de git.
- Revisión del workflow de GitHub Actions y de los puntos donde entran datos: `?situacion=`, modo terminal y JSON del blog.

## 1. Cabeceras (`public/_headers`)

| Cabecera | Valor | Valoración |
| --- | --- | --- |
| `Content-Security-Policy` | ver apartado 2 | Correcta y estricta. |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | Correcta. Sin `preload` (ver R6). |
| `X-Content-Type-Options` | `nosniff` | Correcta. |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Correcta. |
| `Permissions-Policy` | 18 funciones desactivadas | Correcta y amplia. |
| `X-Frame-Options` | `DENY` | Correcta (respaldo de `frame-ancestors`). |
| `Cross-Origin-Opener-Policy` | `same-origin` | Correcta. |
| `Cross-Origin-Resource-Policy` | `same-origin` | Correcta. Ojo: impide que otras webs incrusten tus imágenes, incluida `og-image.png`. Las redes sociales la leen desde su servidor, así que no les afecta. |
| `Cache-Control` en `/_astro/*` | `immutable`, 1 año | Correcta: los nombres llevan hash. |
| `X-Robots-Tag` en `*.workers.dev` | `noindex` | Correcta. |

- Se sirven en todas las respuestas comprobadas, **también en la 404 y en `security.txt`**.
- No hay cabeceras obsoletas o contraproducentes: `X-XSS-Protection` no está, y es lo correcto.

## 2. Content-Security-Policy

```
default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self';
connect-src 'self'; manifest-src 'none'; base-uri 'none'; form-action 'self';
frame-ancestors 'none'; object-src 'none'; upgrade-insecure-requests
```

(`manifest-src` era `'self'` en la auditoría y se cerró después, por R3. `connect-src` también se cerró a `'none'`, pero volvió a `'self'`: ver R3.)

**Se cumple en todo el HTML generado:**

- 0 bloques `<style>`, 0 atributos `style=""`, 0 atributos `on*=""` y 0 URLs `javascript:`.
- Todos los `<script>` ejecutables son archivos propios (`<script type="module" src="/_astro/…">`).
- Los únicos `<script>` sin `src` son de datos y el navegador no los ejecuta:
  - `application/ld+json` (datos estructurados);
  - `application/json` (fichas del blog para el terminal; solo cuando hay entradas publicadas).
- Al recorrer todas las páginas con el terminal abierto, la consola no muestra ninguna violación de CSP.
- El resaltado de código del blog usa Prism, con clases. Shiki, el de Astro por defecto, habría metido `style=""`.

**Margen de mejora (opcional, ver riesgos):**

- ~~`connect-src 'self'` y `manifest-src 'self'` son más abiertas de lo necesario~~. **Resuelto (R3):** `manifest-src` es `'none'`, porque no hay manifiesto. `connect-src` se queda en `'self'`: con `'none'`, Lighthouse no podía descargar `robots.txt` (lo pide con `fetch` desde la página) y el SEO bajaba a 92. La web no hace ninguna petición desde JS (la carga diferida del terminal es `import()`, que depende de `script-src`).
- Falta `require-trusted-types-for 'script'`, que bloquearía en el navegador cualquier uso de `innerHTML` y similares. El código ya no los usa, así que encaja bien (R4).
- No hay `report-to`. Para recibir informes de violaciones haría falta un servicio externo, lo que choca con la regla de cero terceros. No se recomienda por ahora.

## 3. Dependencias y avisos de npm

| Comprobación | Resultado |
| --- | --- |
| `npm audit --omit=dev` (lo que podría llegar a la web) | **0 vulnerabilidades** |
| `npm audit` (todo) | 3 avisos altos, todos la misma cadena: `wrangler@4.166.0` → `miniflare` → `ws` ([GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr), DoS por memoria). |
| `npm outdated` | `wrangler` 4.166.0 → 4.171.0 (corrige el aviso). `typescript` 6.0.3 → 7.0.2 (versión mayor, sin relación con seguridad). |

- **El aviso de `ws` no afecta a la web publicada.** Solo está en el servidor local de pruebas (`wrangler dev`), que escucha en `127.0.0.1`. La web desplegada son archivos estáticos, sin código de Worker.
- En el despliegue, `wrangler` solo sube archivos.
- **Resuelto (R1):** `wrangler` actualizado a 4.171.0, fijada de forma exacta. Trae `ws` 8.23.1 y `npm audit` da **0 vulnerabilidades**, tanto en total como con `--omit=dev`. El cambio en `package-lock.json` solo toca la cadena de wrangler: `miniflare`, `workerd` y `ws`.
- La web solo depende en producción de `astro`, `@astrojs/sitemap` y las fuentes `@fontsource`, todas sin avisos. `package-lock.json` está versionado y el CI usa `npm ci`.

## 4. Peticiones externas

**Cero.** En 118 peticiones registradas (9 documentos, 42 hojas de estilo, 48 scripts, 18 fuentes y 1 de otro tipo), todas van al propio dominio.

- Sin cookies y sin `localStorage` ni `sessionStorage` en ninguna página, tampoco con el terminal abierto.
- Los únicos dominios externos que aparecen en `dist/` no generan peticiones:
  - `https://schema.org`: identificador del JSON-LD, que el navegador no descarga;
  - `https://www.aepd.es`: un enlace normal en `/privacidad`;
  - `https://sshinobi.com`: el propio dominio (canonical, Open Graph, sitemap).
- No se publican mapas de código (`.map`).
- `dist/` solo contiene lo esperado: páginas, recursos con hash, iconos, `robots.txt`, sitemap, `_headers` y `security.txt`.

## 5. Otros puntos revisados

- **Secretos:** ninguno en los archivos versionados ni en el historial de git. `.gitignore` excluye `.env*`, `.dev.vars`, `.wrangler/`, `*.pem`, `*.key` y los ajustes locales de Claude.
- **GitHub Actions:**
  - `permissions: contents: read`;
  - acciones fijadas por SHA;
  - `persist-credentials: false`;
  - sin secretos y con `timeout-minutes`.
  - Correcto.
- **`?situacion=` en `/contacto`:** se valida contra la lista cerrada de ids antes de usarlo. El texto se escribe con `textContent` y el `mailto:` se construye con `encodeURIComponent`. Correcto.
- **Modo terminal:**
  - salida solo con `textContent` o `createElement`;
  - comandos y rutas buscados en `Map` contra listas cerradas;
  - límites de longitud;
  - sin red ni almacenamiento.
  - El JSON de las fichas del blog se valida campo a campo, y el slug con una expresión cerrada antes de formar `/blog/<slug>`.
  - Tiene tests.
- **Blog:**
  - títulos y descripciones escapados en HTML, RSS (XML) y JSON;
  - los `<` del JSON incrustado se escapan como `<`, para que un título no pueda cerrar la etiqueta.
- **`security.txt`:** en local se genera con `[PENDIENTE]` y en el build de Cloudflare no se publica mientras falte el correo. Correcto, pero hoy no hay canal para avisar de fallos (R7).

## 6. Riesgos y propuestas

Ordenados por prioridad. Ninguno es un fallo explotable hoy en la web publicada.

| # | Riesgo | Probabilidad / impacto | Propuesta |
| --- | --- | --- | --- |
| R1 | ~~`wrangler` con un aviso alto de `ws` (solo en desarrollo).~~ | Baja / bajo | **Resuelto.** `wrangler@4.171.0` exacta. `npm audit` da 0 vulnerabilidades, y el build, los tests y `wrangler dev` funcionan. La versión está anotada en el README. |
| R2 | ~~Markdown del blog con HTML en bruto. Una entrada podría llevar `<script>`, `style=""` u `onclick=""`. La CSP lo bloquearía, pero la página se vería rota sin aviso.~~ | Media / bajo | **Resuelto.** La integración `src/integraciones/comprobar-csp.ts` revisa todo `dist/` al acabar el build. Si encuentra `<style>`, `style=""`, `on*=""` o `<script>` ejecutable sin `src`, el build falla con archivo, línea y motivo. Las reglas están en `src/lib/comprobar-csp.ts`, con tests. Probado con una entrada temporal con las tres infracciones: el build falló y detectó las tres. El mismo texto escrito como código no cuenta. |
| R3 | ~~`connect-src 'self'` y `manifest-src 'self'` permiten más de lo que se usa.~~ | Baja / bajo | **Resuelto.** `manifest-src` pasa a `'none'`. `connect-src` pasó a `'none'` y el 6 de diciembre de 2026 volvió a `'self'`:<br>- Lighthouse descarga `robots.txt` con `fetch` desde la propia página y `'none'` se lo bloqueaba (SEO 92 en todas las páginas). Los buscadores reales lo leen sin problema.<br>- `'self'` sigue bloqueando cualquier conexión a otros dominios.<br>- **Riesgo residual mínimo:** la web no usa `fetch` ni ninguna otra conexión desde JS. Un script inyectado (que la CSP ya impide ejecutar) solo podría hablar con el propio dominio estático, que no tiene ningún punto donde enviar datos.<br>La comprobación original con `'none'`: Se comprobó con `wrangler dev` en 390 y 1280 px, con una entrada de blog temporal: `/`, `/terminal`, `/blog`, la entrada, `/contacto` y `/contacto?situacion=plan`. En cada página se abrió el terminal y se recorrieron `ls`, `cd blog`, `cat`… Resultado: 0 violaciones de CSP, 0 errores de consola y 0 peticiones fallidas. Un `fetch` de control sí queda bloqueado. Si algún día hay formulario con `fetch`, abrir solo el origen exacto. |
| R4 | Sin Trusted Types: si en el futuro alguien añade un `innerHTML`, el navegador no lo frenaría. | Baja / medio | Probar `require-trusted-types-for 'script'` primero con `Content-Security-Policy-Report-Only` en una vista previa. El código actual no usa esos métodos. |
| R5 | El día que se active el formulario de contacto en otro dominio habrá que ampliar `form-action`. Es fácil abrirlo de más (`https:` o `*`). | Media / medio | Añadir solo el origen exacto del servicio, revisar su política de privacidad y su ubicación (RGPD) y actualizar `/privacidad`. Valorar también un campo trampa antispam en el formulario. |
| R6 | HSTS sin `preload`: la primerísima visita podría hacerse por HTTP. | Baja / bajo | Cuando el dominio esté estable y todos los subdominios usen HTTPS: `max-age=63072000; includeSubDomains; preload` y registro en hstspreload.org. **Es difícil de deshacer**: decisión del dueño. |
| R7 | Sin canal para avisar de vulnerabilidades (`security.txt` sin publicar). | Media / bajo | Crear el correo profesional y ponerlo en `src/config/seguridad.ts`. |
| R8 | ~~Cadena de suministro: no hay actualización automática de dependencias ni de las acciones fijadas por SHA, así que los parches llegan solo si alguien mira.~~ | Media / medio | **Resuelto en el repositorio.** `.github/dependabot.yml` abre PR semanales (los lunes) para `npm` y `github-actions`: menores y parches agrupados, y 7 días de espera para versiones nuevas. El CI comprueba cada PR. Falta activar en GitHub *Dependabot alerts* y *security updates*, y revisar cada PR antes de fusionarlo. |
| R9 | Configuración de Cloudflare fuera del repositorio. Rocket Loader, Web Analytics, Zaraz y la ofuscación de correos inyectan scripts. | Media / medio | Ya está documentado en el README. Comprobarlo tras el primer despliegue con securityheaders.com, el Observatory de MDN y la consola del navegador. |
| R10 | Dominio y correo: sin SPF/DKIM/DMARC, cualquiera podría enviar correos que parezcan de `@sshinobi.com`. | Media / medio | Al configurar el correo: SPF, DKIM y `DMARC p=quarantine` (luego `reject`). Además, registros CAA que limiten qué autoridades emiten certificados, DNSSEC si el registrador lo permite y bloqueo de transferencia del dominio. |
| R11 | `npm ci` ejecuta los scripts de instalación de las dependencias en CI y en Cloudflare. | Baja / medio | Mantener las dependencias al mínimo, como hasta ahora, y revisar las nuevas antes de añadirlas. `--ignore-scripts` podría romper `sharp`, así que no se recomienda sin probarlo. |
| R12 | Medición propia (decidida el 8 de diciembre de 2026, sin implementar). El endpoint (por ejemplo `/api/m`) sería el primer punto del dominio que recibe datos: cualquiera podría mandarle avisos falsos o muchos a la vez, y deja de valer el «riesgo residual mínimo» de R3. | Media / bajo | Requisitos antes de activarla (`src/config/medicion.ts`):<br>- Mismo dominio: `connect-src 'self'` no cambia y no hay terceros.<br>- Sin cookies, `localStorage` ni `sessionStorage`. No se guarda la IP ni ningún identificador; solo datos agregados.<br>- El Worker valida cada aviso contra una lista cerrada de páginas y eventos, rechaza cuerpos grandes y descarta los bots evidentes. Lógica pura en `src/lib/` con tests.<br>- Una regla de límite de peticiones de Cloudflare para `/api/m`.<br>- Comprobar que las cabeceras de `public/_headers` se siguen aplicando a los archivos estáticos al añadir código de Worker (`main` en `wrangler.jsonc`) y ponerlas también en las respuestas del Worker.<br>- Volver a pasar la comprobación de peticiones de este informe y actualizar `/privacidad` (se muestra sola con `activa: true`) con la revisión del gestor. |

**Qué no hace falta:** WAF propio, `Cross-Origin-Embedder-Policy`, SRI (todos los recursos son del propio dominio) ni `report-uri` a terceros.
