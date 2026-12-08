---
description: Regenera los dos CV genéricos (ES y EN) del portfolio desde cv-base.md y los exporta a PDF ATS
---

Regenera los CV descargables de la web desde la fuente de verdad profesional.

# Por qué este comando existe y no se usa `/optimizar`

`cv-optimizer` ya tiene un pipeline de CV, pero está construido **alrededor de una
oferta** y aquí no hay ninguna. No es una diferencia de matiz:

- Su input obligatorio es `data/ofertas/<archivo>`.
- Su Fase 1 deriva empresa, rol, sector, keywords, salario, ubicación **y el idioma**
  de esa oferta. Sin oferta los ocho campos son nulos.
- Su Fase 1.5 es un cribado de viabilidad contra los *deal-breakers* de la oferta.
- Su Fase 2 lanza al subagente `researcher` a investigar la empresa: coste sin objeto.
- Su Fase 3 valida keywords de la oferta, idioma de la oferta y orden por relevancia
  **para la oferta**: tres de sus seis criterios dejan de poder evaluarse.
- Su Fase 4 produce un reporte de alineación puntuado contra salario y sector.

Además el idioma allí **se deriva** de la oferta y produce **un** CV, mientras que la
web necesita **dos**, ES y EN. Y registra una línea en `runs.jsonl` con
`command="optimizar"` y un veredicto de candidatura, que aquí ensuciaría el histórico.

**Nunca inventes una "oferta genérica" para poder usar `/optimizar`.** Aplicaría con
toda diligencia las keywords que te hubieras inventado y saldría un CV sesgado hacia un
puesto ficticio, sin que se note.

Lo que sí se reutiliza es todo lo que no depende de una oferta: el catálogo, las reglas
ATS y el export a PDF.

# Regla dura: `cv-optimizer` es de SOLO LECTURA

Se lee su conocimiento; no se escribe **nada** ahí: ni un CV, ni una métrica, ni un
fichero temporal. Hay un hook que lo bloquea, y además es una instrucción explícita del
usuario. Todo lo que este comando produce vive en este repositorio.

# Entradas

| Qué | Dónde | Uso |
|---|---|---|
| Catálogo profesional | `../cv-optimizer/knowledge/cv-base.md` | única fuente de verdad del contenido |
| Reglas de redacción y ATS | `../cv-optimizer/.claude/skills/cv-optimization/SKILL.md` | principios ATS, fórmula XYZ, verbos, checklist final |

Si `../cv-optimizer` no está accesible, **detente y dilo**. No reconstruyas el CV de
memoria ni a partir de los textos de la web: la web es un derivado, no la fuente.

# Criterio de selección (esto es lo que sustituye a "según la oferta")

Sin oferta hace falta un criterio editorial fijo, o cada regeneración saldría distinta.
El lector es un reclutador que acaba de leer el portfolio y quiere el documento formal,
así que el eje de relevancia es **la amplitud del perfil como Product Full Stack
Engineer**, no el encaje con un puesto.

- **Posicionamiento:** Product Full Stack Engineer (desde 12/2026). El mismo titular que usa la web;
  si divergen, es un fallo.
