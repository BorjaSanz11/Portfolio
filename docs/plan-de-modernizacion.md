# Plan de cambios — Portfolio

**Fecha:** 17 de agosto de 2026 · **Estado: pendiente de tu visto bueno. No se ejecuta nada.**
Entrada: `auditoria.md` (hallazgos técnicos) y un informe de contenido privado, fuera del repositorio (iteración siguiente).

---

## La restricción que ordena todo el plan

**Quedan ~6 semanas** hasta el 1 de octubre de 2026. Y el arreglo obvio no funciona:

| Angular | Node soportado |
|---|---|
| **18.2 ← actual** | `^18.19.1 \|\| ^20.11.1 \|\| ^22.0.0` — **Node 24 no** |
| 19.2 | igual — **Node 24 no** |
| 20.x / 21.x | `^20.19.0 \|\| ^22.12.0 \|\| **^24.0.0**` |
| 22.x | `^22.22.3 \|\| **^24.15.0** \|\| ^26.0.0` |

**Poner `engines: {"node":"24.x"}` hoy rompe la build antes de desbloquear nada.** La etapa que tú
planteabas como «1. Desbloquear el despliegue» **no es independiente de la 2**: depende de ella.
Por eso aquí van fusionadas en la Etapa 2.

Node 20 además **ya está EOL desde abril de 2026**. La fecha de Vercel es la consecuencia, no la
causa: no tienes hasta octubre para empezar, tienes hasta octubre para haber terminado.

---

## Destino: Angular 22

Cambio respecto al planteamiento inicial, y el motivo es de calendario:

| | Angular 20 | Angular 21 | **Angular 22** |
|---|---|---|---|
| Estado | LTS | LTS (activo terminó 06/2026) | **Activo** |
| Fin de soporte | **28-nov-2026** | 06/2027 | **06/2028** |
| Margen desde hoy | **3 meses** | ~10 meses | **~22 meses** |

Parar en 20 es aterrizar en algo que caduca en tres meses. El salto 21→22 es el más barato de los
cinco y **todas** las dependencias de terceros tienen ya release para 22 (verificado una a una:
ng-bootstrap 21.0.0, angular-fontawesome 5.1.0, youtube-player 22.1.2, ngx-translate 18,
zone.js 0.16.2). No hay ningún bloqueante externo.

**Consecuencia que no estaba prevista: tu Node local (22.12.0) también se queda corto.** Angular 22
exige `^22.22.3 || ^24.15.0`. Hay que subir la máquina de desarrollo, no solo Vercel.

---

## Resumen de etapas

| # | Etapa | Rama | Esfuerzo | Riesgo | ¿Imprescindible? |
|---|---|---|---|---|---|
| 0 | Línea base y limpieza de coste cero | `chore/baseline-limpieza` | 1-2 h | **Nulo** | **Sí** |
| 1 | Metadatos, robots y caché | `fix/seo-vercel` | 2-3 h | Bajo | **Sí** |
| 2 | **Angular 18→22 + Node 24** | `chore/angular-22` (5 commits) | 2-3 días | **Alto** | **Sí — con fecha** |
| 3 | Bugs visuales y accesibilidad | `fix/visual-a11y` | 2-3 días | Medio | **Sí** |
| 4 | Modernización de patrones | `refactor/signals` | 3-4 días | Medio | No |
| 5 | Capa de contenido | `refactor/content-layer` | 2 días | Bajo | No (pero habilita el resto) |
| 6 | Rendimiento y SEO técnico | `perf/bundle` | 2-3 días | Medio | Parcial |
| 7 | Tests y CI | `chore/testing-ci` | 2-3 días | Bajo | Parcial |
| — | **Volcado de contenido** | — | — | — | **FUERA DE ESTA ITERACIÓN** |

**Si vas justo de tiempo: 0 → 2 → 1 → 3.** Todo lo demás puede esperar sin consecuencias.

---

# Etapa 0 · Línea base y limpieza de coste cero

