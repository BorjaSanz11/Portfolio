# Informe de huecos de contenido — web vs. cv-optimizer

**Fecha:** 17 de agosto de 2026
**Estado:** solo lectura. No se ha modificado nada, ni en la web ni en `cv-optimizer`.
**Para qué sirve:** entrada de la **siguiente** iteración. El volcado de contenido no entra en la
iteración actual.

**Fuentes cotejadas:**
- Web: `public/assets/i18n/{en,es}.json` (55 claves) + las constantes de estructura de
  `experience.component.ts`, `projects.component.ts`, `presentation.component.ts`,
  `app.component.ts`, `footer.component.ts`, `navbar.component.ts`.
- cv-optimizer: `knowledge/cv-base.md` y `knowledge/perfil-links.md`.

---

# ⛔ Lista de exclusión — datos que NO deben publicarse

**Esto es una lista de exclusión, no una sugerencia.** Nada de lo siguiente debe acabar en la web
en ninguna iteración, salvo que tú lo autorices explícitamente caso por caso.

## Datos personales de contacto

| Dato | Valor en cv-optimizer | Por qué no |
|---|---|---|
| **Teléfono** | `cv-base.md:9` | Nunca. Un número en una web pública se lo lleva un scraper el primer día. |
| **Email personal** | `cv-base.md:7` | Mismo motivo. Si quieres contacto, formulario o email dedicado con alias, no el personal. |
| **Ubicación** | `cv-base.md:5` | La web hoy no dice dónde vives, y eso está bien. Si lo añades, que sea a nivel de ciudad y como decisión consciente, no arrastrado del CV. |
| **Permisos de conducir** | `cv-base.md:284-288` | Irrelevante para un portfolio técnico y es un dato personal de más. |

La web actual **no expone ninguno de estos cuatro**, y el único canal de contacto son los enlaces a
LinkedIn y GitHub. Es la decisión correcta. No la deshagas al volcar contenido.

## Métricas internas del empleador — requieren permiso explícito

Estas son **KPIs operativos internos de Fundación Valenciaport**, no logros públicos. Que estén en
tu CV (documento privado que entregas a un reclutador) no significa que puedan publicarse en una
web indexada por Google.

| Métrica | Origen |
|---|---|
| «60% menos de incidencias en producción» | `cv-base.md` A1 |
| «33% menos de fallos de despliegue» | `cv-base.md` A5 |
| «reducir tickets de soporte >50%, 150+ incidencias/año» | `cv-base.md` A8 |
| «latencia de resolución de 48 h a menos de 1 h» | `cv-base.md` A8 |
| «40% menos de ciclo de desarrollo / >50% menos de esfuerzo técnico» | `cv-base.md` A4 |

**Recomendación:** no publicarlas tal cual. O las autoriza tu empresa por escrito, o se reformulan
en cualitativo («reducción sustancial de incidencias»), que en una web pública funciona igual de
bien y no compromete a nadie.

## Datos que sí son públicos y se pueden usar sin problema

Para que la lista de exclusión no se lea como "no publiques nada":

- **Nombres de proyecto y cliente institucional**: ValenciaportPCS, Autoridad Portuaria de
  Valencia, Fundación Valenciaport, SEAMLESS/ModalNET. Son plataformas y proyectos públicos, y la
  web **ya los nombra**. SEAMLESS además es un proyecto europeo financiado públicamente.
- **APIs y registros públicos**: REAT, MITMA, Aduana.
- **Formación, títulos y premios**: las dos menciones especiales de TFM son distinciones
  académicas públicas.
- **Certificaciones**: los certificados de Google son públicos y verificables.

## Comprobado: no hay datos salariales

Revisado `cv-base.md` completo. **No contiene información salarial, ni expectativas, ni banda.**
No hay nada que excluir por ese lado.

## Un aviso sobre las tecnologías

