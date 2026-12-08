# CLAUDE.md — Portfolio de Borja Sanz Gresa

Web personal de una sola página, desplegada en Vercel (proyecto `portfolio`) en
https://www.borjasanzgresa.com/.

## Stack real (verificado en `package.json`, no supuesto)

| Pieza | Versión | Nota |
|---|---|---|
| Angular | **22.1** | Soporte activo hasta 06/2027, LTS hasta 06/2028 |
| Node | **26.x** | Fijado en `engines` y `.nvmrc`. `engines` manda sobre Vercel |
| TypeScript | ~6.0.3 | `strict` + `strictTemplates` activos |
| RxJS | ~7.8 | Uso mínimo: solo `CountUpDirective` |
| zone.js | ~0.15.1 | `provideZoneChangeDetection({ eventCoalescing: true })` |
| Bootstrap | ^5.3.2 | CSS **y** JS (scripts globales en `angular.json`) |
| ng-bootstrap | ^21.0.0 | Solo se usa `[ngbCollapse]` en el navbar |
| ngx-translate | ^15.0.0 | Todo el texto visible pasa por aquí. **Sin migrar** (etapa 4) |
| FontAwesome | ^6.5.2 | Se cargan `fas`+`far`+`fab` **enteros**, y **los iconos no se renderizan** |
| youtube-player | ^22.1.2 | Tres vídeos en la sección de proyectos |

**Cambio de detección desde Angular 22:** el defecto pasó a ser OnPush, y la migración marcó los
13 componentes con `ChangeDetectionStrategy.Eager` para preservar el comportamiento. Pasar a
OnPush va detrás de la migración a signals; hacerlo antes rompe el render de los tres componentes
que miden el DOM a mano.

**Sin linter. Sin un solo test.** No hay `.eslintrc`, ni target `lint` en `angular.json`, ni
ningún `*.spec.ts`. No digas "el lint pasa" ni "los tests pasan": no existen.

## Comandos

```bash
npm ci                                   # instalar (usa package-lock.json)
npm start                                # dev server en http://localhost:4200
npm run build                            # build de producción -> dist/portfolio/browser
npx tsc --noEmit -p tsconfig.app.json    # solo tipos (NO valida plantillas)
npm test                                 # Karma; ahora mismo no hay nada que ejecutar
```

**`npm run build` es el único gate real.** Es lo único que ejecuta `strictTemplates`, así que un
cambio en un `.html` puede pasar `tsc` y romper la build. Un cambio no está verificado hasta que
`npm run build` pasa.

## Arquitectura

```
src/app/
  app.component.*        una sola página; monta todas las secciones
  app.config.ts          providers (router vacío, http, ngx-translate)
  app.routes.ts          VACÍO — no hay routing
  content/               TODA la estructura de contenido (etapa 5)
    models/              interfaces: TechBadge, TimelineEntry, Project, Metric...
    tech.catalog.ts      las 12 tecnologias, con su atribucion de marca
    *.data.ts            experiencia, formacion, proyectos, carruseles, redes, menu
  sections/              presentation, carousel, experience, education, projects, about-me
  components/core/       navbar, footer
  components/shared/     timeline, language-selector, theme-toggle
  components/widgets/    button, card, circular-button
  directives/            count-up
  services/              fontawesome, theme, cv, icon.util
public/assets/i18n/      en.json, es.json  <- TODO el texto visible
```

### La capa de contenido manda

**TS = estructura. JSON = solo cadenas traducibles.** Ids, rutas de imagen, urls, orden, fechas
maquina y claves de i18n viven en `src/app/content/`; los componentes solo lo consumen. Actualizar
la experiencia o anadir un proyecto es tocar un `.data.ts` y los dos JSON, **nunca un componente**.

Tres reglas que se rompen con facilidad:

- **Las claves de cuerpo (`text`) son SIEMPRE `string[]`**, aunque solo tengan un parrafo.
  `scripts/check-i18n.mjs` verifica la paridad de claves, no esto.
  Las plantillas recorren el resultado con `@for`, y `@for` sobre una `string` itera sus
  **caracteres**: una clave que no resuelve se pintaba en vertical, una letra por parrafo,
  reventando la seccion. Por eso todo `| translate` que se vaya a iterar pasa antes por
  **`| paragraphs`** (`src/app/pipes`), que normaliza a `string[]`. Si anades un bucle nuevo sobre
  una traduccion, encadena el pipe; no es decoracion.
- **Las tecnologias se referencian por `TechId`**, que es una union de literales. Un id inventado
  es un error de compilacion, que es justo lo que se busca.
- **`attribution` y `licenseUrl` son obligatorios** en `TechBadge`. No es un descuido del tipo: es
  lo que impide anadir un logo sin su atribucion de marca.

Todos los componentes son **standalone**; no hay NgModules. Las plantillas ya usan el control flow
nuevo (`@if`/`@for`/`@switch`). Cada carpeta tiene un `index.ts` de barril y los imports van por
ahí; respétalo.

## Convenciones

- Componentes standalone, sufijo `.component.ts`, prefijo de selector `app-`.
- SCSS por componente, encapsulación por defecto. Indentación de 4 espacios en `.scss`,
  2 en `.ts`/`.html` (ver `.editorconfig`).
- Bootstrap primero para maquetar; SCSS propio solo para lo que Bootstrap no cubre.
- Todo texto visible es una clave de i18n. Nunca literales en plantillas.
- Al tocar contenido, `en.json` y `es.json` se editan **siempre a la vez**: `useDefaultLang: true`
  hace que una clave que falte en español caiga a inglés en silencio.

## Cosas que no se tocan

1. **`cv-optimizer` es de solo lectura.** Está adjunto como directorio adicional para consultar
   información profesional. Nunca escribas ahí. Hay un hook que lo bloquea.
2. **No copies contenido de `cv-optimizer` a la web** salvo que se pida explícitamente. El volcado
   de contenido nuevo es una iteración aparte (se guía por un informe de contenido privado, fuera del repositorio).
3. **`public/assets/files/CV_Portfolio_{EN,ES}.pdf`** — los nombres están acoplados a
   `CvService`, que los construye a partir de `localStorage['lang']`. Renombrar un PDF rompe la
   descarga. **No se editan a mano: se generan con `/cv`** (ver más abajo).
4. **Los textos de atribución de logos** en `app.component.ts` (`expertiseCarouselItems`,
   `furtherKnowledgeCarouselItems`) son cumplimiento de licencias de marca, no relleno. No los
   resumas ni los borres.
5. **`package-lock.json`** entra en cada commit que toque dependencias. Es lo que hace reversible
   una migración.
6. No introduzcas NgModules ni vuelvas a `*ngIf`/`*ngFor`.

## Node y despliegue — resuelto

Vercel deshabilita Node.js 20 el **1 de octubre de 2026**. **Ya está desbloqueado:** el proyecto
está en Angular 22 con `engines: { "node": "26.x" }` y `.nvmrc` con `26.14.0`. El campo `engines`
manda sobre el dashboard de Vercel en el siguiente despliegue.

**Por qué 26 y no 24 (decidido el 08/12/2026):** Node 26 es Active LTS desde el 28/10/2026 y es la
versión por defecto de Vercel (que admite 22.x, 24.x y 26.x); Node 24 pasó a Maintenance el
20/10/2026. En local la versión la pone `fnm` leyendo `.nvmrc` al entrar en la carpeta.

Angular 22 exige Node `^22.22.3 || ^24.15.0 || >=26.0.0`. **Usa la de `.nvmrc` en local** (`fnm use`);
con el 22.12.0 anterior el CLI aborta.