**Rama:** `chore/baseline-limpieza` · **Esfuerzo:** 1-2 h · **Riesgo: nulo** · **Imprescindible**

Va primero porque sin línea base no puedes demostrar ninguna mejora después, y porque hay
eliminaciones que **no requieren migrar nada**.

### Qué se toca

**Commit 0.1 — Capturar la línea base** (no toca código)
Guardar en `docs/baseline/`: salida de `npm run build`, tamaños de bundle, e informe de Lighthouse
sobre el build de producción servido en local. **Sin el "antes", el "después" no demuestra nada.**

**Commit 0.2 — Borrar tres dependencias muertas**
`@angular/animations`, `@angular/platform-browser-dynamic` y `@angular/localize`. Verificado: cero
imports en `src/`, cero `$localize`, cero atributos `i18n=`. Incluye quitar las 6 referencias a
localize (`angular.json:25,88`, los dos `tsconfig`, `main.ts:1`, `package.json`) y el target
`extract-i18n` vacío.

**Commit 0.3 — Recoger los 14 patches gratis de la rama actual**
`18.2.0` → `18.2.14`. Es la misma rama EOL, sin cambios de API.

**Commit 0.4 — Borrar los 27 assets huérfanos** (≈965 KiB)
**Ojo:** `Rancher-big.png` y `Rancher.png` **ambos se usan**. No los toques.

**Commit 0.5 — Borrar código muerto sin riesgo**
`app.component.scss` entero (52 líneas, ninguna clase se usa ahí), las 100 reglas `:nth-child` del
timeline, los 3 `.scss` vacíos con su `styleUrl`, las 4 utilidades de color sin usar, los 2
`TranslateService` inyectados y nunca usados, `provideRouter` + `app.routes.ts`.

**Commit 0.6 — Declarar la dependencia fantasma**
`@fortawesome/fontawesome-svg-core` se importa y **no está en `package.json`**. Declararlo ahora
evita que la limpieza de `angular-fontawesome` (etapa 6) rompa la build.

### Verificación
`npm run build` pasa · el aviso de budget de `timeline.component.scss` **debe desaparecer** ·
revisión visual rápida de carrusel y proyectos.

### Reversión
`git revert` de cualquier commit por separado. Son independientes entre sí.

---

# Etapa 1 · Metadatos, robots y caché

**Rama:** `fix/seo-vercel` · **Esfuerzo:** 2-3 h · **Riesgo: bajo** · **Imprescindible**

Va antes de la migración de Angular porque **no toca código Angular** y arregla el fallo con más
impacto real por menos esfuerzo de todo el informe.

### Qué se toca

**Commit 1.1 — Open Graph, Twitter Card, description, canonical, JSON-LD**
Todo en `src/index.html`, estático. Requiere crear una imagen `og-card.png` de 1200×630.
La URL de `og:image` **debe ser absoluta**: los scrapers no resuelven rutas relativas.

**Commit 1.2 — `public/robots.txt` y `public/sitemap.xml`**
Al ir en `public/`, el handler de filesystem de Vercel los sirve **antes** del rewrite.
Honestidad: para una sola URL el sitemap vale casi cero. El `robots.txt` sí importa.

**Commit 1.3 — `vercel.json`**
Tres cosas: desactivar el catch-all con `"rewrites": []`, cabeceras de caché diferenciadas, y
versionar la configuración que hoy solo vive en el dashboard.

⚠️ **Antes de fusionar, confirma en el dashboard de Vercel el `outputDirectory` efectivo.**
`vercel.json` **manda sobre el dashboard**; ponerlo mal tumba el sitio. El actual funciona.

⚠️ `immutable` **solo** para `.js`/`.css` (llevan hash). Para `/assets/*`,
`stale-while-revalidate` — nada bajo `public/` lleva fingerprint, y con `immutable` un cambio de
foto tardaría un año en verse.

