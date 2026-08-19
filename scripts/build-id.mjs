/**
 * Escribe `src/app/build-id.ts` con un identificador unico de build.
 *
 * Lo usa el cargador de traducciones para pedir `en.json?v=<id>`. Los JSON de i18n NO llevan hash
 * en el nombre, asi que hasta ahora la unica defensa contra servir texto viejo era la cabecera
 * Cache-Control, y una cabecera solo protege a partir del momento en que se despliega: un
 * navegador que ya tenia el fichero con la regla anterior (max-age=86400 y
 * stale-while-revalidate=604800) podia seguir sirviendo una copia de hasta una semana.
 *
 * Eso se vio en produccion: una pagina con las traducciones de hace dias, sin las claves de la
 * seccion de formacion ni las de dos proyectos.
 *
 * Con el sello en la URL el problema desaparece de raiz: cada despliegue cambia la URL, asi que no
 * hay entrada de cache que reutilizar. Se ejecuta en `prebuild`, de modo que Vercel lo regenera en
 * cada despliegue sin que haya que acordarse de nada.
 */
import { writeFileSync } from 'node:fs';

const id = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);

writeFileSync('src/app/build-id.ts', `// GENERADO por scripts/build-id.mjs en cada build. No editar a mano.
export const BUILD_ID = '${id}';
`);

console.log(`build-id: ${id}`);