`cv-base.md` es explícito: *el stack de un proyecto es solo el que aparece en su ficha; nunca
muevas una tecnología entre proyectos ni la tomes del inventario global*. Esa regla existe para el
CV y **debe respetarse igual en la web**. No adornes la ficha de un proyecto con tecnologías del
inventario general.

---

# 1 · Qué hay en cv-optimizer que no está en la web

Ordenado por impacto en un visitante que te está evaluando.

## 🔴 Impacto alto

### 1.1 · No hay sección de formación. Ninguna.

La web **no tiene sección de educación**. La única mención está enterrada en el tercer párrafo de
"Sobre mí": *«He complementado mi perfil técnico con un Máster en Gestión Portuaria»*.

Lo que falta entero:

| Titulación | Institución | Fechas |
|---|---|---|
| Máster en Gestión Portuaria y Transporte Intermodal | APV & UPV | 10/2024 – 07/2025 |
| Máster en Ingeniería Informática | UPV | 2021 – 2023 |
| Grado en Ingeniería Informática | UPV | 2017 – 2021 |
| Erasmus+ | University College Dublin | 01/2021 – 06/2021 |
| Distinción: Grupo de Alto Rendimiento Académico (docencia en inglés) | UPV | — |

**Dos másteres y un grado invisibles.** Es el hueco más grande del informe.

### 1.2 · Dos premios académicos, ninguno mencionado

- **Mención Especial en TFM** (Ingeniería Informática, 2023) — proyecto P6. Publicado en la memoria
  bibliográfica del Puerto de Valencia 2023 y **adoptado por empresas locales**.
- **Mención Especial en TFM** (Gestión Portuaria, 2025) — proyecto P1.

La web presenta "Bolsa de cargas" y "ValenciaportPCS" **sin decir que ambos son TFM premiados**.
Ese detalle es exactamente lo que diferencia un proyecto de portfolio de un proyecto con validación
externa.

### 1.3 · Dos proyectos ausentes

| Proyecto | En la web |
|---|---|
| **P2 — Módulo "Transporte Terrestre" del PCS** (Milestone 5, Autoridad Portuaria de Valencia) | ✅ **Publicado** (19/08/2026) |
| **P3 — Librería de componentes Angular UI/UX** (usada en todos los módulos del PCS) | ✅ **Publicado** (19/08/2026) |

P3 es especialmente relevante para un perfil frontend: **construir un sistema de diseño usado por
todo un ecosistema** es una señal de seniority que hoy no cuentas.

### 1.4 · Uso de agentes de IA en desarrollo (A7)

*«Agentes de IA autónomos integrados en el pipeline de desarrollo, usados como revisores de código
adversariales para garantizar cero regresiones arquitectónicas y adherencia a SOLID.»*

~~**Cero menciones en la web.**~~ ✅ **Publicado** (19/08/2026), en el tercer párrafo de "Sobre mí",
junto a las prácticas de ingeniería (SOLID, código limpio, revisión de código, pruebas unitarias,
Scrum) que tampoco aparecían. Sin porcentajes: son métricas internas del empleador y quedaron
excluidas por decisión explícita.

### 1.5 · Certificaciones

- Google UX Design Professional Certificate (09/2024 – 09/2025)
- Google Cybersecurity Professional Certificate (09/2024 – 08/2025)

~~"Sobre mí" dice que exploras *«nuevas áreas como la Experiencia de Usuario (UX) y la
Ciberseguridad»* — pero **no dice que tengas los dos certificados terminados**.~~ ✅ **Resuelto**
(19/08/2026): los dos certificados están en la sección de Formación como nodos propios, y "Sobre mí"
ya dice "He completado los certificados profesionales de Google en Diseño UX y en Ciberseguridad".

## 🟠 Impacto medio

### 1.6 · Tecnologías del stack que no aparecen

El carrusel muestra 12 logos. Faltan del inventario de `cv-base.md`:

| Ausente | Dónde debería estar |
|---|---|
| **Docker** | Carrusel de DevOps. Está Kubernetes y Rancher pero no Docker, lo cual es raro. |
| **Express.js** | El texto habla del stack MEAN pero la "E" no está en el carrusel. |
| **SQL Server / SQL** | Solo hay MongoDB. Oculta la mitad de tu experiencia con datos. |
| **C#** | Está el logo de .NET, pero el lenguaje no se nombra. |
| **ActiveMQ** | Stack real de P1 y P2. |
| **Figma** | Relevante con el certificado de UX. |
| **Hyperledger Fabric** | Se menciona en el texto de VIGÍA pero no en ninguna lista de tecnologías. |
| **OCR / visión artificial / biometría** | En `cv-base.md` P4 son un bloque central de VIGÍA. En la web **no se mencionan en absoluto**. |
| **RPA** | Sí aparece en el texto de VIGÍA de la web. Correcto. |

### 1.7 · Prácticas de ingeniería sin representar

`cv-base.md` lista: SOLID, Clean Code, Clean Architecture, patrones de diseño, code review, testing
unitario automatizado, análisis de requisitos, Agile/Scrum. **La web no menciona ninguna.**

Ironía a tener en cuenta: la web presume de *testing unitario automatizado* en el CV, y **este
repositorio no tiene ni un test**. Antes de publicarlo, conviene que la etapa 7 del plan esté hecha.

### 1.8 · La faceta de analista de negocio

`cv-base.md` insiste en que actúas como **puente entre autoridades portuarias e ingeniería**,
haciendo análisis de negocio y creación de requisitos (A8, P1, P2). La web te presenta solo como
desarrollador. Para posiciones senior, esa faceta vale tanto como el stack.

## 🟢 Impacto bajo

### 1.9 · Idiomas
Español nativo, **Catalán C1**, **Inglés C1**. La web tiene selector ES/EN pero **no declara tu
nivel de idiomas** en ninguna parte.

### 1.10 · Intereses
"Sobre mí" ya cubre deporte y nutrición. Falta el interés declarado en Industria 4.0 y en la
enseñanza del inglés. Prescindible.

---

# 2 · Qué hay en la web que ya no refleja tu situación o sobra

| # | Qué | Dónde | Problema |
|---|---|---|---|
| **2.1** | **«4 años de experiencia»** | `presentation.component.ts:12` | **Está a fuego y ya es falso.** Desde 11/2021 son **4,8 años**. Se desactualiza sola cada mes. Debe calcularse desde `endDate: null` (ver Fase 3 en `AUDITORIA.md`). |
| **2.2** | **«5 tecnologías dominadas»** | `presentation.component.ts:13` | Te infravalora. El propio carrusel muestra **12 logos** y `cv-base.md` lista bastantes más. |
| **2.3** | **«6 aplicaciones web desarrolladas»** | `presentation.component.ts:14` | **Se contradice con la propia web**, cuyo texto de experiencia dice «Desarrollé **5** aplicaciones web escalables». Y `cv-base.md` habla de 5 PoCs. Una de las dos cifras está mal. |
| **2.4** | **«100% clientes satisfechos»** | `presentation.component.ts:15` | Es la métrica más débil de las cuatro: no es verificable y suena a relleno. En `cv-base.md` el dato real es *«100% de satisfacción del Comité de Innovación del Clúster Valenciaport»*, que es concreto y sí dice algo. |
| **2.5** | **Título profesional** | `role` en i18n | La web dice «Desarrollador web full stack». `cv-base.md` dice **«Full Stack Software Engineer»**. No es lo mismo y el segundo posiciona mejor. |
| **2.6** | **Tarjeta de ValenciaportPCS en futuro** | `projects.pcs.text` | Dice *«se incorporarán mejoras de integración»* — está redactada como trabajo **planificado**. Según `cv-base.md`, P1 está **entregado** y es un TFM premiado en 2025. El texto se quedó congelado. |
| **2.7** | **Nombre del proyecto «Bolsa de cargas»** | `projects.bolsa.title` | En `cv-base.md` el mismo proyecto es **P6 — Container-management web application**, y es el **TFM premiado de 2023**. Ver contradicción 3.4. |
| **2.8** | **Error de persona en el texto de VIGÍA** | `projects.vigia.text` (ES) | *«demuestra mi experiencia… sino también **su** capacidad»*. Salta de primera a tercera persona en la misma frase. Parece residuo de una traducción. |
| **2.9** | **`common.present` sin usar** | `en/es.json:8` | La clave existe pero las fechas llevan «present»/«presente» embebido dentro de `experience.fv.time`. Detalle técnico ya recogido en `AUDITORIA.md`. |

