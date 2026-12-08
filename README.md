# Portfolio · borjasanzgresa.com

Web personal de una sola página, bilingüe (ES/EN), con tema claro y oscuro.
Angular 22 · TypeScript · Bootstrap 5 · desplegada en Vercel.

**→ [www.borjasanzgresa.com](https://www.borjasanzgresa.com/)**

> *English: single-page bilingual personal site built with Angular 22 and TypeScript. The
> comments and docs in this repository are in Spanish; the code is not. Sections below cover
> architecture, quality gates and how to run it.*

---

## Por qué este repositorio es público

Es el sitio que enseño a quien quiere ver cómo trabajo, así que el código debería poder mirarse
igual que la web. Lo que hay aquí no es solo una landing: es una aplicación pequeña con decisiones
de arquitectura explicadas, verificaciones automáticas y un historial que muestra cómo evolucionó
desde una primera versión bastante más simple.

---

## Stack

| Pieza | Versión | Nota |
|---|---|---|
| Angular | 22.1 | Standalone, signals, control flow `@if`/`@for`, todos los componentes OnPush |
| TypeScript | 6.0 | `strict` y `strictTemplates` activos |
| Bootstrap | 5.3 | Importado por módulos, no entero; tema vía `data-bs-theme` |
| ngx-translate | 15 | Todo el texto visible pasa por aquí |
| Node | 26.x | Fijado en `engines` y `.nvmrc` |

Sin estado global ni router: es una sola página con navegación por anclas.

---

## La decisión de diseño que importa: la capa de contenido

**TypeScript es estructura. JSON son solo cadenas traducibles.**

Los ids, las rutas de imagen, las urls, el orden, las fechas máquina y las claves de i18n viven en
[`src/app/content/`](src/app/content/); los componentes solo lo consumen. Añadir un proyecto o
actualizar la experiencia es tocar un `.data.ts` y los dos JSON, nunca un componente.

Lo que el tipado impide, que es de lo que más orgulloso estoy:

- Las tecnologías se referencian por `TechId`, una unión de literales. Un id inventado **no
  compila**, en vez de renderizar un hueco silencioso.
- `ProjectMedia` es una unión discriminada, así que el tipo no admite «imagen y vídeo a la vez» ni
  «ninguno de los dos», y obliga a que toda imagen lleve su texto alternativo.
- `attribution` y `licenseUrl` son obligatorios en `TechBadge`: no se puede añadir el logo de una
  marca sin su atribución de licencia.

Antes de esto, la misma tecnología estaba escrita hasta en tres sitios distintos.

---

## Verificaciones automáticas

El CI ejecuta seis pasos. Los tres últimos son propios de este proyecto, y cada uno existe porque
algo se rompió sin que nadie se enterara:

| Comprobación | Qué caza |
|---|---|
| `npm run lint` | ESLint con las reglas de Angular |
| `npx tsc --noEmit` | tipos |
| `npm run build` | es lo único que ejecuta `strictTemplates`: un `.html` puede pasar `tsc` y romper la build |
| [`check-i18n.mjs`](scripts/check-i18n.mjs) | paridad de claves entre `en.json` y `es.json`. Con `useDefaultLang: true` una clave ausente en español cae al inglés **en silencio** |
| [`check-dates.mjs`](scripts/check-dates.mjs) | que las fechas máquina de `content/` digan lo mismo que el periodo que la web muestra. Divergieron una vez sin avisar |
| [`check-cv.mjs`](scripts/check-cv.mjs) | que los PDF del CV existan, quepan en 2 páginas, sean texto extraíble y no vayan por detrás de su fuente |

---

## Estadísticas de uso

Vercel Web Analytics, plan gratuito. Se eligió frente a Google Analytics porque **no usa cookies**:
identifica al visitante con un hash derivado de la petición que se descarta a las 24 h, no guarda
la IP y no cruza datos entre sitios. Al no haber datos personales ni almacenamiento en el
dispositivo, no hace falta banner de consentimiento, que en un portfolio es justo lo que no
quieres. Cuesta 1,3 kB comprimidos.

**Solo visitas.** Los eventos propios (`track()`) existen en el paquete pero son exclusivos del
plan Pro: la [tabla de límites](https://vercel.com/docs/analytics/limits-and-pricing) da
*«Custom Events: –»* para Hobby. Se llegaron a implementar la descarga de CV, el cambio de idioma
y el de tema, y se retiraron al comprobarlo. Volver a ponerlos, si algún día hay Pro, son cuatro
líneas.

En desarrollo no se envía nada: `AnalyticsService` deriva el modo de `isDevMode()` y los eventos se
quedan en la consola.

---

## El CV se genera, no se mantiene

Los dos PDF descargables salen de un Markdown versionado mediante
[`cv-to-pdf.mjs`](scripts/cv-to-pdf.mjs) (Markdown → HTML con plantilla propia → Chrome headless).
El script se ajusta solo para caber en dos páginas, apretando primero el espaciado y solo después
la tipografía, sin bajar nunca de 9,5 pt.

Se versiona el Markdown a propósito: un PDF no se revisa en un `git diff`.

```bash
npm run cv:pdf     # regenera los dos PDF
npm run cv:check   # verifica
```

---

## Arranque

Requiere **Node 26**, la versión de `.nvmrc` (con `fnm` o `nvm`: `fnm use`).

```bash
npm ci
npm start          # http://localhost:4200
npm run build      # dist/portfolio/browser
```

---

## Estructura

```
src/app/
  content/            estructura de contenido: modelos, catálogo de tecnologías y datos
  sections/           presentation, carousel, experience, education, projects, about-me
  components/         core (navbar, footer), shared (timeline, selectores), widgets
  directives/         count-up
  services/           tema, FontAwesome, CV
  pipes/              paragraphs
public/assets/i18n/   en.json · es.json — todo el texto visible
scripts/              generación del CV y comprobaciones del CI
docs/                 auditoría, plan de trabajo, backlog y fuentes del CV
```

---

## Cómo se construyó, y con qué

Las primeras versiones (2024 y principios de 2025) las escribí yo solo. La modernización posterior
—migración de Angular 18 a 22, paso a signals y OnPush, modo oscuro, accesibilidad, la capa de
contenido y las verificaciones automáticas— la hice **emparejado con Claude Code**, y los commits
correspondientes lo indican con `Co-Authored-By`.

Lo digo aquí por dos motivos. El primero es que el historial es público y prefiero explicarlo yo.
El segundo es que me parece parte del trabajo, no algo que ocultar: en
[`.claude/`](.claude/) están las *skills* de dominio, los subagentes y los hooks que escribí para
esa colaboración, incluido uno que **bloquea el commit si la build está rota**. Decidir qué
verificar, qué reglas imponer y qué revisar es donde está el criterio; y en este repositorio esas
decisiones se pueden leer.

---

## Licencia y reutilización

El **código** está bajo licencia MIT (ver [LICENSE](LICENSE)).

El **contenido no**: los textos, las fotografías, el CV y la marca personal son míos y quedan fuera
de esa licencia. Los logotipos de tecnologías pertenecen a sus titulares y se usan bajo sus
respectivas guías de marca; la atribución de cada uno está en el propio sitio y en
[`tech.catalog.ts`](src/app/content/tech.catalog.ts).

### Si quieres usarlo como base para tu portfolio

Adelante, para eso está la licencia. Dos cosas, una obligatoria y otra no:

**Obligatoria.** MIT dice que *«el aviso de copyright y esta nota de permiso se incluirán en todas
las copias o partes sustanciales del software»*. En la práctica: mantén el fichero
[`LICENSE`](LICENSE) tal cual. No es una formalidad, es la condición bajo la que se te cede el uso.

**No obligatoria, pero se agradece.** Un enlace de vuelta a
[borjasanzgresa.com](https://www.borjasanzgresa.com/) o al repositorio.

Y lo que **no** puedes llevarte: sustituye `public/assets/i18n/`, las imágenes de
`public/assets/images/` y `docs/cv/` por lo tuyo. Ahí están mi biografía, mi cara y mi CV, que no
te sirven de nada y no entran en la licencia.

Dónde está declarada la autoría, por si la buscas: en [`LICENSE`](LICENSE), en el campo `author` de
[`package.json`](package.json), en la cabecera de [`src/main.ts`](src/main.ts), en un comentario de
[`src/index.html`](src/index.html) y en el historial de commits.
