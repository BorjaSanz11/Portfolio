/**
 * Convierte un CV en Markdown a PDF ATS-friendly.
 *
 * Ruta Markdown -> HTML con plantilla propia -> Chrome headless. No se usa pandoc: sin plantilla
 * inyecta un titulo y duplica el nombre del encabezado. Tampoco se anaden dependencias: el
 * subconjunto de Markdown que usa un CV (encabezados, listas, negrita, parrafos) cabe en 40
 * lineas y evita arrastrar un motor entero para esto.
 *
 * Reglas ATS que impone la plantilla:
 *   - Una sola columna, sin tablas de maquetacion, sin cabeceras ni pies, sin imagenes.
 *   - Fuente estandar (Arial/Helvetica), A4, margenes de 15 mm.
 *   - Texto seleccionable, porque lo pinta el motor de texto de Chrome, no un rasterizador.
 *
 * El PDF tiene que caber en 2 paginas. El script lo consigue solo, probando una escalera de
 * ajustes y quedandose con el PRIMERO que cabe. El orden de la escalera no es casual: aprieta
 * primero el espaciado y solo despues la tipografia, y nunca baja de 9.5 pt. Un CV crece con los
 * anos, asi que esto evita tener que reajustar la maqueta a mano cada vez.
 *
 * Uso: node scripts/cv-to-pdf.mjs <entrada.md> <salida.pdf>
 */