- **Logros (A#):** todos los que aporten una capacidad distinta. La skill no pone tope
  y dice que pueden ser los nueve si el perfil es amplio; genérico es el caso más amplio
  que existe. Lo que se elimina es la repetición, no la cantidad.
- **Proyectos (P#): exactamente 3**, que es el tope de la skill. Por defecto **P1, P4 y
  P6**: los dos con validación externa (Mención Especial 2025 y 2023, publicación y
  adopción) más el de mayor amplitud técnica. El trabajo de P3 no se pierde: entra como
  logro (A4) bajo el rol.
- **Experiencia anterior no técnica** (tutor, monitor, clases particulares): un bloque
  compacto al final. La skill la trataría como ruido frente a una oferta tech concreta,
  pero en un CV genérico sostiene la continuidad temporal desde 2016 sin ocupar espacio.
- **Educación:** la titulación **técnica va primero**, no la más reciente. Es la regla
  §4.5 de la skill, y el propio `/optimizar` avisa de que es "el fallo que más se
  escapa" porque el criterio cronológico parece razonable. El Máster en Gestión
  Portuaria va después del de Informática aunque sea posterior.
- **Fuera:** permisos de conducir, intereses y la lista de soft skills en bruto.

## Regla atómica (§4.3 de la skill) — no negociable

El `Tech` de un logro y el `Tech-stack` de un proyecto son exclusivos de ese ítem. Nunca
traslades una tecnología ni una métrica de un ítem a otro. Es el fallo más común del
pipeline original y aquí no hay QA de segundo agente que lo cace, así que **revísalo
proyecto por proyecto antes de exportar**.

# Datos de contacto: decisión tomada

Este PDF lo puede descargar cualquiera y es indexable por bots, a diferencia del CV que
se manda a una empresa concreta.

- **Sí:** ubicación, email, web, LinkedIn, GitHub.
- **No:** el teléfono de `cv-base.md`. Decisión explícita del usuario, coherente con la
  lista de exclusión del informe de contenido, que es privado y vive fuera del repositorio. Si aparece un teléfono en el PDF, es un fallo.

# Idioma

Dos entregables, **mismo contenido, distinto idioma**: ES y EN. No es una traducción
literal del otro; cada uno se redacta en su idioma con naturalidad, pero **las métricas,
las fechas, los nombres propios y los stacks tienen que ser idénticos**. Si un dato
difiere entre las dos versiones, es un fallo.

# Salidas

| Fichero | Qué es |
|---|---|
| `docs/cv/cv-generico-es.md` | fuente en Markdown, revisable en un diff |
| `docs/cv/cv-generico-en.md` | ídem |
| `public/assets/files/CV_Portfolio_ES.pdf` | lo que descarga el usuario |
| `public/assets/files/CV_Portfolio_EN.pdf` | ídem |

**Los nombres de los PDF no se tocan.** `CvService` los construye a partir de
`localStorage['lang']` (`assets/files/CV_Portfolio_${LANG}.pdf`); renombrarlos rompe la
descarga en silencio. Está en la lista de "cosas que no se tocan" de `CLAUDE.md`.

El Markdown se guarda a propósito: un PDF no se revisa en un `git diff` y un CV que se
regenera sin poder verse qué cambió es exactamente el problema que este comando viene a
resolver.

# Export a PDF

Usa la skill `pdf`. Requisitos, que son los mismos del `/pdf` de `cv-optimizer`:

- Una sola columna. Sin tablas de maquetación, cabeceras, pies, imágenes ni iconos.
- Fuente estándar 10-11 pt, A4, márgenes 14-18 mm. Texto **seleccionable**, nunca imagen.
- **Máximo 2 páginas.** Si se desborda, aprieta en este orden: espaciado, márgenes,
  fuente (nunca por debajo de 9.5 pt). Antes de tocar la fuente, recorta contenido.
- Ningún bloque partido entre páginas.
- Ni un `—` (em dash): sustitúyelo por coma, dos puntos o paréntesis.

# Verificación antes de dar por bueno

Ejecuta `node scripts/check-cv.mjs`, que comprueba lo mecánico: que los dos PDF existen,
que tienen 2 páginas o menos, que el texto es extraíble, que no llevan imágenes, que no
aparece el teléfono y que no son más antiguos que `cv-base.md`.

Lo que el script no puede comprobar y tienes que mirar tú:

- Que el titular del CV y el `role` de `public/assets/i18n/*.json` dicen lo mismo.
- Que ningún proyecto lleva una tecnología que en `cv-base.md` pertenece a otro.
- Que las métricas están verbatim, sin redondear ni reasignar.
- Que ES y EN dicen lo mismo.

Al terminar, dime la ruta de los cuatro ficheros, el número de páginas de cada PDF y qué
cambió respecto a la versión anterior.
