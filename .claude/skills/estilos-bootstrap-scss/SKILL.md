---
name: estilos-bootstrap-scss
description: Usar al escribir o modificar cualquier .scss o cualquier atributo class/style de una plantilla de este repo. El sistema es Bootstrap 5.3 por utilidades más una capa fina de SCSS propio con cuatro colores de marca. Dispara ante cambios de estilo, bugs visuales, responsive, z-index, overflow, hover/focus, o cuando se plantee añadir una clase CSS nueva. Explica qué clases existen de verdad y cuáles se están usando sin estar definidas en ningún sitio.
allowed-tools: Read, Grep, Glob
---

# Sistema de estilos de este repo

## Cómo está montado (verificado)

- **Bootstrap 5.3** es la base. La inmensa mayoría del maquetado son clases de utilidad de
  Bootstrap en las plantillas (`d-flex`, `py-4`, `col-md-8`, `position-absolute`, `z-2`...).
- `src/styles.scss` importa Bootstrap entero, luego las Google Fonts, luego
  `styles/_variables.scss` y `styles/_mixins.scss`, y define un puñado de clases de marca.
- `src/styles/_variables.scss`: cuatro colores y nada más.
  `$offwhite: #faf5e9`, `$white: #ffffff`, `$black: #000000`, `$khaki: #f0e68c`,
  `$moccasin: #ffe4b5`.
- `src/styles/_mixins.scss`: tres mixins triviales (`bg-color`, `text-color`, `border-color`).
  Envuelven una sola declaración cada uno; no aportan nada sobre escribir la propiedad.
- Los estilos por componente viven en `*.component.scss` con encapsulación por defecto (Emulated).

## Convenciones a respetar

1. **Utilidad de Bootstrap primero.** Si Bootstrap ya tiene la clase, úsala. No escribas
   `.mi-flex-centrado`.
2. **CSS propio solo para lo que Bootstrap no cubre**: animaciones, formas, máscaras, el timeline.
3. Colores de marca **solo** desde `_variables.scss`. Ver más abajo el problema de los hardcodeos.
4. Indentación de 4 espacios en `.scss` (es lo que hay en todo el repo, y lo que dice
   `.editorconfig`).
5. Nada de `!important` nuevo. Los que hay son deuda, no precedente.

## Problemas del sistema que hay que conocer antes de tocar nada

### Clases usadas que no existen
`presentation.component.html` aplica `custom-gradient`, `inset-0` y `border-box`. **Ninguna de las
tres está definida** ni en el repo ni en Bootstrap 5.3 (comprobado con grep sobre todo `src/`).
Son no-ops silenciosos. Antes de "arreglar" el layout de la cabecera, decide si esas clases
deberían existir o si el maquetado hay que rehacerlo sin ellas.

### `#ffe4b5` hardcodeado en cuatro sitios
`$moccasin` está en `_variables.scss`, pero el literal `#ffe4b5` aparece a pelo en
`navbar.component.scss`, `card.component.scss`, `about-me.component.scss` y
`circular-button.component.scss`. Peor: cada uno redefine `.border-moccasin` con un valor
**distinto** del global:

| Sitio | Definición de `.border-moccasin` |
|---|---|
| `styles.scss` (global) | `border-color: #ffe4b5` (solo el color) |
| `navbar.component.scss` | `border: 1px solid #ffe4b5` (borde completo) |
| `card.component.scss` | `border: 1px solid #ffe4b5` |
| `about-me.component.scss` | `border: 2px dotted #ffe4b5` |

Mismo nombre de clase, cuatro comportamientos. La encapsulación de Angular hace que "funcione",
pero es una trampa: cambiar la global no cambia nada y nadie sabe cuál gana. Al unificar, usa
`var(--bs-*)` o las variables SCSS, y renombra las variantes locales.

### `_variables.scss` no está conectado con Bootstrap
Los colores de marca se definen aparte y luego el código usa `text-primary`, `text-danger-emphasis`,
`bg-body-tertiary`, etc., que son los colores **por defecto** de Bootstrap (azules, rojos). El
resultado es una paleta partida en dos: la crema de la marca y el azul de Bootstrap conviviendo.
Lo correcto es sobrescribir `$theme-colors` de Bootstrap **antes** del `@import`, no después.

