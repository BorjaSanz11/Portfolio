/**
 * Comprueba que las fechas maquina de la capa de contenido dicen lo mismo que el periodo que la
 * web muestra al usuario.
 *
 * Existe porque las dos representaciones divergieron sin que nada avisara: al crear la capa de
 * contenido se rellenaron `startDate`/`endDate` a ojo y cinco entradas quedaron con fechas que no
 * tenian nada que ver con el texto en pantalla. Como esos campos hoy solo alimentan el calculo de
 * anos y el orden, el error era invisible: la web se veia bien y el dato estaba mal.
 *
 * Formatos aceptados en el texto: "MM/YYYY - MM/YYYY", "YYYY - YYYY", y cualquiera de los dos con
 * "presente" / "present" como fin.
 */
import { readFileSync } from 'node:fs';

const leer = (ruta) => readFileSync(ruta, 'utf8');
const es = JSON.parse(leer('public/assets/i18n/es.json'));

/** Saca los pares (id, startDate, endDate, timeKey) de un fichero de datos. */
function entradas(ruta) {
  const src = leer(ruta);
  const re = /id: '([^']+)',[\s\S]*?timeKey: '([^']+)'[\s\S]*?startDate: '([^']+)', endDate: (null|'[^']+')/g;
  return [...src.matchAll(re)].map(([, id, timeKey, startDate, endDate]) => ({
    id, timeKey, startDate, endDate: endDate === 'null' ? null : endDate.slice(1, -1),
  }));
}

/** 'MM/YYYY' o 'YYYY' -> 'YYYY-MM' o 'YYYY'. */
function normalizar(trozo) {
  const t = trozo.trim();
  const conMes = t.match(/^(\d{2})\/(\d{4})$/);
  if (conMes) { return `${conMes[2]}-${conMes[1]}`; }
  return t.match(/^\d{4}$/) ? t : null;
}

const valor = (obj, ruta) => ruta.split('.').reduce((o, k) => o?.[k], obj);

let fallos = 0, revisadas = 0;

for (const ruta of ['src/app/content/experience.data.ts', 'src/app/content/education.data.ts']) {
  for (const e of entradas(ruta)) {
    const texto = valor(es, e.timeKey);
    if (typeof texto !== 'string') {
      console.log(`  ${e.id}: no se encuentra el texto de ${e.timeKey}`);
      fallos++; continue;
    }
    const [ini, fin] = texto.split(/\s*[-–]\s*/);
    const iniEsperado = normalizar(ini);
    const enCurso = /presente|present|actualidad/i.test(fin ?? '');
    const finEsperado = enCurso ? null : normalizar(fin ?? '');

    revisadas++;
    if (iniEsperado && iniEsperado !== e.startDate) {
      console.log(`  ${e.id}: startDate '${e.startDate}' pero la web muestra '${texto}'`);
      fallos++;
    }
    if (finEsperado !== undefined && finEsperado !== e.endDate) {
      console.log(`  ${e.id}: endDate ${e.endDate === null ? 'null' : `'${e.endDate}'`} pero la web muestra '${texto}'`);
      fallos++;
    }
  }
}

console.log(`${revisadas} entradas revisadas · ${fallos} discrepancias`);
if (fallos) {
  console.log('Las fechas maquina y el texto mostrado no coinciden. Manda el texto: es lo que ve el usuario.');
  process.exit(1);
}
console.log('Fechas coherentes.');