`vercel.json` existe y es deliberadamente mínimo: **solo cabeceras de caché**.
**No fija `outputDirectory` ni `framework` a propósito** — el proyecto tiene todos los Override
apagados en el dashboard y el preset de Angular autodetecta `dist/portfolio/browser`
correctamente. Fijarlo a mano cambiaría una autodetección que acierta por un valor rígido.
(`"rewrites": []` se probó y **no** desactiva el catch-all de Vercel; se quitó por ser una clave
muerta. Las rutas desconocidas siguen devolviendo 200 con el index.)

Cuatro reglas de caché, y el orden del array importa porque la última que casa gana:

| `source` | `Cache-Control` | Por qué |
|---|---|---|
| `/(.*)\.(js\|css)` | `max-age=31536000, immutable` | llevan hash del build |
| `/assets/(.*)` | `max-age=86400, stale-while-revalidate=604800` | imágenes y PDFs, cambian poco |
| `/index.html` | `max-age=0, must-revalidate` | apunta a los bundles hasheados |
| `/assets/i18n/(.*)` | `max-age=0, must-revalidate` | **no llevan hash** |

Y como una cabecera solo protege **a partir del despliegue en que se pone**, el cargador de
traducciones pide `en.json?v=<BUILD_ID>`. El sello lo genera `scripts/build-id.mjs` en el
`prebuild`, asi que cada despliegue cambia la URL y no hay entrada de cache vieja que reutilizar.
Hizo falta: un navegador con la regla anterior (`stale-while-revalidate=604800`) siguio sirviendo
un `en.json` de dias antes, sin las claves de Formacion ni las de dos proyectos.

Los JSON de i18n son la excepción importante: al no pasar por el hashing del build, con la regla
genérica de `/assets/*` un cambio de texto tardaba **hasta un día** en verse y parecía un despliegue
fallido. Pasó de verdad al desplegar la sección de Formación. Por eso su regla va **después** de la
de `/assets/(.*)`, para ganarle. Detalle y método de verificación en
`.claude/skills/contenido-i18n/SKILL.md`.

## El CV descargable se genera, no se mantiene

Los dos PDF de `public/assets/files/` salen de `../cv-optimizer/knowledge/cv-base.md`, que es la
fuente de verdad profesional. El comando es **`/cv`** (`.claude/commands/cv.md`).

```bash
npm run cv:pdf     # regenera los dos PDF desde docs/cv/*.md y sella el hash del catalogo
npm run cv:check   # verifica (tambien corre en CI)
```

Cadena completa: `cv-base.md` -> `docs/cv/cv-generico-{es,en}.md` -> `CV_Portfolio_{ES,EN}.pdf`.
El Markdown intermedio se versiona a propósito: un PDF no se revisa en un `git diff`, y un CV que
se regenera sin poder ver qué cambió es justo el problema que esto viene a resolver.

**`cv-optimizer` es de solo lectura, también aquí.** El comando lee su conocimiento y no escribe
nada ahí.

**No se usa su `/optimizar`**: ese pipeline está construido alrededor de una oferta (input
obligatorio, cribado de viabilidad, investigación de la empresa, QA contra las keywords de la
oferta, reporte de alineación puntuado) y deriva el idioma de la oferta, produciendo **un** CV
cuando la web necesita dos. Inventar una "oferta genérica" para poder usarlo es la peor opción:
aplicaría con toda diligencia unas keywords inventadas y el sesgo no se notaría.

Tres decisiones que están tomadas y no se reabren sin motivo:

- **Formato ATS plano**, el mismo que un CV de candidatura: una columna, sin imágenes, texto
  extraíble, máximo 2 páginas. El reclutador que lo descarga suele volcarlo a su propio ATS.
- **Sin teléfono.** Este PDF lo descarga cualquiera y es indexable; el que se manda a una empresa
  concreta sí lo lleva. Sí van email, web, LinkedIn y GitHub.
