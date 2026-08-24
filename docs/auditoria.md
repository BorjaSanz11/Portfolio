# Auditoría técnica — Portfolio

**Fecha:** 17 de agosto de 2026
**Repo:** `borjasanzgresa.com` · Angular 18.2 · desplegado en Vercel (proyecto `portfolio`)
**Alcance:** los 57 archivos de `src/`, `public/assets/`, `angular.json`, los `tsconfig`, `package.json`
y `package-lock.json`. Leídos íntegramente, sin muestreo.

---

## Cómo leer este documento

Cada hallazgo dice si está **comprobado** o si es una **hipótesis**. Lo comprobado viene de haber
leído el archivo, ejecutado el comando o medido el resultado. Nada se afirma de memoria.

Verificaciones ejecutadas de verdad:

| Comando | Resultado |
|---|---|
| `npm ci` | exit 0 |
| `npx tsc --noEmit -p tsconfig.app.json` | **exit 0, sin errores** |
| `npm run build` | **exit 0, con 3 avisos** |
| `npm audit` / `npm audit --omit=dev` | 92 hallazgos / 16 en producción |
| `npm view <pkg>` sobre las 34 dependencias directas | contrastado con el registry |

Dos comportamientos del runtime de Angular se verificaron leyendo
`node_modules/@angular/core/fesm2022/core.mjs` en vez de citarlos de memoria. Se indica dónde.

**Aviso importante sobre el gate:** `tsc` pasa limpio, pero **no valida plantillas**. El único que
ejecuta `strictTemplates` es `npm run build`. Cualquier arreglo que toque un `.html` no está
verificado hasta que la build pase.

---

## Resumen ejecutivo

Seis cosas importan; el resto es acompañamiento.

1. **El despliegue tiene fecha de caducidad y el arreglo obvio no funciona.** Node 20 ya está EOL
   (abril 2026) y Vercel lo desactiva el 1 de octubre. Pero **Angular 18 no soporta Node 24**:
   fijar `engines: {"node":"24.x"}` hoy rompe la build antes de desbloquear nada. Hay que subir
   Angular primero. No es una preferencia, es una dependencia de orden.

2. **Angular 18 está EOL desde el 21 de noviembre de 2025** y arrastra 13 vulnerabilidades *high*
   al bundle de producción, incluido un XSS de CVSS 9.0, **sin parche posible**. La explotabilidad
   práctica aquí es baja (SPA estática, sin backend, sin SSR, texto versionado en el repo). Lo
   grave no es el exploit: es que la rama es un callejón sin salida.

3. **El bundle son 2,37 MB y ya excede su propio budget.** El build emite el aviso en cada deploy.
   El grueso es FontAwesome: **2.077 definiciones de iconos embebidas para usar 16**.

4. **Hay bugs funcionales reales, no cosméticos**, y dos son bloqueantes confirmados en el
   navegador: **los bocadillos salen volando fuera del documento** al redimensionar con scroll
   (desplazamiento medido: exactamente el `scrollY` del momento), y **aparecen 320 px de scroll
   horizontal en móvil** al estrechar la ventana. Además: la altura del navbar nunca se calcula,
   cada clic dispara el handler dos veces, el botón de CV del pie recarga la página, y **el fondo
   animado de la cabecera nunca se ha visto** porque su contenedor mide 0×0.

5. **Compartir el enlace en LinkedIn o WhatsApp produce una tarjeta muerta.** No hay ni una
   etiqueta Open Graph, y el `<body>` servido no contiene una sola palabra de texto. Los scrapers
   sociales no ejecutan JavaScript. Se arregla con etiquetas estáticas, sin SSR.

6. **La página no tiene `h1`, ni `h2`, ni `h3`.** El árbol de encabezados empieza en `h4` y solo
   existe dentro de las tarjetas de proyectos. Un lector de pantalla no encuentra ni una sección.

7. **No hay ni un test ni un linter.** Cero `*.spec.ts`, cero configuración de ESLint. `npm test`
   levanta Karma y no encuentra nada. Ocho devDependencies de test que no ejecutan nada.

8. **El contenido está mejor organizado de lo esperable** (todo el texto en i18n, paridad perfecta
   entre `en.json` y `es.json`), pero **la estructura está incrustada en seis componentes**.

### Y cinco cosas que parecían problemas y no lo son

Para no perder tiempo en ellas: **las fuentes cargan bien** (Sass eleva el `@import`, medido tres
veces), **los carruseles infinitos no se cortan ni saltan** (la aritmética del bucle es correcta),
**no hay errores de consola ni 404**, **el favicon existe y es propio**, y **los PNG del carrusel
pesan menos que sus SVG** — migrarlos empeoraría la web.

---

# Hallazgos por severidad

## 🔴 Crítico

### C1 · Node 20 caduca el 1 de octubre y el arreglo directo está bloqueado por Angular

**Comprobado.** Estado real, contrastado con las fuentes oficiales:

| Angular | Node soportado |
|---|---|
| **18.2 ← actual** | `^18.19.1 \|\| ^20.11.1 \|\| ^22.0.0` — **Node 24 no** |
| 19.2 | `^18.19.1 \|\| ^20.11.1 \|\| ^22.0.0` — **Node 24 no** |
| 20.x / 21.x | `^20.19.0 \|\| ^22.12.0 \|\| **^24.0.0**` |
| 22.x | `^22.22.3 \|\| **^24.15.0** \|\| ^26.0.0` |

Node 24 entra en la matriz **a partir de Angular 20**. Y Node 20 ya está EOL desde el 30 de abril
de 2026: la fecha de Vercel es la consecuencia, no la causa. No tienes hasta octubre para empezar,
tienes hasta octubre para haber terminado.

**Agravante:** no existe `engines` en `package.json`, ni `.nvmrc`, ni `vercel.json`. **La versión
de Node en producción no es verificable desde el repo.** Hay que mirar el dashboard de Vercel para
saber si esto ya está ardiendo.

**Segundo agravante, que no estaba en el planteamiento inicial:** tu Node local es **v22.12.0**,
por debajo del suelo de Angular 22 (`^22.22.3`). La máquina de desarrollo también hay que subirla.

**Arreglo:** Angular 20+ primero, `engines` + `.nvmrc` después. Detalle en `plan-de-modernizacion.md`, etapas 1-2.

---

### C2 · Angular 18 EOL con 13 vulnerabilidades *high* en el bundle de producción

**Comprobado** (`npm audit --omit=dev`: 16 hallazgos, 13 *high*). Sin parche: no hay 18.2.15 ni la
habrá. Las de mayor puntuación:

