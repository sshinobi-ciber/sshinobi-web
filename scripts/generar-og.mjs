// Genera public/og-image.png (1200×630) a partir de src/config/site.ts.
// Uso: npm run og   (vuelve a ejecutarlo si cambias el nombre o el titular)
// Usa fuentes del sistema (Segoe UI / Consolas en Windows) solo para esta imagen.
import sharp from 'sharp';
import { site } from '../src/config/site.ts';

const escapar = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Parte el titular en líneas de ~30 caracteres
function lineas(texto, max = 30) {
  const resultado = [''];
  for (const palabra of texto.split(' ')) {
    const actual = resultado[resultado.length - 1];
    if ((actual + ' ' + palabra).trim().length > max) resultado.push(palabra);
    else resultado[resultado.length - 1] = (actual + ' ' + palabra).trim();
  }
  return resultado.slice(0, 3);
}

const puntos = [];
for (let x = 12; x < 1200; x += 24)
  for (let y = 12; y < 630; y += 24) puntos.push(`<circle cx="${x}" cy="${y}" r="1" fill="#ECEFF2" fill-opacity="0.06"/>`);

const titular = lineas(site.titular)
  .map((l, i) => `<text x="80" y="${330 + i * 80}" font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="64" fill="#ECEFF2">${escapar(l)}</text>`)
  .join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><radialGradient id="g" cx="0.8" cy="0.25" r="0.6"><stop offset="0" stop-color="#4CD4E3" stop-opacity="0.16"/><stop offset="1" stop-color="#4CD4E3" stop-opacity="0"/></radialGradient></defs>
<rect width="1200" height="630" fill="#0E1013"/>${puntos.join('')}<rect width="1200" height="630" fill="url(#g)"/>
<g transform="translate(80 80) scale(3)"><rect x="1.5" y="1.5" width="29" height="29" rx="8" fill="none" stroke="#4CD4E3" stroke-width="2"/><path d="M9 11.5 14 16l-5 4.5" fill="none" stroke="#4CD4E3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M16.5 21.5H23" stroke="#ECEFF2" stroke-width="2.4" stroke-linecap="round"/></g>
<text x="200" y="135" font-family="Consolas, monospace" font-size="34" fill="#ECEFF2">${escapar(site.nombre)}</text>
${titular}
<text x="80" y="560" font-family="Consolas, monospace" font-size="28" fill="#4CD4E3">// autónomos y pymes · presencial</text>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(new URL('../public/og-image.png', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
console.log('public/og-image.png generada');