- **La titulación técnica va primero** en Formación, no la más reciente. Es la §4.5 de la skill
  `cv-optimization`, y contradice a propósito el orden cronológico que usa la web: son dos
  documentos con trabajos distintos.

`scripts/check-cv.mjs` comprueba lo mecánico: páginas, ausencia de imágenes, fuentes embebidas, que
no se cuele el teléfono, que el PDF no sea más antiguo que su Markdown, que el titular del CV
coincida con `role` de los JSON de i18n, y que `cv-base.md` no haya cambiado desde la última
generación (esto último se salta si `cv-optimizer` no está accesible, como en CI).

## Estadisticas de uso

Vercel Web Analytics (`@vercel/analytics`), plan gratuito de Hobby: 50.000 eventos al mes y 1 mes
de retencion. Vive en `AnalyticsService`, que lo arranca `AppComponent`.

**Solo paginas vistas. Los eventos propios son de pago** y no se usan: la tabla de
https://vercel.com/docs/analytics/limits-and-pricing da "Custom Events: -" para Hobby, y la propia
documentacion lista "send custom events" entre los motivos para pasar a Pro. Se implementaron
`cv_download`, `language_change` y `theme_change` y se retiraron al verificarlo: no aportaban nada
y no hay garantia de que no consumieran cuota. **No los vuelvas a anadir sin comprobar el plan.**

Lo que si hay que respetar:

- **El modo se deriva de `isDevMode()`**, no de la deteccion automatica del paquete. Esa se apoya
  en variables tipo `NODE_ENV` que un build de Angular no expone al navegador, asi que sin esto
  una sesion de `ng serve` contaria como trafico real.
- **Nunca pasar datos personales a la analitica.** La herramienta no los recoge por diseno y no
  vamos a introducirlos nosotros por la puerta de atras.

La nota del pie (`privacy` en los JSON de i18n) no es obligatoria, porque sin cookies ni datos
personales no hay deber de consentimiento. Esta porque cuesta una linea.

## Infraestructura de agentes de este repo

- **`.mcp.json`** → servidor MCP `angular-cli` (`npx -y @angular/cli@22 mcp`). Da acceso a la
  documentación oficial, la guía de best practices y el analizador de migración a OnPush/zoneless.
  **Úsalo antes de decidir sobre cualquier API de Angular**; no cites APIs de memoria.

  Va fijado al major del proyecto (22) y no a `@latest`, para que un major nuevo del CLI no cambie
  las respuestas sin que se note. `ng mcp` existe desde el CLI 20.2.
- **`.claude/skills/`** → `angular-moderno`, `typescript-estricto`, `migracion-angular`,
  `a11y-rendimiento`, `estilos-bootstrap-scss`, `contenido-i18n`.
- **`.claude/agents/`** → `explorador` (solo lectura), `revisor-angular` (revisión),
  `verificador` (build/tipos/tests), `auditor-visual` (navegador real).
- **`.claude/hooks/`** → bloqueo de escrituras en `cv-optimizer`; bloqueo de `git commit` con la
  build rota (escape: `[skip-build]` en el mensaje).
  Son scripts de bash (`.sh`) que necesitan `jq`; la build se lanza con la versión de `.nvmrc` vía
  `fnm`. Si no pueden verificar (sin `jq`, sin `node_modules`, sin npm), avisan y no bloquean.

## Reglas de trabajo

- Todo lo que afirmes sobre el código viene de haberlo leído. Cita `archivo:línea`.
- Verifica versiones y compatibilidades contra la web (angular.dev/reference/versions), no contra
  la memoria del modelo. La matriz cambia en cada release.
- Un bug visual no se confirma leyendo CSS. Se confirma en el navegador, o se marca como
  hipótesis sin confirmar.
- Migración de patrones y cambio de contenido **nunca** en el mismo commit.
- Un major de Angular por commit, con `package-lock.json` incluido.