| Advisory | Paquete | CVSS |
|---|---|---|
| [GHSA-g93w-mfhg-p222](https://github.com/advisories/GHSA-g93w-mfhg-p222) — XSS en bindings i18n | `@angular/core` | **9.0** |
| [GHSA-q6f4-qqrg-jv6x](https://github.com/advisories/GHSA-q6f4-qqrg-jv6x) — fuga de credenciales en `HttpTransferCache` | `@angular/common` | 7.5 |
| [GHSA-48r7-hpm6-gfxm](https://github.com/advisories/GHSA-48r7-hpm6-gfxm) — DoS en `formatDate` | `@angular/common` | 7.5 |
| [GHSA-jrmj-c5cx-3cw6](https://github.com/advisories/GHSA-jrmj-c5cx-3cw6) — XSS vía SVG | `@angular/core` | — |
| + 9 más | | |

**Siendo justo con el riesgo real:** es una SPA estática, sin backend propio, sin SSR ni
hidratación, sin formularios y sin autenticación. Los XSS requieren interpolar contenido
controlado por un atacante, y aquí todo el texto sale de dos JSON versionados en el repo. El
`HttpTransferCache` y el XSRF no aplican sin SSR. **No estás siendo explotado hoy.** El problema es
estructural: la rama no recibirá parches nunca más.

**Dato adicional:** el lock está en `18.2.0` y la rama llegó hasta `18.2.14`. Son **14 patches
gratis** de la propia rama EOL que ni siquiera se han recogido.

---

## 🟠 Alto

### A1 · La altura del navbar nunca se calcula: la presentación arranca por debajo del navbar fijo

[`app.component.ts:23`](src/app/app.component.ts:23), [`:111-115`](src/app/app.component.ts:111), [`app.component.html:2`](src/app/app.component.html:2), [`:6`](src/app/app.component.html:6)

```ts
@ViewChild('navbar') navbar!: ElementRef;   // la anotación miente
ngAfterViewInit(): void {
  if (this.navbar?.nativeElement) {          // siempre falso
    this.navbarHeight = this.navbar.nativeElement.offsetHeight;
  }
}
```

`#navbar` está sobre `<app-navbar>`, que es un **componente**. Una referencia de plantilla sobre el
host de un componente devuelve **la instancia del componente**, no un `ElementRef`.
Verificado en el fuente, no de memoria — `core.mjs:12936`, función `saveNameToExportMap`:

```js
if (isComponentDef(def)) exportsMap[''] = directiveIdx;
```

Por tanto `this.navbar.nativeElement` es `undefined`, el `if` nunca entra, y `navbarHeight` se
queda en su valor inicial de **30**. El `padding-top` de la presentación queda fijo en 40 px
mientras el navbar real (logo de 60 px + `py-1` + padding de Bootstrap) mide bastante más.

`tsc` no lo detecta porque `@ViewChild` confía en la anotación declarada.

**Arreglo mínimo:** `@ViewChild('navbar', { read: ElementRef }) navbar!: ElementRef<HTMLElement>;`
**Preferido:** `viewChild.required('navbar', { read: ElementRef })` + `signal`, que además elimina
el riesgo de `ExpressionChangedAfterItHasBeenCheckedError`.

---

### A2 · Los bocadillos se posicionan con coordenadas de viewport dentro de un contenedor relativo

[`presentation.component.ts:67-93`](src/app/sections/presentation/presentation.component.ts:67)

`getBoundingClientRect()` devuelve coordenadas **relativas al viewport** (incluyen el scroll). Las
tres burbujas son `position-absolute` y su bloque contenedor es el `<div class="position-relative">`
de [`presentation.component.html:13`](src/app/sections/presentation/presentation.component.html:13).
Se calcula en un sistema de coordenadas y se escribe en otro.

- El error en `left` es pequeño por casualidad (el contenedor ocupa todo el ancho).
- El error en `top` es sistemático: igual a la distancia del contenedor al borde del viewport.
- **Lo peor: se recalcula en cada `resize` con el scroll del momento.** Si bajas y redimensionas,
  las burbujas se desplazan una cantidad igual al scroll actual y salen volando.

**Arreglo:** restar el rect del `offsetParent`.

---

### A3 · `@Output() click` colisiona con el evento nativo: los handlers se ejecutan **dos veces**

[`button.component.ts:58`](src/app/components/widgets/button/button.component.ts:58) · [`circular-button.component.ts:21`](src/app/components/widgets/circular-button/circular-button.component.ts:21)

Contra la creencia habitual de que la salida "sustituye" al evento nativo, Angular registra
**ambos**. Verificado en `core.mjs:26592`, función `listenerInternal`:

```js
// In order to match current behavior, native DOM event listeners must be added for all
// events (including outputs).
```

Secuencia real al pulsar un `<app-button>`:
1. El `<button>` interno hace `click.emit($event)` → corre el handler del padre **(1ª vez)**.
2. El evento burbujea hasta el host `<app-button>` → listener DOM nativo → **(2ª vez)**.

Esto explica por qué hay `$event.stopPropagation()` copiado en seis puntos de uso: **es un parche
contra el doble disparo, no una necesidad real.**

**Y hay un sitio al que se le olvidó el parche:**
[`language-selector.component.html:5`](src/app/components/shared/language-selector/language-selector.component.html:5) →
`(click)="useLanguage(lang)"`. Se ejecuta **dos veces por clic**: dos `translateService.use()` y
dos escrituras en `localStorage`. Es idempotente, así que no se ve, pero son dos ciclos de
detección de cambios por clic.

**Arreglo:** renombrar la salida a `clicked` en ambos componentes (7 puntos de uso) y **borrar los
seis `$event.stopPropagation()`**, que dejan de tener función. Migrar a `output()` no lo arregla
por sí solo: hay que renombrar igualmente.

---

### A4 · El botón de descarga de CV del pie recarga la página

[`footer.component.html:6-8`](src/app/components/core/footer/footer.component.html:6) · [`circular-button.component.html:2`](src/app/components/widgets/circular-button/circular-button.component.html:2)

Este uso no pasa `link`, así que el binding produce `href=""` y `target=""`. Un `<a href="">`
resuelve contra la URL del propio documento. `stopPropagation()` detiene la propagación pero
**no llama a `preventDefault()`**, así que la acción por defecto se ejecuta: el navegador
**recarga la página** mientras el PDF se abre en otra pestaña. El usuario pierde su posición de
scroll al descargar el CV desde el pie.

**Arreglo:** no renderizar un `<a>` cuando no hay enlace (usar `<button>`). Parche mínimo:
`$event.preventDefault()`.

---

### A5 · Tres listeners de `resize` que nunca se eliminan

[`presentation.component.ts:43,58`](src/app/sections/presentation/presentation.component.ts:43) · [`footer.component.ts:30,32`](src/app/components/core/footer/footer.component.ts:30) · [`card.component.ts:51,55`](src/app/components/widgets/card/card.component.ts:51)

```ts
ngOnInit(): void  { window.addEventListener('resize', this.onResize.bind(this)); }
ngOnDestroy(): void { window.removeEventListener('resize', this.onResize); }
```

`.bind(this)` devuelve una función **nueva**. `removeEventListener` recibe la original, no encuentra
coincidencia y no quita nada.

**Honestidad sobre el impacto:** la app no tiene routing y ninguna de las tres instancias se
destruye jamás, así que **hoy no hay fuga observable**. Es una bomba de relojería: en cuanto algo
se renderice condicionalmente, `CardComponent.onResize()` empezará a lanzar `NG0911: View has
already been destroyed`, porque llama a `cdr.detectChanges()` sobre una vista muerta.

---

### A6 · `!!gradientColors` es siempre `true`: todos los botones reciben la clase `.gradient`

[`button.component.ts:51-56`](src/app/components/widgets/button/button.component.ts:51)

El getter nunca devuelve cadena vacía: sin valor devuelve `"linear-gradient(-45deg, )"`, que es
truthy. Resultado: siempre se aplica `.gradient` y siempre se escribe un `background-image`
inválido que el parser CSS descarta. Afecta al botón de bandera de idioma, que recibe
`background-size: 400%`, `transition: background .8s` y un hover que mueve un degradado inexistente.

Con `input()` esto es obligatorio de arreglar: un `input()` no admite un getter que devuelva otro
tipo. Sería `gradientColors = input('')` + `gradientCss = computed(...)`.

---

### A7 · `@angular-devkit/build-angular` está deprecada y concentra 3 críticas + 57 *high*

**Comprobado.** Mensaje literal del registry: *"Angular's Webpack support is deprecated. Use the
esbuild and Vite-based `@angular/build` package instead."*

Las 3 vulnerabilidades críticas del árbol son **todas** de la cadena de build (no llegan al
navegador, pero sí se ejecutan en tu máquina y en el runner de Vercel):

| Advisory | Paquete | Ruta |
|---|---|---|
| [GHSA-w7jw-789q-3m8p](https://github.com/advisories/GHSA-w7jw-789q-3m8p) | `shell-quote` | `build-angular` → `webpack-dev-server` → `launch-editor` |
| [GHSA-23hp-3jrh-7fpw](https://github.com/advisories/GHSA-23hp-3jrh-7fpw) | `tar` | `@angular/cli` → `pacote` |
| [GHSA-xv26-6w52-cph6](https://github.com/advisories/GHSA-xv26-6w52-cph6) | `websocket-driver` | `build-angular` → `webpack-dev-server` → `sockjs` |

El proyecto **ya usa el builder `:application`** (esbuild), así que migrar a `@angular/build` es
sobre todo renombrar builders y quitar el paquete de webpack. Eso solo se lleva por delante la
mayor parte de los 92 hallazgos de `npm audit`.

---

### A8 · El salto de `ngx-translate` 15 → 18 reescribe la API y toca 11 archivos

**Comprobado** contra la [guía de migración oficial](https://ngx-translate.org/getting-started/migration-guide/).
La versión instalada es de **mayo de 2023**.

- **`TranslateModule` desaparece** → `provideTranslateService()`. Afecta a `app.config.ts:19` más el
  array `imports` de 10 componentes.
- **`setDefaultLang()` → `setFallbackLang()`** (`language-selector.component.ts:31`).
- **`useDefaultLang` y `defaultLanguage` se eliminan.** Cuidado: `useDefaultLang: true` es lo que
  hace que una clave ausente en `es.json` caiga a inglés en silencio. Si se pierde, se mostrará la
  clave cruda.
- **`currentLang` pasa a ser `Signal<Language | null>`.**

Como **todo** el texto visible pasa por aquí, una regresión deja la web en blanco. Va en su propio
commit, nunca dentro de un salto de Angular. Se puede escalar en v16/v17 primero (peer `>=16`,
compatible con el Angular actual) para separar el renumerado de la reescritura.

---

## 🟡 Medio

| ID | Hallazgo | Ubicación |
|---|---|---|
| **M1** | `max-height` numérico **sin unidad**: `NgStyle` escribe `max-height: 68` → declaración descartada, la regla nunca aplica. Está enmascarado porque `-webkit-line-clamp` sí es unitless válido. | [`card.component.html:29`](src/app/components/widgets/card/card.component.html:29) |
| **M2** | `Math.floor(NaN)` latente: `?? 0` es **código muerto** (`??` no captura `NaN`). Además mide el `line-height` de un contenedor flex **sin texto**, pero aplica el recorte a otro elemento. | [`card.component.ts:70-76`](src/app/components/widgets/card/card.component.ts:70) |
| **M3** | `ngOnInit` **sin `implements OnInit`**. Único caso del repo; los otros 6 sí lo declaran. Un typo pasaría desapercibido para siempre. | [`language-selector.component.ts:28`](src/app/components/shared/language-selector/language-selector.component.ts:28) |
| **M4** | `DestroyService` con `providedIn: 'root'` **y** en `providers` de la directiva. Contradictorio: quien lo inyecte sin proveerlo obtiene el singleton de raíz y el `takeUntil` no se cumple nunca. | [`destroy.service.ts:10`](src/app/services/destroy.service.ts:10) |
| **M5** | HTML inválido: `<li>` sin `<ul>` padre. Los lectores de pantalla no anuncian estructura. | [`circular-button.component.html:3`](src/app/components/widgets/circular-button/circular-button.component.html:3) |
| **M6** | HTML inválido: `<button>` dentro de `<a>`. **Dos paradas de tabulación para una sola acción.** | [`timeline.component.html:29-33`](src/app/components/shared/timeline/timeline.component.html:29) |
| **M7** | `aria-controls="navbarNav"` y `data-bs-target="#navbarNav"` apuntan a un **id que no existe**. Hay **dos mecanismos de collapse compitiendo** (Bootstrap JS y `[ngbCollapse]`); solo el segundo funciona. Y `aria-expanded="false"` es **estático**: un lector de pantalla siempre anuncia el menú como cerrado. | [`navbar.component.html:6`](src/app/components/core/navbar/navbar.component.html:6) |
| **M8** | **Tres clases CSS que no existen** en el repo ni en Bootstrap 5.3: `border-box`, `inset-0` (es sintaxis de **Tailwind**) y `custom-gradient`. Sin `inset-0`, el contenedor de las formas de fondo no tiene dimensión ni anclaje. | [`presentation.component.html:4,5,12`](src/app/sections/presentation/presentation.component.html:4) |
| **M9** | Colisión de nombre con Bootstrap: `.carousel-item`. El SCSS local gana en `width`/`height`, pero **`margin-right: -100%` no lo anula nada** y se aplica a ítems de grid de 250 px. También hereda `transition: transform .6s` en un carrusel que se anima por `transform`. | [`carousel.component.html:7`](src/app/sections/carousel/carousel.component.html:7) |
| **M10** | Colisión de nombre con Bootstrap: `.tooltip`. Hereda `font-family: var(--bs-font-sans-serif)` en una web cuyo `body` es `"Lora", serif`. | [`circular-button.component.html:4`](src/app/components/widgets/circular-button/circular-button.component.html:4) |
| **M11** | **Dependencia fantasma:** `@fortawesome/fontawesome-svg-core` se importa pero **no está en `package.json`**. Solo se resuelve como transitiva de `angular-fontawesome`, que a su vez no se importa en ninguna parte. Si se limpia lo segundo, la build se rompe. | [`fontawesome.service.ts:2`](src/app/services/fontawesome.service.ts:2) |
| **M12** | `alt="undefined"` literal: `altText` es opcional y ninguna de las 4 tarjetas lo define. `el.alt = undefined` produce la cadena `"undefined"`. | [`card.component.html:18`](src/app/components/widgets/card/card.component.html:18) |
| **M13** | `flag-icons` está en `package.json` pero **no en `angular.json` styles**: las banderas se cargan desde un **CDN externo** (`jsdelivr`) en `index.html:10`. Conexión bloqueante de terceros en el render crítico, teniendo el paquete instalado. | [`index.html:10`](src/index.html:10) |
| **M14** | Tres dependencias **deprecadas y sin un solo uso**: `@angular/animations`, `@angular/platform-browser-dynamic` y `@angular/localize` (cero `$localize`, cero atributos `i18n=`; solo el polyfill en `angular.json:25,88`). **Borrables hoy, sin migrar nada.** | `package.json` |
| **M15** | Karma **deprecado como runner** por Angular 21 (Vitest es el default). Ocho devDependencies de test que **no ejecutan nada** y arrastran `engine.io`, `socket.io-parser` y `ws` vulnerables. | `package.json` |
| **M16** | Tres dependencias acopladas **1:1** al major de Angular: `ng-bootstrap` (17→21), `angular-fontawesome` (0.15→5.1), `youtube-player` (18→22). Suben en el mismo commit que el core o el build peta por peer deps. | `package.json` |
| **M17** | **Trampa con TypeScript:** `npm view typescript version` devuelve **7.0.2**, que **ningún Angular soporta**. Angular 22 exige `>=6.0.0 <6.1.0`. Un `npm update` o un Dependabot desatendido rompe la build. | `package.json:48` |

---

## 🟢 Bajo

| ID | Hallazgo | Ubicación |
|---|---|---|
| B1 | `<img>` **sin `alt`** en el timeline (logos de Fundación Valenciaport y UPV). Falla WCAG 1.1.1. | `timeline.component.html:6` |
| B2 | **100 reglas CSS generadas que no aplican a nada**: `@for $i from 1 through 100` genera `animation-delay`, pero `.timeline-container` **no declara ninguna `animation`**. Y solo hay 4 nodos. Es lo que hace que el archivo exceda su budget. | `timeline.component.scss:32-36` |
| B3 | **`app.component.scss` es CSS muerto entero** (52 líneas). Ninguna de sus clases aparece en `app.component.html`; todas están duplicadas en `presentation.component.scss`. | `app.component.scss:1-52` |
| B4 | Cuatro utilidades de color globales sin usar: `.text-khaki`, `.border-offwhite`, `.border-black`, `.border-khaki`. | `styles.scss:48-72` |
| B5 | `.border-moccasin` **redefinida tres veces con semántica distinta** (`1px solid` en navbar y card, `2px dotted` en about-me, solo `border-color` en la global). | 4 archivos |
| B6 | Array literal `[0,1,2,3]` reevaluado en cada ciclo de detección de cambios. | `carousel.component.html:5` |
| B7 | `this.` explícito dentro de plantillas, inconsistente con el resto del repo. | `app.component.html:31,91` |
| B8 | `[style]` y `[ngStyle]` en el mismo elemento. Hoy no colisionan; el patrón está desaconsejado. **Sospechoso, no bug confirmado.** | `button.component.html:1-2` |
| B9 | Los dos puntos (`:`) hardcodeados fuera de la clave de traducción. | `app.component.html:14,23,44,55,64` |
| B10 | Tres `.scss` **vacíos** referenciados desde `styleUrl`. | experience, projects, language-selector |
| B11 | La sección "further knowledge" es la única `<section>` **sin `id`**: el scrollspy mantiene `#skills` activo al atravesarla. | `app.component.html:20` |
| B12 | `id="sections.presentation"` — id con punto, inseleccionable por CSS sin escapar. Los `href` sí son correctos (verificados los 5 uno a uno). | `navbar.component.html:23` |
| B13 | `<img>` de presentación **sin `width`/`height`** ni `fetchpriority="high"`. Es el LCP más probable; contribuye a CLS. | `presentation.component.html:14` |
| B14 | `<main tabindex="0">`: parada de tabulación sin acción asociada. | `app.component.html:4` |
| B15 | `experience.freelance.subtitle` es `""` y se renderiza incondicionalmente → heading vacío. | `timeline.component.html:14` |
| B16 | `provideRouter(routes)` con `routes = []`. Peso muerto; `app.routes.ts` es borrable. | `app.config.ts:20` |

---

# Inventarios

## Rendimiento — medido sobre el build real

`npm run build` **pasa**, pero con tres avisos que salen en cada deploy:

```
▲ bundle initial exceeded maximum budget. Budget 2.10 MB was not met by 273.38 kB
  with a total of 2.37 MB.
▲ timeline.component.scss exceeded maximum budget. Budget 6.14 kB was not met by 791 bytes.
▲ 2 rules skipped due to selector errors: .form-floating>~label
```

| Chunk | Raw | Transferencia |
|---|---|---|
| `main.js` | **1,98 MB** | 527,60 kB |
| `styles.css` | 273,51 kB | 24,47 kB |
| `scripts.js` (Bootstrap + Popper) | 80,55 kB | 21,57 kB |
| `polyfills.js` | 35,82 kB | 11,80 kB |
| **Total inicial** | **2,37 MB** | **585,44 kB** |

### 🔴 Los iconos de FontAwesome NO se renderizan. En producción.

**Descubierto al ejecutar la Etapa 0, y ninguno de los cuatro agentes lo detectó** — el auditor
visual vio los elementos `<i>` y asumió que se pintaban, sin medirlos.

Medido sobre **https://www.borjasanzgresa.com/**, el sitio real:

```
elementos <i class="fa-*">        : 21
convertidos a <svg>              :  0
webfonts de FontAwesome cargadas :  0
caja del primer icono            : 0 × 0 px
::before content                 : "none"
font-family heredada             : "Lora, serif"
```

`dom.watch()` **no está convirtiendo nada**. No hay `<style id="fa-svg-styles">`, y la única regla
CSS de FontAwesome presente es el bloque `:root { --fa-font-solid: ... }`. Los 21 iconos del sitio
—hamburguesa del menú, LinkedIn, GitHub, bombillas, maletín, descarga de CV— **están en blanco**.

**Reproducido también en `main` antes de tocar nada**, así que es preexistente, no una regresión.

**Esto cambia por completo la naturaleza del problema de FontAwesome.** No es «se embarcan 2.077
iconos para usar 16»: es **se embarcan 1,6 MB de iconos para no mostrar ninguno**. El coste no se
está amortizando en absoluto.

Consecuencia para el plan: la etapa 6.1 deja de ser una optimización de rendimiento y pasa a ser
**un arreglo funcional**. Al reescribir el servicio con importaciones sueltas y migrar las
plantillas a `<fa-icon>` hay que verificar que los iconos **aparecen**, no solo que el bundle baja.

### FontAwesome: 2.077 iconos para usar 16

**Medido sobre el bundle compilado**, no estimado:

```
definiciones de iconos en main.js:  2077
iconos que el proyecto usa:           16
```

`library.add(fas, far, fab)` en [`fontawesome.service.ts:16`](src/app/services/fontawesome.service.ts:16)
mete los tres paquetes completos (19 MB en `node_modules`). Los iconos `poop`, `hippo` y `dragon`
están desplegados en producción ahora mismo. Además `dom.watch()` escanea el DOM de forma continua,
lo que cuesta CPU y **bloquea la migración a zoneless**.

Los 16 que se usan: `bars`, `briefcase`, `chevron-down`, `chevron-up`, `children`, `circle-down`,
`circle-xmark`, `file`, `github`, `info-circle`, `laptop-code`, `lightbulb`, `linkedin`, `school`,
`square-up-right`, `user-tie`.

### Fuentes: 146 declaraciones para usar una

Hipótesis descartada: en producción Angular **sí** resuelve el `@import` de Google Fonts en build
time e inlinea las `@font-face` al principio del CSS. Las fuentes cargan bien. Pero al comprobarlo
apareció algo peor:

| Familia | Variantes `@font-face` generadas | ¿Se usa? |
|---|---|---|
| Fira Sans | **126** | No |
| Josefin Sans | **6** | No |
| Lora | 14 | Sí, solo peso 400 |

**146 reglas `@font-face` y 146 URLs a `fonts.gstatic.com`** en el CSS crítico (47 kB de 267 kB).
La única declaración `font-family` de todo `src/` es
[`styles.scss:83`](src/styles.scss:83) → `"Lora", serif`.

### 26 assets desplegados que nadie referencia

La regla `{ "glob": "**/*", "input": "public" }` los copia todos al build.

- **12 archivos** del set de TypeScript (solo se usa `ts-logo-128_w60.png`)
- **10 logos** en resolución alternativa, sustituidos por las variantes `_w60` — incluido
  `kubernetes.png` (339 KB), el archivo más pesado del repo
- **3 variantes** de logo de marca, incluida `brand_logo_bg.ico` (270 KB)
- `projects/seamless.png`, huérfano desde el commit `74659bc` que lo sustituyó por un vídeo

**Ojo antes de borrar:** `Rancher-big.png` y `Rancher.png` **ambos se usan** (en `app.component.ts:69`
y `projects.component.ts:12`). No están duplicados por error.

**No falta ningún asset referenciado.** Verificados los 21 uno a uno, incluidos los dos PDF del CV.

---

## Tipado

| Patrón | Ocurrencias | Detalle |
|---|---|---|
| `const … : any` para listas de imports | **32** en 13 archivos | El patrón dominante. No aporta nada y desactiva la comprobación del array `imports`. Borrables de golpe. |
| `any` fuera de eso | 5 | `typeof.pipe.ts:9`, `card.component.ts:33,63,65` |
| Casts `as` forzados | 3 | `projects.component.ts:46` (`as Array<CardComponent>` sobre objetos que **no son componentes**), `card.component.ts:63,65` (`(this as any)`) |
| Aserciones `!` | 10 | Todas en `@ViewChild`. **Tres son mentira permanente**: `navbar` (devuelve el componente), `headingContainer` y `textContainer` (**los refs no existen en la plantilla**) |
| Componentes usados como interfaces de datos | 5 sitios | `Array<Partial<CircularButtonComponent>>` y `Array<CardComponent>` |

**Cero** `signal()`, `computed()`, `input()`, `output()`, `viewChild()`, `inject()` en todo `src/app/`.
**Cero** componentes con `OnPush` (0 de 12).

El síntoma más claro de la abstracción rota está en
[`card.component.html:69`](src/app/components/widgets/card/card.component.html:69): se distingue el
tipo de botón **olfateando propiedades en runtime**, porque `Partial<A | B>` no lleva discriminante.

### Aviso de orden para la migración

**Poner OnPush ahora rompe el render.** Los tres componentes que miden el DOM a mano mutan campos
ligados a la plantilla desde handlers de `resize` registrados fuera del flujo de Angular.
`CardComponent` ya lo parchea con un `cdr.detectChanges()` explícito; los otros dos no.
El orden correcto es **signals primero, OnPush después, componente a componente**.

Bloqueantes de zoneless, ambos confirmados: `dom.watch()` de FontAwesome y el JS global de
Bootstrap (scrollspy + collapse).

---

## Código muerto

| Categoría | Cantidad | Detalle |
|---|---|---|
| Imports declarados y no usados | 3 | `ButtonComponent` en navbar; `TranslateModule` en carousel y language-selector |
| Servicios inyectados y nunca usados | 2 | `TranslateService` en `app.component.ts:107` y `experience.component.ts:25` |
| Propiedades declaradas y nunca leídas | 8 | Incluye `footer.screenWidth`, que **arrastra su constructor, `ngOnInit`, `ngOnDestroy` y `onResize` enteros** — al borrarla desaparece uno de los tres listeners con fuga |
| Arrays y métodos duplicados | 4 | `socials` (×2), `downloadCV()` (**idéntico carácter por carácter**), el bloque SCSS de `app.component.scss`, 3 entradas de tech |
| Assets sin referenciar | 26 | Ver arriba |
| Dependencias sin usar | 5 | 3 deprecadas + `angular-fontawesome` + `flag-icons` |

**No borrar:** `FontawesomeService` se inyecta en `app.component.ts:108` sin usarse nunca, pero
**la inyección es lo que instancia el servicio** y ejecuta `library.add()`. Es un efecto secundario
deliberado. Si alguien "limpia" esa línea, **desaparecen todos los iconos de la web**. Merece
convertirse en un `provideAppInitializer()` explícito.

---

## i18n

**Resultado bueno, y merece decirse.** Método: extracción de todas las claves de plantillas y
arrays de datos, comparada contra el aplanado completo de ambos JSON.

| Métrica | Valor |
|---|---|
| Claves hoja en `en.json` | 55 |
| Claves hoja en `es.json` | 55 |
| **Claves presentes en un idioma y no en el otro** | **0** |
| Claves usadas que no existen | 0 |
| Claves que existen y nadie usa | 3 |

Los dos archivos son estructuralmente idénticos, hoja por hoja, en el mismo orden. Dado que
`useDefaultLang: true` haría que una clave ausente cayera a inglés **en silencio**, esto no era
obvio.

**Las 3 sin usar:** `languages.english`, `languages.spanish` y `common.present`.

`common.present` es la interesante: **existe precisamente para esto y se está duplicando su
contenido a mano** dentro de otra clave (`experience.fv.time` vale `"11/2021 - present"` /
`"11/2021 - presente"`). Con un segundo puesto en curso, habría que traducirlo dos veces.

`languages.english` / `languages.spanish` tienen un uso natural pendiente: el botón de bandera
**no tiene `aria-label`**, así que para un lector de pantalla es un botón sin nombre accesible.

**Riesgo latente:** hay **13 valores que atraviesan el pipe `translate` sin ser claves** — los
nombres de marca (`LinkedIn`, `Angular`, `.NET`, `Node.js`…). Funciona porque ngx-translate
devuelve la cadena cuando no encuentra la clave. Dos matices: `Node.js` y `.NET` contienen puntos,
que ngx-translate interpreta como rutas anidadas; y **no hay `MissingTranslationHandler`
configurado**, así que una clave rota de verdad tampoco emitiría ningún aviso.

---

## Tests y linter

**No hay nada.** Es un hecho, no una valoración:

- **0 archivos `*.spec.ts`** en todo el repo.
- **0 configuración de ESLint** (`.eslintrc`, `eslint.config.js`, target `lint` en `angular.json`).
- `npm test` levanta Karma y no encuentra nada que ejecutar.
- 8 devDependencies de test instaladas que no ejecutan nada.

Consecuencia práctica: **`npm run build` es la única red de seguridad del proyecto.** Por eso el
plan lo pone como gate obligatorio entre saltos de versión.

---

## Configuración

| Archivo | Estado |
|---|---|
| `.nvmrc` | **No existe** |
| `engines` en `package.json` | **No existe** |
| `vercel.json` | **No existe** |
| ESLint | **No existe** |
| `robots.txt` / `sitemap.xml` | Ver sección SEO |
| `tsconfig.json` | Bueno: `strict`, `strictTemplates`, `noImplicitOverride`, `noPropertyAccessFromIndexSignature`, `noImplicitReturns`, `noFallthroughCasesInSwitch`. Faltan `noUnusedLocals`, `noUnusedParameters`, `noUncheckedIndexedAccess` |
| `angular.json` budgets | 2 MB warning / 2,5 MB error. **Para una landing estática eso no es un budget, es barra libre** — y aun así está en rojo |

El tsconfig no es el problema: **la configuración es buena y el código la esquiva** con 37 `any`.

---

# Arquitectura de contenido (Fase 3)

## Dónde vive cada bloque hoy

| Bloque | Estructura (dónde) | Texto (dónde) |
|---|---|---|
| Navegación (5) | `navbar.component.ts:18` | `sections.*` |
| Métricas cabecera (4) | `presentation.component.ts:14` | `presentation.*` |
| Redes (2) | `presentation.component.ts:21` **y** `footer.component.ts:10` — **duplicado** | tooltip literal |
| Carrusel expertise (5) | `app.component.ts:28` | label + atribución literales |
| Carrusel conocimientos (7) | `app.component.ts:61` | ídem |
| Experiencia (4) | `experience.component.ts:7` | `experience.*` |
| Proyectos (4) | `projects.component.ts:37` + `fvTechs`/`pcsTechs` | `projects.*` |
| Sobre mí | — | `aboutMe.text` |
| Imágenes sueltas | literales en plantillas | — |

**Diagnóstico:** el texto **ya está bien separado**. Lo que está incrustado es la **estructura**,
repartida en 6 archivos de componente. Actualizar tu experiencia obliga hoy a abrir
`experience.component.ts`.

Excepción: las **atribuciones de licencia de los logos** son texto literal en inglés dentro de
`app.component.ts`. Son cumplimiento legal, no relleno.

## Modelo propuesto

Ubicación: `src/app/content/` (datos) + `src/app/content/models/` (interfaces).
Regla: **TS = estructura, ids, rutas, urls, orden, fechas máquina, claves i18n. JSON = solo
cadenas traducibles.**

```ts
export interface TechBadge {
  readonly id: TechId;
  readonly label: string;            // marca, NO se traduce
  readonly image: string;
  readonly url: string;
  readonly styleClass: string;
  readonly attribution: string;      // obligatoria: cumplimiento legal
  readonly licenseUrl: string;
}

export interface WorkExperience {
  readonly id: string;
  readonly titleKey: string;
  readonly subtitleKey?: string;
  readonly bodyKey: string;          // SIEMPRE string[] en el JSON
  readonly startDate: string;        // 'YYYY-MM'
  readonly endDate: string | null;   // null = actualidad → años calculables
  readonly logo?: string;
  readonly icon?: string;
  readonly url?: string;
}

/** Unión discriminada: sin campos opcionales que permitan estados imposibles. */
export type ProjectMedia =
  | { readonly kind: 'image';   readonly src: string;     readonly altKey: string }
  | { readonly kind: 'youtube'; readonly videoId: string; readonly titleKey: string };

export interface Project {
  readonly id: string;
  readonly titleKey: string;
  readonly subtitleKey?: string;
  readonly bodyKey: string;
  readonly media: ProjectMedia;
  readonly tech: readonly TechId[];  // referencias al catálogo, no copias
}
```

Archivos: `tech.catalog.ts`, `experience.data.ts`, `projects.data.ts`, `metrics.data.ts`,
`socials.data.ts`, `navigation.data.ts`, `index.ts`.

### Qué gana

- Actualizar el CV = tocar `experience.data.ts` y los JSON. **Cero componentes.**
- `socials` deja de estar duplicado; la variación de estilo pasa a ser un input del consumidor.
- Las tecnologías se referencian por id: cambiar el logo de Angular es un cambio en un sitio.
- La unión discriminada elimina el `alt="undefined"` (M12) y el olfateo de propiedades en runtime.
- `endDate: null` permite **calcular** los años de experiencia.

### Normalización de i18n que hay que hacer a la vez

Todas las claves de cuerpo pasan a ser **siempre `string[]`**, incluso con un solo párrafo. Afecta a
`experience.ribaeduca.text` y `experience.freelance.text`, hoy `string`. Eso permite **borrar
`TypeofPipe`** y el bloque `@if (parts | typeof:'string')` duplicado en tres plantillas.

### Regla de ejecución

**El texto se migra literal. Ni una palabra distinta.** El contenido nuevo es otra iteración
(recogido en el informe de contenido, privado y fuera del repositorio).

---

## Una contradicción dentro de la propia web

No es un bug de código, pero conviene saberlo antes de tocar contenido:

- La métrica de cabecera dice **«6 aplicaciones web desarrolladas»**.
- El texto de experiencia dice **«Desarrollé 5 aplicaciones web escalables»**.
- La métrica **«4 años de experiencia»** está a fuego en `presentation.component.ts:12`. Desde
  11/2021 hasta hoy son **4,8 años**. Se desactualiza sola cada mes.

---

# Auditoría visual — medida en el navegador

Dev server real, Chrome, anchos 375 / 600 / 601 / 767 / 768 / 1024 / 1366 / 1440 px, en los dos
idiomas. Todas las cifras son medidas con `getBoundingClientRect()`, `elementFromPoint()`, CSSOM y
la fórmula de contraste WCAG calculada en el navegador. **Ninguna es una estimación a ojo.**

## 🔴 Bloqueantes

### V1 · Los bocadillos salen volando del documento y no vuelven

Confirma A2 con números, y es peor de lo previsto.

**Reproducir:** abrir a 1440×900 → scroll a y=1000 → redimensionar la ventana → volver arriba.
**Se ve:** los tres bocadillos han desaparecido. No vuelven hasta recargar.

```
scrollY=0     → bocadillo 1 en docTop = 224 px      (correcto)
scrollY=1000  → docTop = 224 px                     (aún correcto: no hay listener de scroll)
resize aquí   → css top pasa a -840 px, docTop = -776 px
scrollY=0     → docTop = -776 px   ← 776 px POR ENCIMA del borde del documento
```

**El desplazamiento es exactamente −1000 px: el `scrollY` del instante del resize.** Bocadillos 2 y
3 idénticos (−668 y −612).

No hace falta que el usuario redimensione a mano: **ocultar la barra de URL en un navegador móvil
dispara `resize`**, y rotar el dispositivo también.

### V2 · 320 px de scroll horizontal en móvil tras estrechar la ventana

**Causa raíz nueva, que no se veía desde el código:** `onResize()` muta `this.screenWidth`
**dentro de `ngZone.runOutsideAngular()`**
([`presentation.component.ts:60-65`](src/app/sections/presentation/presentation.component.ts:60)),
así que **la detección de cambios nunca corre** y el `@if (screenWidth >= 768)` no se reevalúa
jamás.

**Reproducir:** cargar a 1024 px → estrechar a 375 px sin recargar.

```
clientWidth = 375 · scrollWidth = 695  →  desbordamiento horizontal = 320 px
bocadillos aún en el DOM: 3  (por debajo de 768 px)
culpable: div.z-2.position-absolute en x=[575..695]
```

Con **carga limpia** a 375 px: desbordamiento 0, bocadillos 0. **El bug solo aparece al
redimensionar, nunca al cargar** — por eso no se ve en una revisión normal.

## 🟠 Alto

### V3 · Los bocadillos no aparecen nunca al ensanchar por encima de 768 px

Misma causa raíz que V2, en el sentido contrario. Cargar a 700 px y ensanchar a 1024 px: los
bocadillos **no se renderizan jamás**. Medido a t=0, 1500 y 3500 ms: `bubbles=0` en los tres.
Solo aparecen recargando.

### V4 · Desplazamiento de exactamente 64 px, igual al offset del padre

Confirma A2 en carga limpia, sin scroll de por medio:

| | css `top` | `top` real | error |
|---|---|---|---|
| Bocadillo 1 | 167 | 231 | **+64** |
| Bocadillo 2 | 281 | 345 | **+64** |
| Bocadillo 3 | 340 | 404 | **+64** |

`parentTop = 64`. El error es **exactamente** el offset del contenedor. En horizontal,
`parentLeft = 12` → +12 px en los tres. El bocadillo 1 debería centrarse al 26,7 % de la altura de
la imagen y acaba al 39,8 %.

### V5 · El bocadillo 1 (`z-n1`) queda detrás de la foto y no es alcanzable

Los bocadillos 2 y 3 llevan `z-2`; el 1 lleva **`z-n1`**
([`presentation.component.html:18`](src/app/sections/presentation/presentation.component.html:18)),
igual que la imagen, que es `z-2`.

```
Rect bocadillo 1: [299..659]   Rect imagen: [467..958]
Solape horizontal: 192 px de sus 360 px → 53 %
elementFromPoint() en 4 puntos interiores:
  x=335 → div.d-flex   x=425 → div.d-flex   x=515 → img.z-2   x=605 → img.z-2
En ningún punto se alcanza el bocadillo.
```

Tres elementos que son visualmente el mismo componente, con comportamiento distinto.

### V6 · El fondo animado de la cabecera nunca se ha visto

Consecuencia directa de M8 (`inset-0` no existe, es sintaxis de Tailwind).

El contenedor de [`presentation.component.html:4`](src/app/sections/presentation/presentation.component.html:4)
es `position:absolute` sin ningún inset, así que **colapsa a 0×0** — y al estar posicionado, es el
bloque contenedor del hijo `.inset-0`, que queda recortado por su `overflow:hidden`.

```
contenedor: offsetWidth = 0, offsetHeight = 0, overflow = "hidden"
```

Las tres manchas de color difuminadas que define `presentation.component.scss:24-56` **nunca se han
renderizado**. Confirmado además por hit-test: `elementsFromPoint()` en 6 puntos de la banda donde
deberían estar no devuelve ninguna.

**Y siguen consumiendo CPU animándose en bucle infinito de 10 s.**

### V7 · La barra fija tapa el título al navegar por los anclajes

No hay `scroll-padding-top` en ninguna parte. Solo `#presentation` tiene padding superior.

```
Altura real de la barra: 62 px (fixed, z-index 1030)
scroll-padding-top del documento: "auto" (sin definir)
  #skills            → título en y 29..63  ← tapado por la barra (0..62)
  #workingExperience → título en y 28..62  ← tapado
  #projects          → título en y 28..62  ← tapado
  #aboutMe           → y 100..135, correcto (solo porque ya no se puede seguir desplazando)
```

### V8 · La página no tiene `h1`, ni `h2`, ni `h3`. El árbol empieza en `h4`

El árbol **completo** de encabezados reales de toda la página:

```
H4 ValenciaportPCS          H6 Port Community System
H4 VIGÍA                    H6 Validation, Exchange and Information Management...
H4 Freight exchange
H4 SEAMLESS                 H6 Safe, Efficient and Autonomous...
```

Siete encabezados, **todos dentro de las tarjetas de proyectos**. Un lector de pantalla que liste
encabezados **no encuentra ni una sola sección de la web**.

Hay **22 elementos con pinta de encabezado que no lo son**: 5 `<div class="fs-3">` (los títulos de
sección), 4 `<p class="h4">` y 4 `<p class="h6">` del timeline, 4 `<p class="h6">` de las cifras.
Y salto de nivel dentro de las tarjetas: H4 → H6, sin H5.

### V9 · El botón de menú móvil no tiene ningún indicador de foco

Causado por el `outline: none !important` de
[`navbar.component.scss:24-31`](src/app/components/core/navbar/navbar.component.scss:24).

Con Tab real y `:focus-visible = true`: `outline: "... none 3px"` (estilo `none`, no pinta),
`box-shadow: "none"`. **Es el único control que abre el menú por debajo de 992 px**, así que la
navegación por teclado en móvil es literalmente a ciegas. El resto de controles sí tienen anillo.

### V10 · Los tooltips no aparecen nunca con teclado

`.wrapper .icon:hover .tooltip` es la única regla que los muestra. Búsqueda en el CSSOM de una
regla que combine `tooltip` y `focus`: **null, no existe ninguna**.

Con el `<a>` enfocado y `:focus-visible = true`: `opacity = "0"`, `top = "0px"` (valores de reposo).

### V11 · Un píxel de más triplica la altura del timeline

El breakpoint de `timeline.component.scss:115` está en **600 px**, no en 768.

| | 600 px | 601 px |
|---|---|---|
| Ancho de la columna de texto | 435 px | **141 px** (−68 %) |
| Alto del primer nodo | 501 px | **1682 px** (×3,4) |
| Alto total del timeline | 1312 px | **3663 px** (×2,8) |

A 767 px sigue mal: 224 px de texto útil. Los párrafos se parten palabra por palabra. **No hay
solapamientos ni desbordes** (comprobado): es un problema de legibilidad, no de rotura.

## 🟡 Medio

| ID | Hallazgo | Medida |
|---|---|---|
| **V12** | **Contraste insuficiente en los bocadillos** | `rgb(108,117,125)` sobre `rgb(255,228,181)`, 12,8 px → **3.80:1**. Requerido 4.5:1. **Falla AA.** |
| **V13** | **Contraste insuficiente en las etiquetas de las cifras** | `rgb(108,117,125)` sobre `rgb(250,245,233)`, 16 px → **4.31:1**. Requerido 4.5:1. **Falla AA por 0,19.** |
| **V14** | El atributo `lang` **no sigue al selector de idioma** | `document.documentElement.lang = "en"` con `localStorage['lang'] = "es"` y toda la web en español. Un lector de pantalla lee español con fonética inglesa. WCAG 3.1.1. |
| **V15** | **Doble parada de tabulación** en cada botón "Visitar web" (confirma M6) | Paradas #14 y #15 con **rects idénticos** (795, 2193) 134×48. El anillo de foco parece no moverse: da sensación de teclado atascado. |
| **V16** | `<main tabindex="0">` (confirma B14) | Parada #9 de 53: bloque de 1009×5687 px. Nada visible cambia. |
| **V17** | Los botones de idioma **no tienen nombre accesible ni anillo de foco** | Paradas #7 y #8: nombre accesible = `""` en ambas. `ring = false`. Para un lector de pantalla son "botón" a secas. |
| **V18** | **Enlace a ninguna parte en el pie**, y recibe foco (confirma A4) | Parada #53 de 53: `<a href="">`, nombre "Download CV". Recibe anillo correctamente, lo cual **empeora** el problema: parece accionable. |
| **V19** | `alt="undefined"` **literal** (confirma M12) | `{ src: "ValenciaportPCS.png", alt: "undefined" }`. Las otras 26 imágenes de tarjetas sí traen alt correcto. |
| **V20** | **Dos imágenes del timeline sin atributo `alt`** (confirma B1) | De 80 `<img>` de la página, exactamente 2 carecen del atributo: `FV_w60.jpg` y `UPV.png`. **Ninguna imagen usa `alt=""`.** |
| **V21** | **Ni carruseles ni formas de fondo respetan `prefers-reduced-motion`** | 0 coincidencias en `src/`. 5 animaciones infinitas propias sin proteger. **Matiz:** `fa-bounce`/`fa-beat`/`fa-flip` **sí** están cubiertos por la media query del propio FontAwesome. |
| **V22** | **El texto de propuesta de valor se estrecha al ensanchar la pantalla** | 767 px → `max-width` 613,6 px (80vw). 768 px → **384 px** (50vw). **−37 % de ancho al ensanchar 1 px.** La anomalía se arrastra por toda la franja 768–1227 px. |

## Hipótesis descartadas con evidencia

Cuatro cosas que parecían problemas y **no lo son**. Merece decirlo para no perder tiempo en ellas.

1. **Las fuentes cargan correctamente.** Era la hipótesis del encargo y es falsa. Sass **eleva** los
   `@import url()` al principio del CSS compilado: acaba en el carácter 35, antes de los 271.829 de
   Bootstrap. `document.fonts.check('16px Lora')` → `true`. En producción, además, Angular inlinea
   las `@font-face` en build time.

   **Pero el desperdicio sigue siendo real y lo he medido yo:** `styles.css` embarca **146 reglas
   `@font-face`** (126 Fira Sans, 6 Josefin Sans, 14 Lora) y el HTML crítico solo necesita Lora.
   Ese archivo lo descarga el navegador entero.

2. **Los carruseles infinitos no se cortan, ni saltan, ni dejan hueco.** La aritmética es correcta
   en ambos: desplazamiento `calc(-5 * 250px)` para 5 ítems y `calc(-7 * 250px)` para 7, con ×4
   repeticiones. Único detalle menor: van a **velocidades distintas** (125 px/s vs 175 px/s) por
   usar 10 s para ciclos de distinta longitud.

3. **Cero errores de consola y cero 404.** En 11 cargas a distintos anchos y en los dos idiomas.
   Todos los assets responden 200.

4. **No hay scroll horizontal en ninguna carga limpia**, en ninguno de los 8 anchos ni en ninguno
   de los 2 idiomas. El desbordamiento de V2 solo aparece al redimensionar.

5. **El timeline no se solapa ni se desborda entre 600 y 768 px.** `solapamientosVerticales = []`.
   El problema de esa franja es de legibilidad, no de rotura.

## Contraste: la tabla completa

Solo **2 de 13** pares fallan. Es mejor de lo que sugería la sospecha inicial.

| Par | Ratio | Mín. | AA |
|---|---|---|---|
| **Bocadillos** (moccasin + `text-secondary`) | **3.80** | 4.5 | ❌ |
| **Etiquetas de cifras** (`.h6.text-secondary`) | **4.31** | 4.5 | ❌ |
| Tooltip de botón circular | 4.50 | 4.5 | ⚠️ al límite |
| Enlace del pie | 4.50 | 4.5 | ⚠️ al límite |
| Subtítulo de tarjeta | 6.28 | 4.5 | ✅ |
| Enlace del navbar | 6.85 | 4.5 | ✅ |
| Título de tarjeta | 13.36 | 4.5 | ✅ |
| Propuesta de valor | 14.18 | 4.5 | ✅ |
| Texto de tarjeta, títulos de sección, timeline (×4) | 15.43 | 4.5 / 3.0 | ✅ |

**Los dos fallos comparten culpable:** el `text-secondary` de Bootstrap (`#6c757d`) sobre los cremas
de la marca. **Un solo cambio de color de texto los resuelve los dos** — a partir de `#5a6268` ya
se supera 4.5:1 sobre `#ffe4b5`.

---

# SEO, metadatos y despliegue

## 🔴 S1 · Compartir el enlace produce una tarjeta muerta

**Medido contra producción.** El `<head>` completo del sitio real contiene exactamente dos `<meta>`:
`charset` y `viewport`. **Nada más.**

Falta: `description`, `canonical`, **todo Open Graph** (`og:title`, `og:description`, `og:image`,
`og:url`, `og:type`), **todo Twitter Card**, `theme-color`, y JSON-LD `schema.org/Person`.

**Por qué es lo primero de la lista:** los scrapers de LinkedIn, WhatsApp, Slack y Discord **no
ejecutan JavaScript, nunca**. Solo leen el HTML crudo. Y el `<body>` servido es:

```html
<body class="bg-offwhite">
  <app-root></app-root>
  <script src="polyfills-...js" type="module"></script>
  <script src="scripts-...js" defer></script>
  <script src="main-...js" type="module"></script>
</body>
```

**Cero contenido textual.** Ni un `<h1>`, ni el nombre. Para una web cuyo propósito es que un
reclutador la abra desde un mensaje, esto es el fallo número uno — y **se arregla al 100 % con
etiquetas estáticas, sin SSR**.

## 🔴 S2 · Cualquier URL inexistente devuelve HTTP 200 con la home

**Medido contra producción:**

```
/robots.txt            HTTP 200  text/html
/sitemap.xml           HTTP 200  text/html
/esta-ruta-no-existe   HTTP 200  text/html
```

El preset de Angular de Vercel aplica un rewrite catch-all. Y como **no existe `vercel.json`, ese
comportamiento no está versionado en ninguna parte**: nadie que lea el repo puede saber que existe.

**Lo relevante para la decisión:** `app.routes.ts` está vacío y toda la navegación es por anclas
hash (`#presentation`, `#skills`…), que **nunca se envían al servidor**. **No existe ninguna URL de
profundidad que un usuario pueda cargar en frío, así que el catch-all no aporta absolutamente
nada** — solo crea superficie ilimitada de soft-404 y secuestra `/robots.txt` y `/sitemap.xml`.

**Corolario para el futuro:** si `app.routes.ts` deja de estar vacío, hay que volver a poner el
rewrite, y bien: excluyendo assets y archivos con extensión.

## 🟠 S3 · Cache-Control de 0 segundos en todos los assets con hash

**Medido en producción.** Todos los artefactos, incluidos los que llevan fingerprint:

```
main-EN72B23R.js      →  Cache-Control: public, max-age=0, must-revalidate
styles-WQ3NXKM7.css   →  public, max-age=0, must-revalidate
scripts-FR7HA4WI.js   →  public, max-age=0, must-revalidate
```

`outputHashing: "all"` garantiza que esos archivos **jamás cambian de contenido** — si cambian,
cambia el nombre. Y aun así el navegador los revalida en cada visita.

**Siendo preciso con el coste:** la revalidación devuelve **304**, así que no se retransmiten los
2,3 MB. Lo que se paga son **4 round-trips condicionales bloqueantes antes de poder pintar**, en
cada visita repetida. En móvil con latencia alta, cientos de milisegundos regalados.

**Aviso al arreglarlo:** `immutable` solo es seguro para `.js`/`.css` **porque llevan hash**. Nada
bajo `public/assets/` lo lleva — `profile.png` mantiene su nombre entre despliegues, así que ahí
toca `stale-while-revalidate`, no `immutable`, o un cambio de foto tardaría un año en verse.

## 🟠 S4 · El LCP es `profile.png` y no tiene ninguna prioridad declarada

**Medido** a 1366×900, área visible de cada candidato:

| Elemento | Área visible |
|---|---|
| **`<img src="profile.png">`** | **215.702 px²** |
| `<div>` "Borja Sanz Gresa" | 81.607 px² |
| `<div>` "Full-stack web developer" | 56.527 px² |

**Gana por 2,6×.** Pesa 290 KB en PNG, sin `NgOptimizedImage`, sin `priority`, sin `width`/`height`.
Empieza a descargarse a los 223 ms, **después de todo el JS**.

**Matiz honesto:** sus dimensiones **no están mal**. Se renderiza a 464 px CSS; con DPR 2 hacen
falta 928 y la fuente tiene 980. **El problema es el formato, no el tamaño.** No lo redimensiones.

## 🟠 S5 · Popper es 100 % código muerto, y `es.svg` pesa 91 KB

**Popper (20 KB).** `bootstrap.min.js` —no el `bundle`— **no incluye Popper**, y Popper solo lo
necesitan Dropdown, Tooltip y Popover. El barrido de `data-bs-` en todo `src/` devuelve
exclusivamente ScrollSpy y Collapse. **Cero dropdowns, cero tooltips, cero popovers.** Se carga, se
queda en memoria, no lo usa nadie.

**La bandera española: 91.011 bytes.** El CSS de `flag-icons` viene de un CDN externo (28 KB para
270 banderas, se usan 2) y el escudo de armas del SVG español pesa 91 KB **para renderizarse en un
botón de 32×24 px**. Es más pesado que cualquier recurso de la página salvo `main.js`, `styles.css`
y las dos fotos. (`gb.svg`, en cambio, son 504 bytes.)

## 🟡 S6 · Otros

| ID | Hallazgo |
|---|---|
| **S7** | `brand_logo.png`: **53 KB, 658×280, renderizado a 60 px de ancho.** 11× más píxeles de los necesarios. Y `height="auto"` no es un valor válido para el atributo HTML `height`: el navegador lo descarta. |
| **S8** | `FV_w60.jpg`: **21 KB para 60×52 px.** Debería rondar 1-2 KB. Guardado sin compresión efectiva. |
| **S9** | Los tres `<youtube-player>` cargan en el arranque, a ~3.800 px del inicio. Medido: `embed/nRx_toc24nw` tarda **5.487 ms**. Ninguno lleva `loading="lazy"`. Son además las paradas de tabulación #24, #33 y #42. |
| **S10** | `NgbModule` **entero** importado para una sola directiva (`[ngbCollapse]`). Cambio de una línea: `NgbCollapse`. |
| **S11** | Sin `preconnect` a `fonts.gstatic.com` ni a `cdn.jsdelivr.net`. |
| **S12** | `hreflang` **no aplica** y conviene decirlo: requiere URLs distintas por idioma. Este sitio sirve un documento y cambia el idioma en cliente. **Consecuencia: el contenido en español es hoy invisible para Google.** Arreglarlo de verdad exige rutas por idioma — es rediseño, no parche. |

## Lo que está bien y NO hay que tocar

Para que el informe no se lea como que todo está mal:

- **El favicon existe y es correcto.** 1.325 bytes, 32×32, se sirve con 200. Y **no es el del
  scaffold de Angular** (md5 distinto): es un icono propio.
- **El `outputDirectory` está bien resuelto.** `angular.json` dice `dist/portfolio` y el builder
  emite en `dist/portfolio/browser`. Es un desajuste que rompe despliegues a menudo, pero **aquí no
  está roto**: el preset de Vercel lo detecta. **No lo cambies porque un informe diga que "parece
  mal".**
- **HTTPS, HSTS y el redirect 308 del apex a `www`**: correctos.
- **No migres los logos del carrusel a SVG.** Contraintuitivo pero medido: las variantes `_w60` ya
  están dimensionadas a los 60 px exactos y **pesan menos que sus SVG** (Node.js: PNG 2.609 B vs
  SVG 6.675 B). Cambiarlas empeoraría la web.

## Sobre SSR: no lo hagas

SSR con Node para una página estática sin datos por petición es puro coste: una función serverless,
un runtime que mantener y una superficie de fallo nueva. No compra nada.

**Prerender (SSG) sí encaja** y para una sola ruta es casi gratis. Pero hay una trampa concreta:
el prerender ejecuta la app en Node, **donde no existe `localStorage`**, y hay cinco accesos sin
guarda — `language-selector.component.ts:32`, `presentation.component.ts:96`,
`footer.component.ts:37`, más `window` en los constructores de `presentation.component.ts:41` y
`footer.component.ts:28`. **El prerender fallará en los cinco hasta que se guarden tras
`isPlatformBrowser()`.**

**Orden recomendado:** haz primero los metadatos estáticos (S1), que resuelven el 80 % del dolor
real por el 5 % del esfuerzo. Deja el prerender para después de la migración de Angular.

---

# Corrección: un falso hallazgo por limitación de la herramienta

Durante la ejecución llegué a afirmar que **las cuatro cifras de la cabecera no se
renderizaban en producción**. **Era falso**, y conviene dejarlo escrito porque el modo de
fallo se puede repetir.

Lo medí en el panel de navegador y salían vacías, tanto en local como en el sitio real. Pero
al comprobarlo a fondo:

```
document.hidden      : true
visibilityState      : "hidden"
frames de rAF en 1 s : 0
```

**El panel nunca compone la página, así que `requestAnimationFrame` no se ejecuta.** La
directiva original se apoyaba en `animationFrameScheduler` de RxJS, que es rAF, de modo que
salía vacía **en el instrumento**, no en el navegador de un usuario.

**Lección para futuras auditorías con esta herramienta:** cualquier cosa que dependa de rAF
—animaciones, contadores, transiciones medidas por frame— no se puede validar aquí. Lo que sí
es fiable: layout (`getBoundingClientRect`), CSSOM, `elementFromPoint`, red y árbol de
accesibilidad. Los otros dos hallazgos de contenido invisible (los iconos de FontAwesome y las
formas de fondo) **no dependen de rAF** y siguen siendo reales: se confirmaron con caja 0×0 y
ausencia de nodos SVG, y el arreglo se verificó con las mismas medidas.

La directiva se reescribió igualmente, pero por un motivo distinto y menor: ahora garantiza
que la cifra aparece aunque rAF esté pausado (pestaña en segundo plano, ahorro de energía) en
vez de quedarse en blanco, y respeta `prefers-reduced-motion`.

---

## Verificacion en produccion del despliegue de contenido (19/08/2026)

Sobre `https://www.borjasanzgresa.com/`, despues del commit `f253402`.

### Un fallo real, y era mio

La primera pasada de verificacion dio esto: el rol seguia siendo el antiguo
("Full-stack web developer"), los subtitulos de proyecto eran los viejos y **29 claves de i18n
salian crudas en pantalla** (`education.grado.title`, `sections.languages`,
`projects.bolsa.subtitle`...). Parecia un despliegue a medias.

No lo era. `curl` contra el CDN devolvia el contenido nuevo y correcto en los dos idiomas, y
`scripts/check-i18n.mjs` daba paridad de 85 claves. Lo que fallaba era **la cabecera de cache que yo
mismo puse en la etapa de rendimiento**: `en.json` y `es.json` viven en `public/assets/i18n/` con
nombre fijo, **no pasan por el hashing del build**, y la regla generica `/assets/(.*)` les aplicaba
`max-age=86400`. El navegador reutilizaba una copia de hasta 24 h antes.

Consecuencia practica, que es lo que importa: **cualquier cambio de texto de esta web tardaba hasta
un dia en llegar al usuario**, sin ningun sintoma que lo delatara. Es un fallo de la configuracion
de despliegue, no del contenido.

Arreglado en `a66a786`: regla propia `/assets/i18n/(.*)` con `max-age=0, must-revalidate`, colocada
**despues** de `/assets/(.*)` en el array porque en Vercel gana la ultima que casa. Verificado que
la cabecera servida cambio (`public, max-age=0, must-revalidate`). Son 10 kB por idioma y devuelven
304 cuando no cambian.

Anotado ademas un metodo de verificacion que me faltaba: `location.reload(true)` **no** invalida
subrecursos (el flag esta deprecado y los navegadores lo ignoran). Hay que forzar la entrada de
cache con `fetch(url, { cache: 'reload' })` antes de recargar. Sin eso mides la copia vieja y
concluyes cualquier cosa.

### Resultado tras el arreglo

Medido con recarga real y el tema persistido en `localStorage` (no cambiando `data-bs-theme` en
caliente, que da lecturas falsas — ver trampa 3 del apendice de instrumentos).

| Comprobacion | ES / oscuro | EN / claro |
|---|---|---|
| Claves de i18n crudas | 0 | 0 |
| Fallos de contraste de texto (1.4.3) | 0 | 0 |
| Aro de chip mas bajo (1.4.11, minimo 3:1) | 3.72 | — |
| Secciones renderizadas | 7 | 7 |
| Nodos de Formacion | 6 | 6 |
| Cifras de cabecera | 4 / 7 / 5 / 2 | 4 / 7 / 5 / 2 |
| Menciones de TFM en subtitulos | 2 | 2 |
| Imagenes rotas | 0 | 0 |
| Scroll horizontal | 0 px | 0 px |

Navegacion: `Presentacion · Competencias · Experiencia laboral · Formacion · Proyectos · Sobre mi`.
Linea de idiomas: `Espanol (nativo) · Catalan (C1) · Ingles (C1)`.
Rol: `Full Stack Software Engineer` en cabecera y en el nodo de experiencia, ya sin divergir.

---

## Hallazgos de la pasada de contenido P2/P3 (19/08/2026)

Anadir dos tarjetas de proyecto obligo a entrar en `CardComponent`, y ahi habia dos cosas.

### El aro de los chips nunca paso 3:1 en tema CLARO

`--chip-ring` valia `#d4bd8c`: **1.83:1** sobre el chip blanco, **1.59** sobre el pie de tarjeta y
**1.68** sobre la pagina. WCAG 1.4.11 pide 3:1 para delimitar un componente no textual.

No es una regresion de esta pasada. El commit `6866f99` ("subir el aro de los chips para pasar 3:1
con margen") **solo toco el token oscuro** (`#7a6d54` -> `#8a7c62`). El claro se quedo sin
comprobar porque la verificacion de aros se hizo con el tema oscuro puesto y nunca se repitio con
el claro. Es un fallo de mi metodo de auditoria, no del arreglo.

Corregido a `#967f4c`: 3.86 / 3.35 / 3.55. Verificado sobre las 82 mediciones de aro de la pagina,
minimo 3.35, todas por encima de 3.

**Leccion de metodo:** una comprobacion de contraste hay que repetirla en los dos temas. Medir uno
y dar por bueno el otro es exactamente como se colo esto.

### La medicion de DOM del card se ha eliminado

`CardComponent` tenia un `viewChild`, un `ResizeObserver` y dos signals para medir el contenedor
del medio, y de ahi salian el tamano del `<youtube-player>` y el recorte del texto.

La primera medida se tomaba en `ngAfterViewInit`, que corre **antes** del layout: valia 0. Eso daba
un `max-height` negativo (invalido, el navegador lo descarta) y un recorte de una sola linea, hasta
que el ResizeObserver llegaba a corregirlo. Es decir, un parpadeo en cada carga a cambio de nada,
porque la igualdad de altura entre las dos columnas ya la daba el `.row` de Bootstrap.

Ahora no se mide nada:

- El recorte es `-webkit-line-clamp` en CSS. Ocho lineas junto a un medio 16:9, cinco cuando la
  tarjeta ocupa el ancho completo.
- El reproductor lo dimensiona la caja `.ratio` de Bootstrap. Hizo falta `!important` en la hoja
  global porque la libreria escribe `width`/`height` **inline** sobre su placeholder y su iframe, y
  eso solo lo gana una declaracion `!important` de hoja de autor.

Verificado a 1280, 768 y 375 px: el reproductor encaja exactamente con su caja en los tres
(405x228, y 326x183 en movil), con miniatura y sin scroll horizontal.

### Aviso sobre una afirmacion que hice y no sostuve

Durante el diagnostico afirme que los tres videos se renderizaban como cajas vacias en produccion.
**No lo demostre.** Lo que vi era el placeholder a 0x0 en el panel del navegador, y ese panel no
compone frames (`document.hidden === true`), asi que **ni `requestAnimationFrame` ni los
`ResizeObserver` se ejecutan**: un componente que depende de un observer para corregir su primera
medida parece roto aqui aunque funcione en un navegador de verdad.

El cambio se sostiene igualmente, pero por otro motivo: quita la dependencia de un observer, no
repara un fallo demostrado. Trampa anadida como la numero 6 de
`.claude/skills/a11y-rendimiento/SKILL.md`.
