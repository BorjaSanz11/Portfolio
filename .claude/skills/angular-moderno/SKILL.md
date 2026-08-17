---
name: angular-moderno
description: Usar al escribir o modificar cualquier componente, directiva o servicio Angular de este repo, y al revisar código Angular existente. Cubre la decisión entre signals y campos mutables, input()/output() frente a @Input/@Output, viewChild() frente a @ViewChild, OnPush, control flow @if/@for, limpieza de suscripciones y el camino hacia zoneless. Dispara también cuando aparezcan @Input, @Output, @ViewChild, *ngIf, *ngFor, ngOnInit, subscribe( o addEventListener en un archivo .ts o .html de src/app.
allowed-tools: Read, Grep, Glob, mcp__angular-cli__get_best_practices, mcp__angular-cli__search_documentation, mcp__angular-cli__onpush_zoneless_migration
---

# Angular moderno en este repo

Antes de decidir nada sobre una API que no domines, consulta `get_best_practices` o
`search_documentation` del servidor MCP `angular-cli`. No cites de memoria: las APIs de signals
han cambiado de firma entre majors.

## Estado real del repo (verificado, no supuesto)

- Todos los componentes ya son `standalone: true`. **No hay NgModules.** No propongas migrarlos.
- El control flow nuevo (`@if`, `@for`, `@switch`) ya está en uso en las plantillas.
  Queda un residuo: `*ngTemplateOutlet` con `<ng-container>`, que es legítimo y **no** es
  el `*ngIf` viejo. No lo confundas.
- **Nada usa signals todavía.** Cero `signal()`, `computed()`, `input()`, `output()`.
- `app.config.ts` usa `provideZoneChangeDetection({ eventCoalescing: true })`. Zone.js sigue
  en polyfills en `angular.json` (build y test).
- **Ningún componente declara `changeDetection: OnPush`.**

## Reglas al tocar código

### Estado de componente
Prefiere `signal()` para estado mutable y `computed()` para derivados. Un campo que solo se
asigna una vez en la construcción y nunca cambia puede seguir siendo `readonly` normal; no
conviertas constantes en signals por moda.

### Entradas y salidas
`input()` / `input.required()` / `output()` en vez de `@Input` / `@Output`. Dos avisos concretos
de este repo:

- `ButtonComponent` y `CircularButtonComponent` declaran `@Output() click`. Eso **sobrescribe el
  evento nativo `click`** del host. Al migrar a `output()` el problema no desaparece: hay que
  renombrar la salida (`clicked`, `pressed`) o eliminarla y dejar que el click nativo burbujee.
  Renombrar es un cambio con radio: `app.component.html`, `card.component.html`,
  `footer.component.html`, `presentation.component.html`, `language-selector.component.html`.
- `ButtonComponent.gradientColors` es un par setter/getter donde el getter devuelve algo distinto
  de lo que entra (`linear-gradient(...)`). Con `input()` eso ya no se puede hacer en el mismo
  miembro: separa en `gradientColors = input('')` + `gradientCss = computed(...)`.

### Consultas de vista
`viewChild()` / `viewChild.required()` en vez de `@ViewChild`. Es lo que elimina los `!` de
aserción no nula que hay hoy en `AppComponent`, `CarouselComponent`, `CardComponent` y
`PresentationComponent`.

### Change detection
Añade `changeDetection: ChangeDetectionStrategy.OnPush` a cada componente conforme lo migres a
signals, no antes. Poner OnPush sobre campos mutables y `addEventListener` manual rompe el
render. Usa `onpush_zoneless_migration` del MCP para que analice el componente antes de tocarlo.

### Efectos secundarios del DOM
Este repo mide el DOM a mano en tres sitios (`CardComponent`, `PresentationComponent`,
`CarouselComponent`) con `getBoundingClientRect()` / `offsetHeight` y listeners de `resize`.
Al modernizarlos:

- Sustituye `window.addEventListener('resize', ...)` por `ResizeObserver` sobre el elemento
  concreto, registrado en un `effect()` o en el constructor con `DestroyRef.onDestroy()`.
- **Nunca** hagas `addEventListener(x, this.f.bind(this))` y luego
  `removeEventListener(x, this.f)`: `bind` crea una función nueva, el listener no se quita nunca.
  Ese fallo existe hoy en `PresentationComponent`, `FooterComponent` y `CardComponent`.
- `cdr.detectChanges()` dentro de un handler de resize (como hace `CardComponent`) es un parche.
  Con signals + OnPush sobra.

### Suscripciones
El repo tiene un `DestroyService` (ReplaySubject + `takeUntil`) usado por `CountUpDirective`.
Para código nuevo usa `takeUntilDestroyed()` de `@angular/core/rxjs-interop`, o mejor `toSignal()`.
No añadas más consumidores de `DestroyService`.

### Zoneless
Solo cuando **todos** los componentes estén en signals + OnPush. Bloqueantes conocidos hoy:
`FontawesomeService` llama a `dom.watch()` de FontAwesome, que muta el DOM por fuera de Angular;
y el JS de Bootstrap (`bootstrap.min.js` cargado como script global) hace lo mismo con el
scrollspy y el collapse. Verifica ambos antes de proponer `provideZonelessChangeDetection()`.

## Qué no hacer

- No introduzcas NgModules.
- No uses `resource()` / `httpResource()` aquí: la app no hace peticiones propias más allá de
  los JSON de i18n, que ya carga `ngx-translate`. Si algún día hay un origen de datos remoto,
  entonces sí.
- No mezcles migración de patrones con cambio de contenido en el mismo commit.
