---
name: a11y-rendimiento
description: Usar al tocar plantillas HTML, imágenes, fuentes o configuración de build de este repo, y al auditar la web. Cubre accesibilidad (roles, alt, foco visible, navegación por teclado, jerarquía de headings, contraste) y rendimiento web (Core Web Vitals, tamaño de bundle, budgets, imágenes, fuentes). Dispara ante img sin alt, un div con (click), aria-*, tabindex, cambios en angular.json budgets o styles, y ante cualquier petición de "mejorar Lighthouse" o "que cargue más rápido".
allowed-tools: Read, Grep, Glob, Bash
---

# Accesibilidad y rendimiento

## Accesibilidad: lo que hay que mirar en este repo

La paleta es clarísima (`#faf5e9` offwhite, `#f0e68c` khaki, `#ffe4b5` moccasin, blanco) sobre
texto que a menudo es `text-secondary` de Bootstrap. **El contraste es el riesgo número uno de
esta web.** Calcula el ratio real, no lo estimes:

- Texto normal necesita 4.5:1 (WCAG AA), texto grande (≥24px o ≥18.66px bold) 3:1.
- Sospechosos concretos: los bocadillos (`bg-moccasin` + `text-secondary`, `font-size: 0.8rem`),
  las cabeceras de card (`#f8eed6` de fondo) y los tooltips de `circular-button`.

Checklist específica de lo que existe aquí:

- **Elementos interactivos que no son botones.** `CircularButtonComponent` mete un `<li>` dentro de
  un `<a>`, sin `<ul>` padre. HTML inválido y el lector de pantalla no lo anuncia como lista ni
  como botón. Además el `<a href="">` vacío cuando no hay `link` es un enlace a ninguna parte que
  igualmente recibe foco.
- **Tooltips solo con `:hover`.** `.wrapper .icon:hover .tooltip` no tiene equivalente `:focus` ni
  `:focus-within`. Con teclado el tooltip nunca aparece. Añade `:focus-visible`.
- **Foco eliminado a propósito.** `navbar.component.scss` pone `outline: none !important` en
  `:focus` del toggler. Eso es una barrera, no un detalle estético. Sustituye por un
  `:focus-visible` con anillo propio visible.
- **Jerarquía de headings.** Los títulos de sección en `app.component.html` son `<div class="fs-3">`,
  no `<h2>`. Visualmente parecen headings, semánticamente no existen. La página no tiene `<h1>`.
  Dentro de las cards se usa `<h4>`/`<h6>` y en el timeline `<p class="h4">` (clase de heading
  sobre un párrafo). Hay que reconstruir el árbol: un `h1`, `h2` por sección, y `h3` dentro.
- **`alt` de imágenes.** Varias imágenes decorativas llevan `alt` descriptivo cuando deberían
  llevar `alt=""` (el logo del timeline, la imagen de fondo del perfil). Y `card.component.html`
  hace `[alt]="media.altText"` donde `altText` es opcional: si no viene, el atributo desaparece.
- **`<main tabindex="0">`** en `app.component.html`. Mete un stop de tabulación inútil. Bootstrap
  lo pide para el scrollspy; comprueba si sigue siendo necesario.
- **Idioma.** `index.html` fija `lang="en"` en duro, pero la web tiene selector ES/EN. El atributo
  `lang` debe seguir al idioma activo.
- **`prefers-reduced-motion`.** Cero coincidencias de la media query en todo `src/`. **Medido en el
  navegador**, hay 5 animaciones infinitas propias sin proteger: `.bg-shape-one`, `.bg-shape-two`
  (×2), `.wrap.slide-in` y `.wrap.slide-out`.

  **Matiz importante:** `fa-bounce`, `fa-beat` y `fa-flip` **sí están protegidos** — FontAwesome
  trae su propia media query de movimiento reducido. No los reportes como desprotegidos.

  Detalle que suma dos arreglos en uno: las formas de fondo se animan por `left`/`top`, que fuerzan
  layout en cada frame, en vez de `transform`, que iría por compositor.

## Rendimiento: lo que hay que mirar en este repo

- **FontAwesome entero.** `FontawesomeService` hace `library.add(fas, far, fab)`: mete los tres
  paquetes completos en el bundle. **Medido sobre el bundle compilado: 2.077 definiciones de
  iconos embebidas, y el proyecto usa 16.** Se despliegan a producción iconos como `poop`,
  `hippo` y `dragon`. Es el mayor consumidor del `main.js` de 1,98 MB.
  Importa los 16 iconos sueltos desde `@fortawesome/free-*-svg-icons/faNombre`.
  Además `dom.watch()` escanea el DOM continuamente, lo que cuesta CPU y bloquea zoneless.