---

# 3 · Contradicciones entre ambas fuentes

Ninguna es grave, pero **todas son visibles para un reclutador que mire la web y el CV a la vez**,
que es exactamente lo que va a pasar.

| # | Dato | Web | cv-optimizer | Comentario |
|---|---|---|---|---|
| **3.1** | Empresas del PCS | «más de **1.200** empresas» | «over **1,250** companies» | Discrepancia real. Decide una cifra y úsala en los dos sitios. |
| **3.2** | Años de experiencia | «**4** años» (a fuego) | «over 4 years» | Ambos desactualizados. Real: **4,8**. |
| **3.3** | Aplicaciones desarrolladas | métrica «**6**» vs texto «**5**» | «**5** scalable web applications» | La web se contradice a sí misma. |
| **3.4** | Nombre del proyecto | «Bolsa de cargas» | «Container-management web application» (P6) | **Mismo proyecto, dos nombres.** Ambas descripciones hablan de gestionar traslados de contenedores entre instalaciones logísticas. Unifica, y añade que es el TFM premiado de 2023. |
| **3.5** | Cargo | «Desarrollador web full stack» | «Full Stack Software Engineer» | Elige uno. |
| **3.6** | Ubicación | no se declara | «Madrid, Spain (Valencia previously)» | La web no dice nada. Si el CV dice Madrid y la web sigue dando sensación de Valencia, hay incoherencia implícita. |
| **3.7** | Alcance de VIGÍA | blockchain + REAT + RPA | además **OCR de matrículas, reconocimiento facial, control de accesos federado** | La web cuenta menos de la mitad del proyecto. |
| **3.8** | Estado del PCS | trabajo futuro | entregado y premiado | Ver 2.6. |
| **3.9** | Versión de Angular de la web | Angular **18.2** (`package.json`) | *«Web hecha con Angular 17»* (`perfil-links.md:1`) | **Aquí el que está mal es cv-optimizer.** Lo señalo porque es un dato que podrías repetir en una entrevista. No lo corrijo: ese archivo es de solo lectura. |

---

# 4 · Qué necesita reescritura de tono

`cv-base.md` está escrito para atravesar un ATS: denso en palabras clave, verbos de impacto y
métricas en formato XYZ. **En una web pública eso se lee como un folleto corporativo.** Un
reclutador escanea un CV; un visitante de tu web *lee*.

## Lo que NO funciona copiado tal cual

| Patrón del CV | Ejemplo | Por qué falla en web |
|---|---|---|
| **Formato XYZ** | *«Reduced production operational incidents by 60% across the Maritime Lists module by architecting and delivering a scalable, high-reliability full-stack module»* | Es una frase diseñada para que un parser encuentre keywords. En web es indigerible: 30 palabras sin respirar. |
| **Adjetivos apilados** | *«centralized, highly reusable»*, *«scalable, secure, user-centric»*, *«high-availability»* | Tres adjetivos antes del sustantivo es voz de CV. En web, uno o ninguno. |
| **Verbos de impacto en cadena** | *«Engineered and integrated»*, *«Designed, built, and deployed»*, *«Synthesized… acting as… to model…»* | Suena a autoevaluación de desempeño. |
| **Siglas sin desplegar** | UN/EDIFACT, COPRAR, COARRI, CONTRL, APERAK, REAT, MITMA, PCS | En el CV el reclutador del sector las conoce. En web, la mitad de tus visitantes no. Despliega o explica la primera vez. |
| **Métricas internas** | ver lista de exclusión | Además del problema de confidencialidad, un «33%» sin contexto en una web pública invita a la pregunta «¿33% respecto a qué?». |