### Selector global desde un componente
`timeline.component.scss` empieza con `* { margin: 0; padding: 0; box-sizing: border-box; }`.
Con `ViewEncapsulation.Emulated` queda acotado al componente, pero sigue siendo un reset dentro de
un componente: pisa los márgenes de todos los `<p>` del timeline. Si algún día alguien pone
`encapsulation: None` ahí, revienta la web entera.

### Duplicación app.component.scss / presentation.component.scss
`.drop-shadow`, `.image-fade-bottom`, `.value-proposition`, `.bg-shape-one`, `.bg-shape-two`,
`.bg-blur` y los keyframes `one`/`two` están **duplicados casi literalmente** en los dos archivos,
con diferencias sutiles (el color del `drop-shadow` y la parada del gradiente de la máscara). Las
de `app.component.scss` probablemente están muertas: el marcado que las usa vive en
`presentation.component.html`. Verifícalo antes de borrar.

### Bucle SCSS de 100 iteraciones
`timeline.component.scss` genera `.timeline-container:nth-child(1..100)` con `animation-delay`
de 1s a 100s. Hay 4 nodos. Son 96 reglas muertas, y un delay de 4s para el último nodo visible.

### `@import` deprecado
`@import 'bootstrap/scss/bootstrap'` — Dart Sass va a eliminar `@import`. Migrar a `@use` /
`@forward` es necesario tarde o temprano, pero cambia las reglas de visibilidad de variables: hay
que revisar cada archivo que consuma `_variables.scss`. No lo mezcles con otros cambios.

## Cómo verificar un cambio visual

No se puede validar un bug visual leyendo el CSS. Hay que verlo:

```bash
npm start
```

y comprobar en `http://localhost:4200` a 375 px, 768 px, 1024 px y 1440 px. Los breakpoints que el
repo usa a mano son 600 px (timeline), 767 px (`value-proposition`) y 768 px (bocadillos, en
TypeScript vía `window.innerWidth`), y no coinciden con los de Bootstrap (576/768/992/1200). Esa
descoordinación es fuente de bugs en la franja 600–768 px.

## Posicionar con una rejilla, no midiendo el DOM

Los tres bocadillos de la cabecera se colocaban desde TypeScript: se media la foto en cada
`resize` y cada bocadillo se situaba restando **su propio ancho** dividido por 2, 2.25 o 2.5.

Nunca funciono, y el motivo es estructural: ese ancho depende de `max-width: 25vw` (el viewport)
**y del largo del texto traducido**. O sea que la posicion se movia al cambiar de tamano de
pantalla Y al cambiar de idioma, mientras que los tres divisores eran constantes fijas ajustadas
a ojo en una combinacion concreta. Fuera de ella, mal.

La sustitucion es una rejilla superpuesta cuya columna central mide **lo mismo que la foto**,
compartiendo un token:

```scss
.hero-figure   { --foto-ancho: max(260px, 35%); position: relative; display: flex; }
.hero-figure__photo { width: var(--foto-ancho); }
.hero-bubbles  {
    position: absolute; inset: 0; display: grid;
    grid-template-columns: 1fr var(--foto-ancho) 1fr;   /* hueco | foto | hueco */
    grid-template-rows: repeat(12, 1fr);
}
.hero-bubble--uno { grid-column: 1; grid-row: 3 / span 2; justify-self: end; }
```

Lo que se gana no es solo quitar codigo: colocar en la columna 1 o 3 hace **imposible** por
construccion que un bocadillo tape la foto, que era el otro problema. Medido a 768, 1280 y 1920
px: el hueco con la foto es de 14 px en los tres, y las posiciones son identicas en espanol y en
ingles.

Dos detalles que se pagan al pasar de JS a CSS:

- **`justify-content` del padre no alinea a un hijo `position: absolute`.** El `h1` del nombre
  quedo descentrado hasta ponerle `left: 0; right: 0; text-align: center`.
- **`pointer-events: none` en la rejilla** y `auto` en los bocadillos: si no, la capa que cubre
  toda la figura se come los clics de lo que hay debajo.

Y una trampa al verificar: para comprobar si algo esta centrado, compara contra
`document.documentElement.clientWidth`, **no contra `innerWidth`**. El segundo incluye la barra de
scroll (15 px aqui) y da una desviacion de 8 px que no existe.
