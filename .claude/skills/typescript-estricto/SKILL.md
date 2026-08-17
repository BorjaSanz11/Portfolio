---
name: typescript-estricto
description: Usar al escribir o revisar TypeScript en este repo, y siempre que aparezca la palabra any, un cast con as, un acceso dinámico del tipo (this as any)[clave], o una aserción no nula con !. También al valorar si un tipo debe ser interface, type o enum. El tsconfig ya está en strict con strictTemplates, así que cualquier any es una fuga deliberada que hay que cerrar, no un default heredado.
allowed-tools: Read, Grep, Glob
---

# TypeScript estricto en este repo

## Qué está ya activado (leído de tsconfig.json, no supuesto)

`strict`, `noImplicitOverride`, `noPropertyAccessFromIndexSignature`, `noImplicitReturns`,
`noFallthroughCasesInSwitch`, `isolatedModules`, y en `angularCompilerOptions`:
`strictInjectionParameters`, `strictInputAccessModifiers`, `strictTemplates`.

Es una configuración buena. El problema no es el tsconfig, es que el código la esquiva.

## Las fugas concretas que hay que cerrar

### 1. `const x: any = [...]` para listas de imports
El patrón se repite en **todos** los componentes:

```ts
const directives: any = [NgClass];
const modules: any = [TranslateModule];
```

El `any` no aporta nada y desactiva la comprobación de los `imports` del componente. Se arregla
sin ceremonia: quita la anotación y deja inferir, o pon el tipo real.

```ts
const directives = [NgClass] as const;
```

Alternativa más simple y preferible: mete los símbolos directamente en `imports: [...]` del
decorador y borra las constantes intermedias. No aportan nada.

### 2. Acceso dinámico por string en `CardComponent`
`setContainerDimentions()` hace `(this as any)[\`${containerKey}Container\`]`. Doble `as any`,
además de un typo en el nombre del método. Se sustituye por acceso directo a la propiedad: solo
se llama con `'media'`, así que la indirección no compra nada.

### 3. `TypeofPipe.transform(value: any, type: string): boolean`
Este pipe existe porque `ngx-translate` devuelve `string | string[]` según la clave, y la
plantilla no sabe cuál toca. La solución tipada no es tipar el pipe: es que el origen de contenido
declare el tipo (ver la fase 3 y la skill `contenido-i18n`). Mientras el pipe siga, al menos
`value: unknown`.

### 4. `@Input() cardStyle?: { [klass: string]: any }`
Es la firma que espera `NgStyle`. Importa `Record<string, string | number>` o el tipo que exponga
`@angular/common` en vez de reintroducir `any`.

### 5. Aserciones `!` en `@ViewChild`
`@ViewChild('x') x!: ElementRef` miente al compilador: la propiedad **sí** es undefined hasta
`ngAfterViewInit`. Migrar a `viewChild()` (ver skill `angular-moderno`) devuelve un
`Signal<T | undefined>` y elimina la mentira. Mientras tanto, no borres los `?.` defensivos que ya
hay: son lo único que sostiene el código.

### 6. `Array<Partial<CircularButtonComponent>>` como tipo de datos
`projects.component.ts` y `presentation.component.ts` usan un componente como si fuera una
interfaz de datos. Funciona por casualidad estructural y se rompe en cuanto el componente gane un
método. Y `ProjectsComponent.cards` remata con `as Array<CardComponent>`, un cast a fuerza bruta
sobre objetos que no son componentes. Define interfaces de datos propias
(`TechBadge`, `ProjectCard`) — es exactamente el trabajo de la fase 3.

## Reglas

- `any` prohibido. Si no sabes el tipo, `unknown` + estrechamiento explícito.
- Nada de `as` para callar al compilador. `as const` y `as unknown as T` documentado con el
  motivo son las únicas excepciones.
- Uniones discriminadas antes que campos opcionales sueltos. El `CardMediaItem` de hoy
  (`{ path?: string; type: 'image' | 'video' }`) debería ser
  `{ type: 'image'; src: string } | { type: 'video'; youtubeId: string }`.
- `interface` para formas de objeto, `type` para uniones y alias.
- Nada de `enum`; usa uniones de literales.
- `readonly` en los arrays de datos constantes a nivel de módulo.

## Cómo comprobar

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Ojo: `tsc` **no** valida plantillas. Para eso hace falta `npm run build`, que es quien ejecuta
`strictTemplates`. Un cambio en un `.html` que no rompe `tsc` puede romper la build.
