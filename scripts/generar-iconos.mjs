// Genera public/favicon.ico y public/apple-touch-icon.png a partir de public/favicon.svg.
// Uso: npm run iconos   (vuelve a ejecutarlo si cambias el favicon)
// El .ico se arma a mano: es un índice que contiene varios PNG (formato válido desde Windows Vista).
import fs from 'node:fs';
import sharp from 'sharp';

const ruta = (archivo) => new URL(`../public/${archivo}`, import.meta.url);
const favicon = fs.readFileSync(ruta('favicon.svg'));

// favicon.ico con 16, 32 y 48 px
const tamanos = [16, 32, 48];
const pngs = await Promise.all(
  tamanos.map((t) => sharp(favicon, { density: 72 * (t / 32) * 4 }).resize(t, t).png().toBuffer()),
);
const cabecera = Buffer.alloc(6);
cabecera.writeUInt16LE(0, 0); // reservado
cabecera.writeUInt16LE(1, 2); // tipo: icono
cabecera.writeUInt16LE(pngs.length, 4);
let desplazamiento = 6 + 16 * pngs.length;
const entradas = pngs.map((png, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(tamanos[i], 0); // ancho
  e.writeUInt8(tamanos[i], 1); // alto
  e.writeUInt16LE(1, 4); // planos
  e.writeUInt16LE(32, 6); // bits por píxel
  e.writeUInt32LE(png.length, 8);
  e.writeUInt32LE(desplazamiento, 12);
  desplazamiento += png.length;
  return e;
});
fs.writeFileSync(ruta('favicon.ico'), Buffer.concat([cabecera, ...entradas, ...pngs]));

// apple-touch-icon.png: fondo a sangre (iOS redondea las esquinas por su cuenta)
const apple = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
<rect width="180" height="180" fill="#0E1013"/>
<g transform="translate(26 26) scale(4)" fill="none"><rect x="1.5" y="1.5" width="29" height="29" rx="8" stroke="#4CD4E3" stroke-width="2"/><path d="M9 11.5 14 16l-5 4.5" stroke="#4CD4E3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M16.5 21.5H23" stroke="#ECEFF2" stroke-width="2.4" stroke-linecap="round"/></g>
</svg>`;
await sharp(Buffer.from(apple)).png({ compressionLevel: 9 }).toFile(ruta('apple-touch-icon.png').pathname.replace(/^\/([A-Za-z]:)/, '$1'));

console.log('public/favicon.ico y public/apple-touch-icon.png generados');