- **Bootstrap entero.** `@import 'bootstrap/scss/bootstrap'` trae todo el CSS. Importa solo los
  módulos usados.
- **Fuentes.** `styles.scss` importa Google Fonts con `@import url(...)` después del import de
  Bootstrap. **Comprobado sobre el CSS compilado**: en producción Angular resuelve ese `@import`
  en tiempo de build e inlinea las `@font-face` al principio del archivo, así que las fuentes
  **sí funcionan**. No repitas la hipótesis de que el `@import` se ignora por posición: es falsa
  para el build de producción.

  El problema real es otro y es peor:

  | Familia | Variantes `@font-face` generadas | ¿Se usa? |
  |---|---|---|
  | Fira Sans | 126 | **No** |
  | Josefin Sans | 6 | **No** |
  | Lora | 14 | Sí, solo 400 normal |

  La única declaración `font-family` de todo `src/` es `styles.scss:83` → `"Lora", serif`.
  Son 146 reglas `@font-face` y 146 URLs a `fonts.gstatic.com` en el CSS crítico (47 kB de los
  267 kB) para usar una fuente en un peso. Recorta la query de Google Fonts a
  `Lora:wght@400` (más los pesos que de verdad vayas a usar), o self-hostea.
  Y añade `<link rel="preconnect">` a `fonts.gstatic.com` en `index.html`.
- **`flag-icons` por CDN.** `index.html` enlaza jsdelivr aunque el paquete está en `node_modules`.
  Dependencia externa en la ruta crítica y un origen más que resolver.
- **Imágenes sin optimizar.** `kubernetes.png` 339 KB, `profile.png` 297 KB, `brand_logo_bg.ico`
  270 KB. Y `kubernetes.png` ni siquiera se usa: la plantilla pide `kubernetes_w60.png`. Convierte
  a WebP/AVIF, sirve tamaños correctos y borra lo no referenciado.
- **`NgOptimizedImage`** no se usa en ninguna parte. `profile.png` es con casi total seguridad el
  elemento LCP; debería llevar `priority`.
- **Budgets flojos.** `angular.json` permite 2 MB de warning y 2.5 MB de error en el bundle
  inicial. Para una landing estática eso no es un budget, es una barra libre. Baja a algo que
  duela (500 KB / 700 KB) *después* de haber recortado.
- **Sin lazy loading.** `app.routes.ts` está vacío: todo es una sola página. Es defendible para una
  landing; no fuerces rutas artificiales. Lo que sí aplica es `@defer` para el carrusel, el
  timeline y sobre todo los `youtube-player` (tres iframes de YouTube por debajo del pliegue).

## Cómo medir

No afirmes que algo mejoró sin número. Compila y mira el desglose real:

```bash
npm run build -- --stats-json
```

Para Lighthouse, sobre el build de producción servido en local, no sobre `ng serve`:

```bash
npx http-server dist/portfolio/browser -p 4300
```

Y luego Lighthouse en Chrome DevTools (modo incógnito, throttling móvil) o `npx lighthouse`.
Guarda el número de antes y el de después.


## Limitaciones del panel de navegador al medir

Comprobado a base de tropezar con ellas. Antes de dar por bueno un hallazgo, descártalas:

1. **`requestAnimationFrame` no se ejecuta.** El panel no compone la página
   (`document.hidden === true`, 0 frames en 1 s). Cualquier cosa basada en rAF —contadores,
   animaciones— sale vacía aquí aunque funcione en un navegador real.
2. **`resize_window` no dispara el evento `resize`.** Cambia el viewport por CDP y ya. Si
   pruebas lógica que reacciona a `resize`, lanza `window.dispatchEvent(new Event('resize'))`
   a mano.
3. **Los estilos calculados NO se recalculan al cambiar un atributo en caliente.** Poner
   `data-bs-theme` por JS y leer `getComputedStyle` devuelve valores obsoletos: llegué a ver
   `--chip-ring` con el valor claro y `border-top-color` con el oscuro **en la misma llamada**.
   Para validar un tema hay que **recargar la página** con la preferencia ya puesta en
   `localStorage`, no alternar el atributo en caliente.
4. **Sirve builds cacheados.** Más de una vez cargó un `styles-*.css` con hash que ya no
   existía en `dist/`. Ante un resultado raro, comprueba que el nombre del archivo cargado
   coincide con el del build actual, o usa un puerto nuevo.

Lo que sí es fiable: layout (`getBoundingClientRect`), CSSOM, `elementFromPoint`, red y árbol
de accesibilidad.

## Utilidades de color de Bootstrap y modo oscuro

No todas responden a `data-bs-theme`. Medido:

