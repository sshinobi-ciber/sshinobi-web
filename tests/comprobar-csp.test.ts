import { test } from 'node:test';
import assert from 'node:assert/strict';
import { infraccionesCsp } from '../src/lib/comprobar-csp.ts';

const motivos = (html: string): string[] => infraccionesCsp(html).map((i) => i.motivo);

test('un documento limpio no tiene infracciones', () => {
  const html = `<!DOCTYPE html>
<html lang="es-ES"><head>
<title>Hola &lt;style&gt;</title>
<link rel="stylesheet" href="/_astro/base.css">
<script type="module" src="/_astro/abrir.js"></script>
<script type="application/ld+json">{"@type":"Person","x":"<b onclick=1>"}</script>
<script type="application/json" data-blog-terminal>[{"t":"\\u003cstyle>"}]</script>
<!-- <style>comentario</style> <div style="x"> -->
</head><body class="b" data-onda="1" aria-label="on">
<p>Texto con style="color:red" y onclick="x()" escrito como texto.</p>
<pre><code>&lt;div style="color:red" onclick="x()"&gt;&lt;/div&gt;</code></pre>
<a href="/blog" data-style="no">enlace</a>
<input type="text" value='a > b' disabled>
<svg viewBox="0 0 1 1"><path d="M0 0"/></svg>
</body></html>`;
  assert.deepEqual(infraccionesCsp(html), []);
});

test('detecta bloques <style>', () => {
  assert.deepEqual(motivos('<head><style>p{color:red}</style></head>'), ['bloque <style>']);
  assert.deepEqual(motivos('<STYLE media="print">p{}</STYLE>'), ['bloque <style>']);
});

test('detecta atributos style="", con cualquier comillas o sin ellas', () => {
  assert.deepEqual(motivos('<p style="color:red">x</p>'), ['atributo style="" en <p>']);
  assert.deepEqual(motivos("<span STYLE='x'>x</span>"), ['atributo style="" en <span>']);
  assert.deepEqual(motivos('<div style=color:red>x</div>'), ['atributo style="" en <div>']);
  assert.deepEqual(motivos('<svg><rect style="fill:red"/></svg>'), ['atributo style="" en <rect>']);
});

test('detecta atributos de evento on*=""', () => {
  assert.deepEqual(motivos('<img src="/a.png" alt="" onerror="x()">'), ['atributo onerror="" en <img>']);
  assert.deepEqual(motivos('<button onClick=x()>b</button>'), ['atributo onclick="" en <button>']);
  assert.deepEqual(motivos('<body onload="x()">'), ['atributo onload="" en <body>']);
  assert.deepEqual(motivos('<a href="/" data-x="1"\n   onmouseover="x()">a</a>'), ['atributo onmouseover="" en <a>']);
});

test('detecta <script> ejecutable sin src y permite los de datos', () => {
  assert.deepEqual(motivos('<script>alert(1)</script>'), ['<script> ejecutable sin src']);
  assert.deepEqual(motivos('<script type="module">import "/a.js"</script>'), ['<script> ejecutable sin src (type="module")']);
  assert.deepEqual(motivos('<script type="text/javascript">x()</script>'), ['<script> ejecutable sin src (type="text/javascript")']);
  assert.deepEqual(motivos('<script type="speculationrules">{}</script>'), ['<script> ejecutable sin src (type="speculationrules")']);
  assert.deepEqual(motivos('<script type="module" src="/_astro/a.js"></script>'), []);
  assert.deepEqual(motivos('<script type=" Application/JSON ">{}</script>'), []);
  assert.deepEqual(motivos('<script type="application/ld+json">{}</script>'), []);
});

test('el contenido de un <script> de datos no se revisa como HTML', () => {
  assert.deepEqual(motivos('<script type="application/json">"<style>"</script><p>ok</p>'), []);
  assert.deepEqual(motivos('<script type="application/json">"x"</script><p style="a">x</p>'), ['atributo style="" en <p>']);
});

test('indica la línea de cada infracción', () => {
  const html = '<!DOCTYPE html>\n<html>\n<body>\n<p style="x">a</p>\n<script>x()</script>\n</body>\n</html>';
  assert.deepEqual(
    infraccionesCsp(html).map((i) => i.linea),
    [4, 5],
  );
});

test('varias infracciones en la misma etiqueta cuentan por separado', () => {
  assert.deepEqual(motivos('<div style="a" onclick="b()">x</div>'), ['atributo style="" en <div>', 'atributo onclick="" en <div>']);
});