## Lo que SÍ funciona y hay que conservar

**«Sobre mí» de la web actual es el mejor texto que tienes** y debe ser el modelo de tono para todo
lo demás. Primera persona, frases que respiran, cuenta el *porqué* y no solo el *qué*, y termina
con una invitación a conversar. Ese registro es correcto para web. No lo toques al volcar contenido.

## Reglas de reescritura para la próxima iteración

1. **Primera persona, siempre.** El CV usa tercera persona implícita; la web ya usa primera. Mantenlo.
2. **Una idea por frase.** Si una frase del CV tiene tres cláusulas, en web son tres frases.
3. **El número al final, no al principio.** «Automaticé la sincronización con el registro del
   Ministerio y desapareció la entrada manual de datos» funciona mejor que «Eliminé el 100% de la
   entrada manual mediante la integración de la API REAT».
4. **Explica el problema antes de la solución.** El CV asume que el lector conoce el dominio
   portuario. Tu web no puede asumirlo.
5. **Las métricas internas, en cualitativo** — salvo autorización expresa.
6. **Los nombres de marca no se traducen.** Ya es un problema técnico en el repo (13 valores pasan
   por el pipe `translate` sin ser claves).
7. **Todo texto nuevo se escribe en `en.json` y `es.json` a la vez.** `useDefaultLang: true` hace
   que una clave que falte en español caiga a inglés **en silencio**, sin ningún aviso.

---

# 5 · Prioridad para la próxima iteración

Ordenado por relación impacto/esfuerzo.

| # | Acción | Impacto | Esfuerzo |
|---|---|---|---|
| 1 | **Añadir sección de Formación** (2 másteres, grado, Erasmus) | 🔴 Alto | Bajo |
| 2 | **Añadir los dos premios de TFM** a las tarjetas de PCS y Bolsa de cargas | 🔴 Alto | Muy bajo |
| 3 | **Corregir las 4 métricas de cabecera** (años calculados, tecnologías reales, resolver 5 vs 6, sustituir «100% clientes satisfechos») | 🔴 Alto | Bajo |
| 4 | **Añadir certificaciones** de Google (UX y Ciberseguridad) | 🟠 Medio | Muy bajo |
| 5 | **Actualizar la tarjeta de ValenciaportPCS**: de futuro a entregado | 🟠 Medio | Muy bajo |
| 6 | **Unificar el nombre** «Bolsa de cargas» / P6 y decidir cargo profesional | 🟠 Medio | Muy bajo |
| 7 | **Ampliar VIGÍA** con OCR, biometría y control de accesos | 🟠 Medio | Bajo |
| 8 | ✅ **Añadir P3 (librería de componentes)** — la mejor señal frontend que tienes | 🟠 Medio | Medio |
| 9 | ✅ **Añadir el trabajo con agentes de IA** | 🟠 Medio | Bajo |
| 10 | **Ampliar el carrusel**: Docker, Express.js, SQL Server, C#, Figma | 🟢 Bajo | Bajo | ⛔ **Bloqueado**: faltan los ficheros de logo y su atribución de marca |
| 11 | ✅ **Añadir P2 (Transporte Terrestre)** | 🟢 Bajo | Medio |
| 12 | **Añadir idiomas** (ES nativo, CAT C1, EN C1) | 🟢 Bajo | Muy bajo |
| 13 | **Reescribir tono** de los textos que se importen del CV | 🟠 Medio | Alto |

**Dependencia:** de la 1 a la 12 son mucho más baratas **después** del refactor de la capa de
contenido (etapa 5 del plan). Con el modelo tipado, añadir una sección de formación es crear
`education.data.ts` y sus claves; sin él, es tocar componentes.

**Por eso el volcado de contenido va después.** No es aplazarlo por comodidad: es que hacerlo antes
cuesta el doble y hay que repetirlo.