### Verificación
`curl -I` sobre los assets → `max-age=31536000` · `/ruta-inexistente` → **404**, no 200 ·
`/robots.txt` → texto plano · [Post Inspector de LinkedIn](https://www.linkedin.com/post-inspector/)
y [Rich Results Test](https://search.google.com/test/rich-results).

### Reversión
Borrar `vercel.json` restaura el comportamiento por defecto. Revert limpio.

---

# Etapa 2 · Angular 18 → 22 y Node 24

**Rama:** `chore/angular-22` · **Esfuerzo:** 2-3 días · **Riesgo: ALTO** · **Imprescindible, con fecha**

La etapa que desbloquea el despliegue. **Un major por commit**, con `package-lock.json` incluido y
build verde entre cada uno.

### Paso previo, fuera del repo

**Subir el Node local a 24 LTS (≥24.15.0).** Sin esto no se puede llegar a Angular 22, y además
desbloquea `@angular/cli@latest` para el MCP.

### Qué se toca — cinco commits

| Commit | Angular | TS | zone.js | ng-bootstrap | fontawesome | youtube-player |
|---|---|---|---|---|---|---|
| 2.1 | 19.2.25 | 5.5–5.8 | ~0.15.0 | 18.x | 1.0.0 | 19.x |
| 2.2 | 20.3.28 | 5.8.x | ~0.15.0 | 19.x | 2.x/3.x | 20.x |
| 2.3 | 21.2.20 | 5.9.x | ~0.15/0.16 | 20.x | 4.0.0 | 21.x |
| 2.4 | **22.1.2** | **6.0.x** | ~0.16.2 | **21.0.0** | **5.1.0** | **22.1.2** |

**Las dependencias acopladas suben en el MISMO commit que el core**, o el build peta por peer deps.

**Commit 2.5 — Fijar Node 24, solo ahora**
`engines: { "node": "24.x" }` en `package.json` + `.nvmrc` con `24`.
El campo `engines` **sobrescribe** el dashboard de Vercel en el siguiente despliegue.
**Con esto queda cerrado el plazo del 1 de octubre.**

**Opcional dentro de esta etapa (commit aparte):** migrar los builders a `@angular/build` y
eliminar `@angular-devkit/build-angular`, que está **deprecada en npm**. Se lleva por delante la
mayor parte de los 92 hallazgos de `npm audit`. Hacerlo en el salto a 20 o 21.

### Trampas conocidas

- ⚠️ **No subas TypeScript a `latest`.** `npm view typescript version` devuelve **7.0.2**, que
  **ningún Angular soporta**. Angular 22 exige `>=6.0.0 <6.1.0`. Fija `~6.0.0` y deja mandar a
  `ng update`.
- ⚠️ **No toques `@popperjs/core`.** `latest` es 2.11.8 y ahí se queda: es el peer exacto que piden
  Bootstrap y ng-bootstrap, aunque el paquete lleve congelado desde 2023.
- ⚠️ **ngx-translate NO se toca aquí.** Va en la etapa 4, en su propio commit.
- ⚠️ `styles.scss` usa `@import 'bootstrap/scss/bootstrap'`, deprecado en Dart Sass. Si algún salto
  empieza a avisar, **no lo arregles dentro del `ng update`**: `@use` cambia las reglas de
  visibilidad de variables y necesita su propio commit.

### Verificación — entre CADA salto, sin excepción

```bash
npm run build     # ÚNICO gate que valida plantillas (strictTemplates)
npm start         # y revisar a ojo las 5 secciones, en los 2 idiomas
```

**No hay tests.** La validación manual no es opcional aquí: es lo único que hay.

### Reversión
Cada salto es un commit único. `git reset --hard` al anterior + `npm ci`. **Por eso
`package-lock.json` entra en cada commit.** Si un salto se atasca, se puede parar en 20 o 21 y
seguir: ambos soportan Node 24 y desbloquean el despliegue. Angular 22 es lo deseable, no lo
mínimo.

---

# Etapa 3 · Bugs visuales y accesibilidad

**Rama:** `fix/visual-a11y` · **Esfuerzo:** 2-3 días · **Riesgo: medio** · **Imprescindible**

Va después de la migración para no arreglar dos veces lo que las migraciones automáticas puedan
tocar.

### Commit 3.1 — Los dos bloqueantes de los bocadillos

Causa raíz común: `onResize()` muta el estado **dentro de `ngZone.runOutsideAngular()`**, así que
la detección de cambios nunca corre y el `@if (screenWidth >= 768)` no se reevalúa.

- Sacar la mutación de `screenWidth` fuera de `runOutsideAngular` (o usar un signal).
- Restar el rect del `offsetParent` en `updateSpeechBubblePositions()`.
- Sustituir `window.addEventListener('resize')` por `ResizeObserver` + `DestroyRef.onDestroy()`,
  que de paso arregla los tres listeners que nunca se eliminan.

**Verificación específica:** cargar a 1024 → estrechar a 375 → `scrollWidth - clientWidth` debe ser
**0** y los bocadillos deben **desaparecer del DOM**. Y: scroll a 1000 → resize → volver arriba →
los bocadillos deben seguir donde estaban.

### Commit 3.2 — Layout

- `inset-0` no existe (es sintaxis de Tailwind) → sustituir por `top-0 start-0 w-100 h-100`.
  **Esto es lo que hace aparecer el fondo animado, que nunca se ha visto.** Borrar `border-box` y
  `custom-gradient`, que tampoco existen.
- Unificar el `z-index` de los tres bocadillos (el 1 tiene `z-n1` y queda tapado).
- `scroll-padding-top: 70px` en el `html` → la barra fija deja de tapar los títulos.
- Subir el breakpoint del timeline de 600 a 768 px.
- Arreglar `.value-proposition`, que se **estrecha un 37 % al ensanchar** la ventana 1 px.
- Renombrar `.carousel-item` y `.tooltip`, que colisionan con clases de Bootstrap.
- `max-height` → `max-height.px`.

### Commit 3.3 — Accesibilidad estructural

- **Jerarquía de encabezados:** un `h1`, `h2` por sección, `h3` dentro de las tarjetas. Hoy el
  árbol empieza en `h4` y solo existe dentro de los proyectos.
- Añadir `id="navbarNav"` y `[attr.aria-expanded]="!isCollapsed"`; quitar `data-bs-toggle` y
  `data-bs-target`, que apuntan a un id inexistente y compiten con `[ngbCollapse]`.
- `<li>` fuera de lista → `<span>`. `<button>` dentro de `<a>` → uno de los dos.
- Quitar `tabindex="0"` de `<main>`.

### Commit 3.4 — Accesibilidad de interacción

- Restaurar el foco visible del toggler (`:focus-visible` con anillo propio en vez de
  `outline: none !important`).
- Tooltips con `:focus-visible`, no solo `:hover`.
- `aria-label` en los botones de idioma — hoy su nombre accesible es cadena vacía. **Usa las claves
  `languages.english` / `languages.spanish`, que ya existen y nadie usa.**
- `alt=""` en las 2 imágenes del timeline y en la tarjeta con `alt="undefined"`.
- `preventDefault()` (o `<button>`) en el CV del pie, que hoy recarga la página.
- Sincronizar `document.documentElement.lang` con el idioma activo.

### Commit 3.5 — Contraste y movimiento

- **Un solo cambio resuelve los dos fallos de contraste:** sustituir `text-secondary` (`#6c757d`)
  por `#5a6268` o más oscuro sobre los cremas de marca. Pasa de 3.80 y 4.31 a >4.5.
- `@media (prefers-reduced-motion: reduce)` sobre las 5 animaciones infinitas propias.
  **No toques los iconos de FontAwesome: ya están cubiertos** por su propia media query.
- Bonus: las formas de fondo animan `left`/`top` (fuerzan layout cada frame) en vez de `transform`.

### Commit 3.6 — Renombrar `@Output() click` → `clicked`

Radio de 7 plantillas. **Al renombrar, borrar los seis `$event.stopPropagation()`**, que solo
existían como parche contra el doble disparo.

**Verificación:** cada clic debe ejecutar el handler **una vez**. Comprobable con un `console.count`
temporal en `useLanguage()`, que hoy corre dos veces por clic.

### Verificación de la etapa
`npm run build` · barrido en los 8 anchos (375/600/601/767/768/1024/1366/1440) en **ambos idiomas**
· recorrido completo con Tab · Lighthouse a11y comparado con la línea base de la etapa 0.

### Reversión
Seis commits pequeños e independientes. Revert individual.

---

# Etapa 4 · Modernización de patrones

**Rama:** `refactor/signals` · **Esfuerzo:** 3-4 días · **Riesgo: medio** · **OPCIONAL**

Recortable si vas justo. Nada aquí arregla un bug visible; es salud a medio plazo.

**Orden obligatorio: signals primero, OnPush después.** Poner OnPush antes rompe el render, porque
tres componentes mutan campos de plantilla desde handlers registrados fuera del flujo de Angular.

- **4.1** — Borrar las 32 constantes `const … : any` y meter los símbolos directo en `imports`.
- **4.2** — `inject()` en las 6 clases con inyección por constructor.
- **4.3** — `input()` / `output()` / `viewChild()`. Esto elimina los 10 `!` de aserción y convierte
  en **errores de compilación** los tres ViewChild que hoy mienten en silencio.
- **4.4** — Signals en los componentes hoja primero (`Button`, `CircularButton`, `Timeline`).
- **4.5** — Signals en los tres que miden el DOM (`Card`, `Presentation`, `Carousel`).
- **4.6** — `OnPush` componente a componente, **solo detrás de signals**.
- **4.7** — `ngx-translate` 15 → 18, **commit propio, nunca dentro de un salto de Angular**.
  Toca 11 archivos y elimina `TranslateModule`. ⚠️ `useDefaultLang: true` desaparece: hay que
  reproducir ese comportamiento con `fallbackLang` o una clave ausente en español mostrará la clave
  cruda en vez de caer a inglés. **Se puede escalar en v16/v17 primero** (peer `>=16`, compatible)
  para separar el renumerado de la reescritura.

**Zoneless queda FUERA de esta iteración.** Dos bloqueantes reales: `dom.watch()` de FontAwesome y
el JS global de Bootstrap. Se puede replantear después de la etapa 6, que elimina ambos.

**Verificación:** `npm run build` tras cada commit · barrido visual · `npx tsc --noEmit`.
**Reversión:** commits pequeños; el de ngx-translate es el único con radio grande.

---

# Etapa 5 · Capa de contenido — ✅ HECHA (19/08/2026)

**Rama:** `refactor/content-layer` · **Esfuerzo:** 2 días · **Riesgo: bajo** · **OPCIONAL**

Modelo completo en `auditoria.md`, sección «Arquitectura de contenido».

- **5.1** — Crear `src/app/content/` con las interfaces y el catálogo de tecnologías.
- **5.2** — Mover experiencia, proyectos, métricas, redes y navegación. **Unificar el `socials`
  duplicado** y extraer `downloadCV()` a un `CvService`.
- **5.3** — Normalizar todas las claves de cuerpo a `string[]`, **borrar `TypeofPipe`** y el bloque
  `@if (parts | typeof:'string')` duplicado en 3 plantillas.
- **5.4** — Calcular los años de experiencia desde `endDate: null`.

> ⚠️ **El texto se migra LITERAL. Ni una palabra distinta.** Si el diff de `en.json`/`es.json`
> muestra un cambio de contenido, está mal hecho. Mezclar arquitectura y contenido hace el diff
> irrevisable.
>
> Única excepción autorizada: la métrica de años, que pasa de constante a cálculo.

**Verificación:** `git diff` de los JSON debe mostrar **solo reordenación y cambios de `string` a
`string[]`**, cero cambios de redacción. Comparación visual antes/después de las 4 secciones.

**Reversión:** revert limpio; nada fuera de `content/` cambia de comportamiento.

---

# Etapa 6 · Rendimiento y SEO técnico

**Rama:** `perf/bundle` · **Esfuerzo:** 2-3 días · **Riesgo: medio** · **PARCIALMENTE imprescindible**

- **6.1 — FontAwesome: los 16 iconos sueltos, fuera `dom.watch()`.** 🔴 **Lo imprescindible de esta
  etapa, y ha subido de prioridad: es un arreglo funcional, no una optimización.**

  Descubierto ejecutando la Etapa 0: **los 21 iconos del sitio en producción están en blanco.**
  `dom.watch()` no convierte nada, cero webfonts cargadas, caja de 0×0. Se embarcan 1,6 MB de
  iconos **para no mostrar ninguno**. Reproducido en `main`, así que es preexistente.

  Al reescribir con importaciones sueltas y `<fa-icon>`, **el criterio de éxito es que los iconos
  aparezcan**, no solo que el bundle baje. Debería además llevarse `main.js` de ~1,98 MB a
  ~250-350 KB.

  ⚠️ Los modificadores `fa-2x`/`fa-bounce`/`fa-beat`/`fa-flip` **no se traducen solos**, y los
  iconos guardados como cadenas en objetos de datos pasan a `IconProp` (toca 3 componentes).
  ⚠️ Las clases actuales mezclan sintaxis de FA5 (`fab`, `fas`) y FA6 (`fa-solid`, `fa-brands`).
  Esa mezcla es sospechosa de ser la causa raíz; confírmalo antes de reescribir.
- **6.2 — Quitar Popper (100 % código muerto) y decidir sobre ScrollSpy.** Popper no lo usa nada:
  no hay dropdowns, tooltips ni popovers. Si ScrollSpy tampoco resalta la sección activa, fuera
  `bootstrap.min.js` entero (80 KB).
- **6.3 — `NgbModule` → `NgbCollapse`.** Una línea.
- **6.4 — Imágenes.** `profile.png` (el LCP, 290 KB) a AVIF/WebP con `NgOptimizedImage` +
  `priority`. `brand_logo.png` (53 KB para 60 px) redimensionado. `FV_w60.jpg` (21 KB para 60×52)
  recomprimido. **No migres los logos del carrusel a SVG: pesan más.**
- **6.5 — `@defer (on viewport)` en los tres `<youtube-player>`.** El más lento tarda 5.487 ms y
  está a 3.800 px del inicio. El `@placeholder` debe reservar el mismo espacio o genera CLS.
- **6.6 — Recortar Google Fonts a solo Lora** (hoy 146 `@font-face` para usar una) + `preconnect`.
- **6.7 — `flag-icons`: dos SVG locales.** `es.svg` pesa **91 KB** para un botón de 32×24 px.
- **6.8 — Bajar los budgets** a 600 kB / 800 kB. **Solo después de 6.1**, o rompes el build.
- **6.9 — Bootstrap CSS por módulos.** ⚠️ **El último y el más arriesgado.** Bootstrap usa clases
  que no se ven por grep, sobre todo las que ng-bootstrap inyecta y las compuestas en `[ngClass]`
  dinámicos. Hay que validarlo sección por sección, no solo con que la build pase. Si vas justo,
  **córtalo**: son 37 kB en brotli y la caché de la etapa 1 los amortiza.

**Verificación:** Lighthouse contra la línea base de la etapa 0 · tamaño de `main.js` antes/después
· revisión visual completa tras 6.1 y 6.9.

**Reversión:** 6.1 y 6.9 son los únicos con radio grande. Commits separados.

---

# Etapa 7 · Tests y CI

**Rama:** `chore/testing-ci` · **Esfuerzo:** 2-3 días · **Riesgo: bajo** · **PARCIALMENTE imprescindible**

- **7.1 — ESLint** (`ng add @angular-eslint/schematics`). 🟠 El primer gate automático del repo.
- **7.2 — CI en GitHub Actions**: `npm ci && npm run build && npm run lint` en cada PR. 🟠
  **Imprescindible.** Hoy el único gate es un hook local que solo protege a quien trabaje desde tu
  máquina.
- **7.3 — Vitest** (default desde Angular 21; Karma está deprecado) y borrar las 8 devDependencies
  de Karma que no ejecutan nada.
- **7.4 — Tests donde de verdad importan**, no cobertura por cobertura: el cálculo de posición de
  los bocadillos, `downloadCV()`, el selector de idioma, y **un test de paridad de claves
  `en.json`/`es.json`** — que es el que más valor aporta, porque `useDefaultLang` hace que un
  desajuste falle en silencio.
- **7.5 — Flags de tsconfig**, escalonados: `noUnusedLocals` + `noUnusedParameters` (hay 3
  infracciones esperando), luego `noUncheckedIndexedAccess`, y `exactOptionalPropertyTypes` el
  último, que **va a doler** con los `?:` actuales.

---

# ETAPA APARTE — Fuera de esta iteración

## Actualización real del contenido

**No se ejecuta ahora.** Entrada: el informe de contenido, privado y fuera del repositorio.

Cubre: añadir formación (2 másteres y un grado, hoy **invisibles**), los 2 premios de TFM, las
certificaciones de Google, corregir las 4 métricas de cabecera —incluida la contradicción interna
de «6 aplicaciones» frente a «5 aplicaciones» del propio texto—, actualizar la tarjeta de PCS que
está redactada en futuro, ampliar VIGÍA, y reescribir de tono lo que venga del CV.

**Por qué va después:** con la capa de contenido de la etapa 5, añadir formación es crear
`education.data.ts` y sus claves. Sin ella, es tocar componentes. Hacerlo antes cuesta el doble y
hay que repetirlo.

⚠️ **El informe de contenido (privado, fuera del repositorio) incluye una lista de exclusión de datos que NO deben publicarse** (teléfono,
email personal, y métricas internas del empleador). Es vinculante en esa iteración.

## Zoneless y prerender (SSG)

Ambos quedan fuera y ambos dependen de la etapa 6:
- **Zoneless** necesita que desaparezcan `dom.watch()` y el JS global de Bootstrap.
- **Prerender** necesita guardar 5 accesos a `localStorage`/`window` tras `isPlatformBrowser()`, o
  falla al ejecutarse en Node. **SSR completo no: para una página estática es puro coste.**

---

# Si vas justo de tiempo

**Lo mínimo para no romper nada y desbloquear el despliegue:**

| Etapa | Por qué no se puede cortar |
|---|---|
| **0** | Coste cero, riesgo cero, y sin línea base no puedes medir nada |
| **2** | **Tiene fecha: 1 de octubre.** Si no, no puedes desplegar |
| **1** | 2-3 h y arregla el fallo de mayor impacto real (tarjetas muertas al compartir) |
| **3.1** | Los dos bloqueantes visuales confirmados |

**Todo lo demás es recortable.** Y dentro de lo recortable, si solo puedes hacer una cosa más:
**6.1 (FontAwesome)**, que por sí sola divide el bundle por seis.

**Lo que yo cortaría primero si hay que cortar:** 6.9 (Bootstrap por módulos, riesgo visual alto y
beneficio modesto), 4.7 (ngx-translate, radio enorme y ningún beneficio visible hoy) y la etapa 4
entera.

---

# Convenciones para todas las etapas

1. **Un major de Angular por commit**, con `package-lock.json` incluido.
2. **`npm run build` es el único gate real.** `tsc` no valida plantillas.
3. **Migración de patrones y cambio de contenido nunca en el mismo commit.**
4. **`en.json` y `es.json` se editan siempre a la vez.**
5. Ramas desde `main`, PR con la verificación de la etapa en la descripción.
6. El hook `gate-build-on-commit` bloquea commits con la build rota. Escape: `[skip-build]` en el
   mensaje, para commits que no toquen `src/`.

---

**Esperando tu visto bueno. No se ejecuta nada hasta entonces.**
