/**
 * Comprueba los CV descargables de la web.
 *
 * Existe porque los PDF anteriores se generaban a mano con Word y se quedaron **tres meses y medio
 * por detras de la web**: seguian diciendo el rol antiguo y no mencionaban ni la seccion de
 * formacion, ni las dos menciones de TFM, ni dos de los proyectos. Nada avisaba, porque un PDF no
 * se revisa en un `git diff` y ninguna comprobacion lo miraba.
 *
 * Con `--update` sella el hash de `cv-base.md` tras regenerar; sin argumentos, verifica.
 */
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';

const CV_BASE = '../cv-optimizer/knowledge/cv-base.md';
const SELLO = 'docs/cv/fuente.json';
const IDIOMAS = [
  { lang: 'es', md: 'docs/cv/cv-generico-es.md', pdf: 'public/assets/files/CV_Portfolio_ES.pdf' },
  { lang: 'en', md: 'docs/cv/cv-generico-en.md', pdf: 'public/assets/files/CV_Portfolio_EN.pdf' },
];

const hash = (ruta) => createHash('sha256').update(readFileSync(ruta)).digest('hex').slice(0, 16);

if (process.argv.includes('--update')) {
  if (!existsSync(CV_BASE)) {
    console.error('No se encuentra cv-base.md; no se puede sellar.');
    process.exit(1);
  }
  writeFileSync(SELLO, `${JSON.stringify({
    // Hash del catalogo con el que se genero el CV actual. Si cambia, el CV esta desactualizado.
    cvBaseHash: hash(CV_BASE),
    generado: new Date().toISOString().slice(0, 10),
  }, null, 2)}\n`);
  console.log(`Sellado: cv-base ${hash(CV_BASE)}`);
  process.exit(0);
}

const fallos = [];
const avisos = [];

/** Cuenta paginas del arbol de paginas del PDF, sin dependencias. */
function paginas(s) {
  const cuentas = [...s.matchAll(/\/Count\s+(\d+)/g)].map((m) => Number(m[1]));
  return cuentas.length ? Math.max(...cuentas) : (s.match(/\/Type\s*\/Page[^s]/g) || []).length;
}

for (const { lang, md, pdf } of IDIOMAS) {
  if (!existsSync(md)) { fallos.push(`falta el Markdown ${md}`); continue; }
  if (!existsSync(pdf)) { fallos.push(`falta el PDF ${pdf}`); continue; }

  const fuente = readFileSync(md, 'utf8');
  const bytes = readFileSync(pdf);
  const s = bytes.toString('latin1');

  const n = paginas(s);
  if (n > 2) { fallos.push(`${pdf}: ${n} paginas, el maximo es 2`); }

  // Sin imagenes y con fuentes embebidas: es lo que distingue un PDF ATS de un folleto escaneado.
  const imagenes = (s.match(/\/Subtype\s*\/Image/g) || []).length;
  if (imagenes) { fallos.push(`${pdf}: lleva ${imagenes} imagenes, un PDF ATS no debe llevar ninguna`); }
  if (!/\/Type\s*\/Font/.test(s)) { fallos.push(`${pdf}: no declara fuentes, el texto podria no ser extraible`); }

  // El telefono no va en un PDF que puede descargar cualquiera. Se comprueba en el Markdown,
  // que es de donde saldria.
  if (/6\s?33\s?63\s?61\s?36|\+34\s?6\d{2}/.test(fuente)) {
    fallos.push(`${md}: contiene un telefono; este CV es publico y no debe llevarlo`);
  }
  if (fuente.includes('—')) { fallos.push(`${md}: contiene un em dash`); }

  // El PDF tiene que ser posterior a su fuente, o es que alguien edito el Markdown y no regenero.
  if (statSync(pdf).mtimeMs + 1000 < statSync(md).mtimeMs) {
    fallos.push(`${pdf} es mas antiguo que ${md}: regenera con scripts/cv-to-pdf.mjs`);
  }

  // El titular del CV y el rol de la web tienen que decir lo mismo.
  const rolCv = fuente.split(/\r?\n/).find((l) => l.startsWith('## '))?.slice(3).trim();
  const rolWeb = JSON.parse(readFileSync(`public/assets/i18n/${lang}.json`, 'utf8')).role;
  if (rolCv !== rolWeb) {
    fallos.push(`el rol del CV (${lang}) dice "${rolCv}" y la web dice "${rolWeb}"`);
  }
}

// Deriva del catalogo profesional. En CI no esta disponible, y eso no es un fallo.
if (!existsSync(CV_BASE)) {
  avisos.push('cv-optimizer no esta accesible: no se comprueba si el CV va por detras del catalogo');
} else if (!existsSync(SELLO)) {
  fallos.push(`falta ${SELLO}: ejecuta node scripts/check-cv.mjs --update tras regenerar`);
} else {
  const sello = JSON.parse(readFileSync(SELLO, 'utf8'));
  if (sello.cvBaseHash !== hash(CV_BASE)) {
    fallos.push(`cv-base.md ha cambiado desde que se genero el CV (${sello.generado}): regenera con /cv`);
  }
}

for (const a of avisos) { console.log(`aviso: ${a}`); }
for (const f of fallos) { console.log(`  ${f}`); }
console.log(`${IDIOMAS.length} CV revisados · ${fallos.length} problemas`);
process.exit(fallos.length ? 1 : 0);
