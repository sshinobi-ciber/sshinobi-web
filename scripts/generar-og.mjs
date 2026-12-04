// Genera public/og-image.png (1200×630), la imagen que se ve al compartir la web.
// Uso: npm run og   (vuelve a ejecutarlo si cambias el título del hero, la zona o el logo)
//
// Usa las mismas fuentes que la web (Inter y JetBrains Mono, de @fontsource).
// El renderizador de sharp no lee .woff, así que se convierten a .ttf en una
// carpeta temporal y se le indica que use solo esas (FONTCONFIG_FILE).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { site } from '../src/config/site.ts';
import { hero } from '../src/content/inicio.ts';

const require = createRequire(import.meta.url);
const FUENTES = [
  '@fontsource/inter/files/inter-latin-400-normal.woff',
  '@fontsource/inter/files/inter-latin-700-normal.woff',
  '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff',
];

/** Convierte WOFF (1.0) a TTF/OTF: descomprime cada tabla y rehace el índice. */
function woffATtf(woff) {
  if (woff.toString('ascii', 0, 4) !== 'wOFF') throw new Error('No es un archivo WOFF');
  const numTablas = woff.readUInt16BE(12);
  const tablas = [];
  for (let i = 0; i < numTablas; i++) {
    const e = 44 + i * 20;
    const [offset, compLen, origLen] = [woff.readUInt32BE(e + 4), woff.readUInt32BE(e + 8), woff.readUInt32BE(e + 12)];
    const datos = woff.subarray(offset, offset + compLen);
    tablas.push({
      tag: woff.subarray(e, e + 4),
      checksum: woff.readUInt32BE(e + 16),
      datos: compLen < origLen ? zlib.inflateSync(datos) : datos,
    });
  }
  const potencia = 2 ** Math.floor(Math.log2(numTablas));
  const cabecera = Buffer.alloc(12 + 16 * numTablas);
  woff.copy(cabecera, 0, 4, 8); // flavor (TrueType u OpenType)
  cabecera.writeUInt16BE(numTablas, 4);
  cabecera.writeUInt16BE(potencia * 16, 6);
  cabecera.writeUInt16BE(Math.log2(potencia), 8);
  cabecera.writeUInt16BE(numTablas * 16 - potencia * 16, 10);
  const cuerpos = [];
  let desplazamiento = cabecera.length;
  tablas.forEach((t, i) => {
    const e = 12 + i * 16;
    t.tag.copy(cabecera, e);
    cabecera.writeUInt32BE(t.checksum, e + 4);
    cabecera.writeUInt32BE(desplazamiento, e + 8);
    cabecera.writeUInt32BE(t.datos.length, e + 12);
    const relleno = (4 - (t.datos.length % 4)) % 4;
    cuerpos.push(t.datos, Buffer.alloc(relleno));
    desplazamiento += t.datos.length + relleno;
  });
  return Buffer.concat([cabecera, ...cuerpos]);
}

// Paso 1: preparar una carpeta temporal con las fuentes en .ttf y una configuración
// que solo ve esas. FONTCONFIG_FILE tiene que existir al arrancar el proceso (en
// Windows no basta con cambiarla dentro de Node), así que el script se relanza.
if (process.env.OG_FUENTES_LISTAS !== '1') {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'og-fuentes-'));
  try {
    for (const f of FUENTES) {
      fs.writeFileSync(path.join(tmp, path.basename(f, '.woff') + '.ttf'), woffATtf(fs.readFileSync(require.resolve(f))));
    }
    const ruta = (p) => p.replace(/\\/g, '/');
    fs.writeFileSync(
      path.join(tmp, 'fonts.conf'),
      `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig><dir>${ruta(tmp)}</dir><cachedir>${ruta(path.join(tmp, 'cache'))}</cachedir></fontconfig>`,
    );
    const hijo = spawnSync(process.execPath, [process.argv[1]], {
      stdio: 'inherit',
      env: { ...process.env, FONTCONFIG_FILE: path.join(tmp, 'fonts.conf'), OG_FUENTES_LISTAS: '1' },
    });
    process.exitCode = hijo.status ?? 1;
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  process.exit();
}

// Paso 2 (proceso relanzado): dibujar la imagen
const { default: sharp } = await import('sharp');

const escapar = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Parte el texto en líneas de como mucho `max` caracteres. */
function lineas(texto, max) {
  const resultado = [''];
  for (const palabra of texto.split(' ')) {
    const actual = resultado[resultado.length - 1];
    if ((actual + ' ' + palabra).trim().length > max) resultado.push(palabra);
    else resultado[resultado.length - 1] = (actual + ' ' + palabra).trim();
  }
  return resultado.slice(0, 3);
}

// Paleta de src/styles/tokens.css
const C = { fondo: '#0E1013', texto: '#ECEFF2', texto2: '#A3ADB8', acento: '#4CD4E3' };

const puntos = [];
for (let x = 12; x < 1200; x += 24)
  for (let y = 12; y < 630; y += 24) puntos.push(`<circle cx="${x}" cy="${y}" r="1" fill="${C.texto}" fill-opacity="0.06"/>`);

const titulo = lineas(hero.titulo, 20);
const TAM = 84;
const ALTO_LINEA = 96;
const yUltima = 520;
const yPrimera = yUltima - (titulo.length - 1) * ALTO_LINEA;
const textoTitulo = titulo
  .map((l, i) => `<text x="80" y="${yPrimera + i * ALTO_LINEA}" font-family="Inter" font-weight="700" font-size="${TAM}" letter-spacing="-2.5" fill="${C.texto}">${escapar(l)}</text>`)
  .join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><radialGradient id="g" cx="0.8" cy="0.25" r="0.6"><stop offset="0" stop-color="${C.acento}" stop-opacity="0.16"/><stop offset="1" stop-color="${C.acento}" stop-opacity="0"/></radialGradient></defs>
<rect width="1200" height="630" fill="${C.fondo}"/>${puntos.join('')}<rect width="1200" height="630" fill="url(#g)"/>
<g transform="translate(80 72) scale(2.25)"><rect x="1.5" y="1.5" width="29" height="29" rx="8" fill="none" stroke="${C.acento}" stroke-width="2"/><path d="M9 11.5 14 16l-5 4.5" fill="none" stroke="${C.acento}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M16.5 21.5H23" stroke="${C.texto}" stroke-width="2.4" stroke-linecap="round"/></g>
<text x="172" y="120" font-family="JetBrains Mono" font-size="34" fill="${C.texto}">${escapar(site.nombre)}</text>
<text x="82" y="${yPrimera - TAM - 6}" font-family="JetBrains Mono" font-size="26" letter-spacing="1" fill="${C.acento}">${escapar(`${site.zona.ciudad} · ${site.zona.region}`)}</text>
${textoTitulo}
</svg>`;

const salida = fileURLToPath(new URL('../public/og-image.png', import.meta.url));
await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(salida);
const { width, height } = await sharp(salida).metadata();
console.log(`public/og-image.png generada (${width}×${height})`);