import { readFileSync, writeFileSync, unlinkSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  `${process.env.LOCALAPPDATA}/Google/Chrome/Application/chrome.exe`,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find((p) => p && existsSync(p));

if (!CHROME) {
  console.error('No se encuentra Chrome. Es lo que renderiza el PDF.');
  process.exit(1);
}

const [entrada, salida] = process.argv.slice(2);

if (!entrada || !salida) {
  console.error('Uso: node scripts/cv-to-pdf.mjs <entrada.md> <salida.pdf>');
  process.exit(1);
}

const MAX_PAGINAS = 2;
const PT_BASE = 10.5;
const PT_MINIMO = 9.5;

/** Espaciado primero, tipografia despues. Cada peldano apenas se nota; los ultimos, algo mas. */
const ESCALERA = [
  { texto: 1, hueco: 1, interlineado: 1.35 },
  { texto: 1, hueco: 0.8, interlineado: 1.30 },
  { texto: 1, hueco: 0.65, interlineado: 1.25 },
  { texto: 0.97, hueco: 0.6, interlineado: 1.22 },
  { texto: 0.94, hueco: 0.55, interlineado: 1.20 },
  { texto: 0.91, hueco: 0.5, interlineado: 1.18 },
];

/** Cuenta paginas leyendo el arbol de paginas del PDF, sin dependencias. */
function paginas(ruta) {
  const s = readFileSync(ruta).toString('latin1');
  const cuentas = [...s.matchAll(/\/Count\s+(\d+)/g)].map((m) => Number(m[1]));
  if (cuentas.length) { return Math.max(...cuentas); }
  return (s.match(/\/Type\s*\/Page[^s]/g) || []).length;
}

const escapar = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Solo negrita: un CV no necesita mas, y cuanto menos se interprete menos se rompe. */
const enLinea = (s) => escapar(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

function aHtml(md) {
  const out = [];
  let enLista = false;
  let encabezadosVistos = 0;
  const cerrarLista = () => { if (enLista) { out.push('</ul>'); enLista = false; } };

  for (const linea of md.split(/\r?\n/)) {
    const t = linea.trim();
    if (!t) { cerrarLista(); continue; }

    if (t.startsWith('### ')) { cerrarLista(); out.push(`<h3>${enLinea(t.slice(4))}</h3>`); continue; }
    if (t.startsWith('## ')) {
      cerrarLista();
      encabezadosVistos++;
      // El primer `##` del documento es el titular del CV (el rol), no una seccion.
      out.push(encabezadosVistos === 1
        ? `<p class="rol">${enLinea(t.slice(3))}</p>`
        : `<h2>${enLinea(t.slice(3))}</h2>`);
      continue;
    }
    if (t.startsWith('# ')) { cerrarLista(); out.push(`<h1>${enLinea(t.slice(2))}</h1>`); continue; }
    if (t.startsWith('- ')) {
      if (!enLista) { out.push('<ul>'); enLista = true; }
      out.push(`<li>${enLinea(t.slice(2))}</li>`);
      continue;
    }
    cerrarLista();
    // La linea de contacto es la primera de texto plano, justo tras el rol.
    const clase = out.some((l) => l.startsWith('<h2')) ? '' : ' class="contacto"';
    out.push(`<p${clase}>${enLinea(t)}</p>`);
  }
  cerrarLista();
  return out.join('\n');
}

const md = readFileSync(entrada, 'utf8');

// Un em dash en un PDF de CV se ve mal y algunos ATS lo mastican raro.
if (md.includes('\u2014')) {
  console.error(`${entrada}: contiene un em dash. Sustituyelo en el Markdown, no aqui.`);
  process.exit(1);
}

const cuerpo = aHtml(md);

function construirHtml({ texto, hueco, interlineado }) {
  const pt = (base) => (base * texto).toFixed(2);
  const mm = (base) => (base * hueco).toFixed(2);
  return `<!doctype html>
<html lang="${entrada.includes('-es') ? 'es' : 'en'}">
<head><meta charset="utf-8"><title>CV</title><style>
  @page { size: A4; margin: 15mm; }
  * { box-sizing: border-box; }
  body {
    font-family: Arial, Helvetica, sans-serif;
    font-size: ${pt(PT_BASE)}pt; line-height: ${interlineado};
    color: #000; margin: 0;
  }
  h1 { font-size: ${pt(19)}pt; margin: 0 0 1mm; letter-spacing: .2px; }
  .rol { font-size: ${pt(12)}pt; font-weight: bold; margin: 0 0 1.5mm; }
  .contacto { font-size: ${pt(9.5)}pt; margin: 0 0 ${mm(4)}mm; }
  h2 {
    font-size: ${pt(11.5)}pt; margin: ${mm(4)}mm 0 ${mm(1.5)}mm; padding-bottom: .8mm;
    border-bottom: .6pt solid #000; text-transform: uppercase; letter-spacing: .4px;
    break-after: avoid;
  }
  h3 { font-size: ${pt(PT_BASE)}pt; margin: ${mm(2.5)}mm 0 ${mm(1)}mm; break-after: avoid; }
  p { margin: 0 0 ${mm(1.8)}mm; text-align: justify; }
  ul { margin: 0 0 ${mm(2)}mm; padding-left: 4.5mm; }
  li { margin-bottom: ${mm(1.2)}mm; text-align: justify; break-inside: avoid; }
  h1, h2, h3, li, p { orphans: 2; widows: 2; }
</style></head>
<body>
${cuerpo}
</body></html>`;
}

function renderizar(ajuste) {
  const tmp = resolve(salida).replace(/\.pdf$/i, '.tmp.html');
  writeFileSync(tmp, construirHtml(ajuste), 'utf8');
  try {
    execFileSync(CHROME, [
      '--headless', '--disable-gpu', '--no-sandbox',
      '--no-pdf-header-footer',
      `--print-to-pdf=${resolve(salida)}`,
      `file:///${tmp.replace(/\\/g, '/')}`,
    ], { stdio: 'pipe' });
  } finally {
    unlinkSync(tmp);
  }
  return paginas(resolve(salida));
}

let elegido = null;
for (const ajuste of ESCALERA) {
  if (PT_BASE * ajuste.texto < PT_MINIMO) { break; }
  const n = renderizar(ajuste);
  if (n <= MAX_PAGINAS) { elegido = { ...ajuste, n }; break; }
}

if (!elegido) {
  console.error(`${salida}: no cabe en ${MAX_PAGINAS} paginas sin bajar de ${PT_MINIMO} pt.`);
  console.error('Recorta contenido en el Markdown; apretar mas la maqueta ya no es la solucion.');
  process.exit(1);
}

console.log(`${salida}: ${elegido.n} paginas · ${(PT_BASE * elegido.texto).toFixed(2)} pt · espaciado x${elegido.hueco}`);
