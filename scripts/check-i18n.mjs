// Comprueba que en.json y es.json tienen exactamente las mismas claves hoja.
//
// Importa porque app.config.ts usa `useDefaultLang: true`: una clave que falte en espanol
// cae a ingles sin emitir ningun aviso. El desajuste no rompe nada, simplemente muestra el
// idioma equivocado, y solo se detecta leyendo la web.
import { readFileSync } from 'node:fs';

const hojas = (obj, prefijo = '') =>
  Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? hojas(v, `${prefijo}${k}.`)
      : [`${prefijo}${k}`],
  );

const en = hojas(JSON.parse(readFileSync('public/assets/i18n/en.json', 'utf8')));
const es = hojas(JSON.parse(readFileSync('public/assets/i18n/es.json', 'utf8')));

const soloEn = en.filter((k) => !es.includes(k));
const soloEs = es.filter((k) => !en.includes(k));

console.log(`en.json: ${en.length} claves · es.json: ${es.length} claves`);

if (soloEn.length || soloEs.length) {
  if (soloEn.length) console.error(`\nFaltan en es.json (${soloEn.length}):\n  ${soloEn.join('\n  ')}`);
  if (soloEs.length) console.error(`\nFaltan en en.json (${soloEs.length}):\n  ${soloEs.join('\n  ')}`);
  process.exit(1);
}

console.log('Paridad correcta.');
