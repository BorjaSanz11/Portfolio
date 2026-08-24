---
name: contenido-i18n
description: Usar siempre que se toque texto visible de la web, se añada o renombre una clave de traducción, o se modifique public/assets/i18n/en.json o es.json. También al diseñar o refactorizar la capa de contenido (experiencia, proyectos, skills, textos de sección). Dispara ante el pipe translate, TranslateService, claves como experience.* o projects.*, y ante cualquier petición de cambiar o añadir contenido de la web.
allowed-tools: Read, Grep, Glob
---

# Capa de contenido e i18n

## Cómo está montado hoy (verificado)

El contenido está **repartido en tres capas** y hay que entender la división antes de tocar nada:

1. **`public/assets/i18n/en.json` y `es.json`** — todo el texto visible. Cargados en runtime por
   `ngx-translate` vía `TranslateHttpLoader` desde `/assets/i18n/`.
2. **Constantes de TypeScript a nivel de módulo** — la *estructura*: qué nodos tiene el timeline,
   qué proyectos hay, qué tecnologías lleva cada uno, qué logos salen en el carrusel. Viven
   esparcidas en cinco archivos:
   - `app.component.ts` → `expertiseCarouselItems`, `furtherKnowledgeCarouselItems` (12 items con
     atribuciones de licencia)
   - `sections/experience/experience.component.ts` → `timelineNodes` (4 empleos)
   - `sections/projects/projects.component.ts` → `fvTechs`, `pcsTechs`, `cards` (4 proyectos)
   - `sections/presentation/presentation.component.ts` → `dataFigures` (4 métricas), `socials`
   - `components/core/footer/footer.component.ts` → `socials` (**duplicado** del de presentation,
     con distintas clases CSS)
   - `components/core/navbar/navbar.component.ts` → `items` (5 entradas de menú)
3. **Literales en plantillas** — rutas de imagen sueltas (`assets/images/aboutMe.jpg`,
   `assets/images/profile.png`, el logo del navbar) y el año del footer.

Los `.ts` **no contienen texto**: contienen *claves* (`'experience.fv.title'`) que la plantilla
resuelve con el pipe `translate`. Esa parte está bien pensada. El problema es que la estructura
está pegada a los componentes.

## Reglas duras

### Las dos claves siempre a la vez
Cada clave debe existir en `en.json` **y** en `es.json`. `useDefaultLang: true` hace que una clave
que falte en español caiga silenciosamente al inglés: no verás un error, verás texto en el idioma
equivocado. Si añades, renombras o borras una clave, hazlo en los dos archivos en el mismo commit.

### Valores string vs array
Algunas claves valen un `string` y otras un `string[]` (párrafos). Por eso existe `TypeofPipe` y
por eso las plantillas tienen ese bloque `@if (parts | typeof:'string')` repetido en
`timeline`, `card` y `about-me`. **No cambies el tipo de una clave existente** sin revisar las tres
plantillas. Si diseñas el modelo nuevo, normaliza a `string[]` siempre y elimina la rama doble.

### El idioma se guarda en `localStorage['lang']`
Lo lee `LanguageSelectorComponent` y también `downloadCV()` en `presentation.component.ts` y
`footer.component.ts`, para elegir entre `CV_Portfolio_EN.pdf` y `CV_Portfolio_ES.pdf`. Si tocas
la clave de storage o los códigos de idioma, esos tres sitios se rompen a la vez. Nota: si
`localStorage` tuviera un valor distinto de `en`/`es`, `downloadCV` pediría un PDF inexistente.

### Nada de texto nuevo en plantillas
Todo texto visible pasa por una clave de i18n. Sin excepciones.

## Hacia dónde va esto (fase 3)

El objetivo es un origen de datos único y tipado en `src/app/data/` (o `src/app/content/`) con sus
interfaces, de forma que actualizar el CV no obligue a abrir un `.ts` de componente. El reparto
correcto es:

- **Datos tipados en TS**: estructura, orden, ids, rutas de imagen, urls, tecnologías, fechas
  en formato máquina, claves de i18n.
- **JSON de i18n**: exclusivamente cadenas traducibles.

Interfaces a definir como mínimo: `WorkExperience`, `Project`, `TechBadge`, `SkillGroup`,
`SocialLink`, `Metric`, `NavItem`. Los dos arrays `socials` duplicados se unifican en uno con
variantes de estilo por consumidor.

**Al ejecutar ese refactor, el texto se migra literal.** Ni una palabra distinta. Cambiar contenido
y cambiar arquitectura en el mismo commit hace el diff irrevisable, y el contenido nuevo es una
iteración aparte (el informe de contenido que la guía es privado y no está en el repositorio).

## Comprobar que las dos traducciones cuadran

```bash
node -e "const a=require('./public/assets/i18n/en.json'),b=require('./public/assets/i18n/es.json');const f=(o,p='')=>Object.entries(o).flatMap(([k,v])=>v&&typeof v==='object'&&!Array.isArray(v)?f(v,p+k+'.'):[p+k]);const A=f(a),B=f(b);console.log('solo en EN:',A.filter(k=>!B.includes(k)));console.log('solo en ES:',B.filter(k=>!A.includes(k)));"
```

## Los JSON de i18n no llevan hash: cuidado con la cache

`en.json` y `es.json` se sirven desde `public/assets/i18n/` con **nombre fijo**. No pasan por el
hashing del build, asi que la cabecera `Cache-Control` es lo unico que decide cuando el usuario ve
un cambio de texto.

Esto ya rompio un despliegue: la regla general de `vercel.json` para `/assets/*` era
`max-age=86400, stale-while-revalidate=604800`. Al desplegar la seccion de Formacion, el JSON en el
CDN ya tenia el contenido nuevo (`curl` lo confirmaba) pero el navegador seguia pintando el rol
antiguo y `education.languagesList` **en crudo**, porque reutilizaba su copia de hasta un dia antes.
Diagnosticarlo como "no se ha desplegado" habria sido falso.

`vercel.json` tiene ahora una regla especifica, **colocada despues** de la de `/assets/(.*)` para
que gane sobre ella:

```json
{ "source": "/assets/i18n/(.*)",
  "headers": [{ "key": "Cache-Control", "value": "public, max-age=0, must-revalidate" }] }
```

Son 10 kB por idioma y devuelven 304 cuando no cambian, asi que el coste es un round-trip
condicional a cambio de que el texto sea inmediato.

### Como verificar contenido en produccion sin enganarte

1. **El CDN y el navegador se comprueban por separado.** `curl -H 'Cache-Control: no-cache'` te dice
   que hay desplegado; no te dice que esta viendo el usuario.
2. **`location.reload(true)` no sirve.** El segundo argumento esta deprecado y los navegadores lo
   ignoran: recarga el documento pero los subrecursos siguen saliendo de cache. Para forzar la
   revalidacion hay que tocar la entrada de cache antes:
   ```js
   await fetch('/assets/i18n/en.json', { cache: 'reload' });
   location.reload();
   ```
3. **Una clave cruda en pantalla (`education.grado.title`) casi nunca es un fallo del build.** Con
   `useDefaultLang: true` una clave que falte en un idioma cae al otro en silencio; que salga cruda
   significa que **falta en los dos**, o que el JSON cargado es viejo. Antes de tocar codigo,
   compara `scripts/check-i18n.mjs` (local) con lo que sirve el CDN.