| Responden al tema | NO responden (valor fijo) |
|---|---|
| `text-*-emphasis`, `border-*-subtle` | `text-primary`, `text-success`, `text-danger`, `text-dark` |
| `bg-body-*`, `text-body-emphasis` | `bg-light`, `bg-dark`, `bg-white`, `text-white`, `text-black` |

Usar una de las fijas en un componente que debe cambiar de tema deja contrastes de 1.16:1.
Y ojo: `bg-white` y `text-black` llevan `!important`, así que **no se pueden redefinir**; por
eso las clases de marca se llaman `.bg-surface` y `.text-brand`.

Los `border-*-subtle` sí responden, pero en oscuro se vuelven **oscuros** (están pensados para
fondos claros): no sirven para delimitar sobre una superficie oscura. Para eso está
`--chip-ring`.

### 5. El panel sirve subrecursos desde cache aunque recargues

`location.reload(true)` no invalida nada: el flag esta deprecado. Un JSON de i18n o un CSS sin hash
puede seguir saliendo de la copia vieja despues de un despliegue, y lo que mides no es lo que hay
en produccion. Fuerza la entrada de cache antes de recargar:
`await fetch(url, { cache: 'reload' }); location.reload();`

### 6. ResizeObserver tampoco se dispara (misma causa que rAF)

`document.hidden` es `true` y el panel no compone frames, asi que **la entrega de callbacks de
ResizeObserver no ocurre nunca**. Ni siquiera la primera, la que la especificacion garantiza al
llamar a `observe()`. Comprobado: observer recien registrado, 1,4 s de espera, **0 callbacks y 0
frames**.

Consecuencia practica, y ya me ha mordido: cualquier componente que mida el DOM con
ResizeObserver **parece roto en este panel aunque este bien en produccion**. Vi el placeholder de
los tres videos de proyectos a 0x0 y concluí que estaban rotos en produccion. No lo demostre: el
0x0 es exactamente lo que se ve cuando la primera medida vale 0 y el observer que deberia
corregirla no llega a ejecutarse.

Antes de acusar a un componente que mide el DOM:

```js
let n = 0; const t0 = performance.now(); let frames = 0;
const bucle = () => { frames++; if (performance.now() - t0 < 1000) requestAnimationFrame(bucle); };
requestAnimationFrame(bucle);
new ResizeObserver(() => n++).observe(elemento);
// a los ~1,4 s: si frames === 0, el panel no compone y n === 0 no significa nada.
```

Si `frames === 0`, el panel no puede decidir nada sobre codigo que dependa del ciclo de
renderizado. Lo unico que se puede afirmar desde aqui son las lecturas **sincronas** de layout
(`getBoundingClientRect`, `offsetWidth`), que si son fiables.

Regla que se saca de esto: **preferir `afterNextRender` a `ngAfterViewInit`** para medir. La
primera corre despues del layout y da un valor bueno a la primera; la segunda corre antes y deja
al componente colgado de un observer, que es justo lo que aqui no se puede verificar.

## Comprobar que ninguna imagen esta deformada

Esta comprobacion no existia y costo cara: la regla global `img { height: auto }` desaparecio en un
commit de tema, y la **foto de cabecera** (980x980) estuvo sirviendose a 434x980 en escritorio y
260x980 en movil. Un 55% y un 73% de deformacion, en el primer elemento que ve quien entra, durante
varios despliegues. Ninguna de las comprobaciones que habia lo detecto, porque median contraste,
claves de i18n, imagenes rotas y scroll horizontal: **ninguna comparaba la proporcion pintada con la
natural**.

La causa de fondo es que `width` y `height` en el HTML son buenos para el CLS pero fijan las DOS
dimensiones. Sin `height: auto`, cualquier ancho impuesto por CSS (aqui `max-width: 35%`) aplasta la
imagen en vez de reescalarla.

```js
[...document.querySelectorAll('img')].map(i => {
  const r = i.getBoundingClientRect();
  if (!r.width || getComputedStyle(i).objectFit !== 'fill') return null;   // cover/contain recortan, no deforman
  const natural = i.naturalWidth / i.naturalHeight, pintado = r.width / r.height;
  const desviacion = Math.abs(natural - pintado) / natural * 100;
  return desviacion > 3 ? { src: i.src, natural, pintado, desviacion } : null;
}).filter(Boolean)
```

Dos matices para no perseguir fantasmas:

- **Filtra por `object-fit`.** Con `cover` o `contain` la proporcion pintada NO tiene por que
  coincidir con la natural: la imagen se recorta o se ajusta, que es lo que se le ha pedido. Solo
  `fill` (el valor por defecto) deforma.
- **Tolera un 3%.** Los redondeos a pixel entero en imagenes pequenas dan desviaciones de 1-2% que
  no son un fallo.
