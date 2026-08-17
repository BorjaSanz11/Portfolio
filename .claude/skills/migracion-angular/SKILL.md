---
name: migracion-angular
description: Usar al planificar o ejecutar una subida de versión mayor de Angular en este repo (hoy en 18.2, destino 20+ como mínimo por Node 24). Cubre el orden de los saltos, ng update, las migraciones automáticas de cada major, las dependencias de terceros que hay que subir en el mismo salto, y qué validar entre saltos. Dispara ante ng update, "subir Angular", "actualizar dependencias", errores de peer dependency, o cualquier duda sobre qué versión de Node/TypeScript exige un Angular concreto.
allowed-tools: Read, Grep, Glob, Bash, mcp__angular-cli__search_documentation, mcp__angular-cli__get_best_practices
---

# Migración de majors de Angular

## Regla de oro

**Un major por vez.** `ng update @angular/core@N @angular/cli@N`, validar, commitear, siguiente.
Nunca saltes de 18 a 22 de golpe: las migraciones automáticas están escritas para aplicarse en
secuencia y se pierden si te saltas un peldaño.

Antes de cada salto, consulta la guía oficial de ese salto concreto:
https://angular.dev/update-guide (from N-1 to N, complejidad "Advanced"). No confíes en la
memoria del modelo para el contenido de una migración.

## Matriz de compatibilidad (angular.dev/reference/versions)

| Angular | Node.js | TypeScript | RxJS |
|---|---|---|---|
| 18.0–18.2 | ^18.19.1 \|\| ^20.11.1 \|\| ^22.0.0 | ≥5.4 <5.6 | ^6.5.3 \|\| ^7.4.0 |
| 19.0–19.2 | ^18.19.1 \|\| ^20.11.1 \|\| ^22.0.0 | ≥5.5 <5.9 | ^6.5.3 \|\| ^7.4.0 |
| 20.0–20.3 | ^20.19.0 \|\| ^22.12.0 \|\| **^24.0.0** | ≥5.8 <6.0 | ^6.5.3 \|\| ^7.4.0 |
| 21.0–21.2 | ^20.19.0 \|\| ^22.12.0 \|\| **^24.0.0** | ≥5.9 <6.0 | ^6.5.3 \|\| ^7.4.0 |
| 22.0 | ^22.22.3 \|\| **^24.15.0** \|\| ^26.0.0 | ≥6.0 <6.1 | ^6.5.3 \|\| ^7.4.0 |

**Consecuencia dura para este proyecto:** Node 24 no está soportado hasta Angular 20. El plazo de
Vercel del 1 de octubre no se puede cumplir fijando Node 24 sobre Angular 18; hay que llegar a
Angular 20 como mínimo. Verifica esta tabla contra la web antes de decidir; cambia con cada
release.

## Dependencias de terceros acopladas al major

Estas hay que subirlas **en el mismo commit** que el core, o el build peta por peer deps:

| Paquete | Regla |
|---|---|
| `@ng-bootstrap/ng-bootstrap` | ng-bootstrap 17→Angular 18, 18→19, 19→20, 20→21, 21→22. Un major suyo por cada major de Angular. Comprueba en su README, no de memoria. |
| `@angular/youtube-player` | Sigue el versionado de Angular. Sube al mismo número. |
| `@fortawesome/angular-fontawesome` | Versionado propio. Consulta su tabla de compatibilidad en cada salto. |
| `@ngx-translate/core` + `http-loader` | v17 cubre Angular 18–22. v18 reescribe sobre signals y **cambia la API** (`ITranslateService`, standalone). Trátalo como migración aparte, nunca dentro de un salto de Angular. |
| `zone.js` | Lo sube `ng update` solo. No lo toques a mano. |
| `bootstrap` | Independiente de Angular, pero ng-bootstrap exige una versión de CSS concreta por fila de su tabla. |

## Migraciones automáticas relevantes aquí

`ng update` ofrece migraciones opcionales. En este repo aplican estas; ejecútalas **en su propio
commit**, separadas del salto de versión, para que el diff sea revisable:

- `control-flow-migration` — ya no hace falta, las plantillas ya usan `@if`/`@for`.
- `standalone` — ya no hace falta, todo es standalone.
- `signal-inputs` / `signal-queries` / `output-migration` — sí aplican. **Aviso**: la migración de
  outputs va a tropezar con los `@Output() click` de `ButtonComponent` y `CircularButtonComponent`.
  Revisa ese diff a mano.
- `inject-migration` (constructor params → `inject()`) — aplica a los 7 constructores con
  inyección que hay.

Lista las disponibles sin aplicarlas:
```bash
npx ng update @angular/core --migrate-only --from=18 --to=19 --dry-run
```

## Procedimiento por salto

1. Rama limpia, working tree limpio (`ng update` se niega si hay cambios sin commitear).
2. `npx ng update @angular/core@N @angular/cli@N`
3. Subir en el mismo commit las dependencias acopladas de la tabla de arriba.
4. `npm run build` — es el único que valida plantillas (`strictTemplates`).
5. Arrancar `npm start` y comprobar a ojo las 5 secciones. Este repo **no tiene tests**, así que
   la validación manual no es opcional, es lo único que hay.
6. Commit del salto. Después, commit aparte por cada migración opcional aplicada.

## Trampas conocidas de este repo

- `styles.scss` usa `@import 'bootstrap/scss/bootstrap'`. Dart Sass ya marca `@import` como
  deprecado y lo va a eliminar. En algún salto la build empezará a avisar y luego a fallar.
  Migrar a `@use` es un cambio con efectos (`@use` no expone las variables globalmente igual que
  `@import`), así que hazlo en su propio commit y no dentro de un `ng update`.
- `angular.json` carga `bootstrap.min.js` y `popper.min.js` como scripts globales. Los cambios de
  builder entre majors a veces reordenan la inyección de scripts; si el navbar collapse o el
  scrollspy dejan de funcionar tras un salto, mira ahí primero.
- `polyfills` incluye `@angular/localize/init` pero el proyecto **no usa** i18n de Angular (usa
  ngx-translate). Es peso muerto que puede quitarse, pero no en el mismo commit que un major.

## Cómo revertir

Cada salto es un commit único en su rama. Revertir es `git reset --hard` al commit anterior y
`npm ci`. Por eso importa que `package-lock.json` entre en cada commit.
