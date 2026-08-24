# Backlog

Cosas identificadas, con causa conocida, que **no** están hechas. Cada entrada dice qué falta
exactamente para poder cerrarla, para que retomarla no cueste una investigación nueva.

---

## 1 · Ampliar el carrusel de tecnologías

**Origen:** informe de contenido (privado, fuera del repositorio), punto 10 de la tabla de prioridades.
**Estado:** bloqueado por falta de material, no por trabajo pendiente.

El carrusel muestra 12 logos. Del inventario profesional faltan cinco tecnologías que sí se usan y
que hoy la web no enseña:

| Tecnología | Por qué importa que aparezca |
|---|---|
| **Docker** | Están Kubernetes y Rancher pero no Docker, que es la base de los dos. Queda raro. |
| **Express.js** | El texto de dos proyectos habla del stack MEAN y la "E" no está en el carrusel. |
| **SQL Server** | Solo aparece MongoDB. Oculta la mitad de la experiencia con datos. |
| **C#** | Está el logo de .NET pero el lenguaje no se nombra en ningún sitio. |
| **Figma** | Relevante ahora que el certificado de UX de Google está publicado. |

### Qué falta para poder hacerlo

1. **Los ficheros de logo**, en `public/assets/images/carousel/<Tecnologia>/`. El resto del carrusel
   usa PNG de 60 px de alto (sufijo `_w60`), así que conviene mantener ese formato.
2. **El texto de atribución de marca de cada uno.** No es relleno: `app.component.ts` lo trata como
   cumplimiento de licencia y está en la lista de «cosas que no se tocan» de `CLAUDE.md`. Cada logo
   tiene sus propias condiciones de uso y hay que copiarlas de la fuente oficial, no redactarlas.

Descargar los logos es una acción que requiere permiso explícito, y la atribución no se puede
inventar. Por eso queda parado aquí: en cuanto estén los dos, añadirlos es un cambio pequeño en el
catálogo de tecnologías.

### Dónde se toca cuando llegue el material

`src/app/content/tech.catalog.ts` (entradas nuevas) y `src/app/content/carousels.data.ts` (a qué
carrusel va cada una). Antes de la Etapa 5 esto vivía en `app.component.ts`.

---

## 2 · Rutas desconocidas devuelven 200

**Origen:** `auditoria.md`.
**Estado:** conocido y deliberadamente no arreglado.

Vercel sirve el `index.html` con estado 200 para cualquier ruta que no existe, así que
`/cualquier-cosa` no da 404. Se probó `"rewrites": []` en `vercel.json` y **no** desactiva el
catch-all; la clave se quitó por estar muerta.

Arreglarlo obligaría a fijar `framework: null` y `outputDirectory` a mano en `vercel.json`, es
decir, a sustituir una autodetección que hoy acierta por dos valores rígidos. El coste supera al
beneficio para una web de una sola página sin rutas. Documentado en `CLAUDE.md`.

---

## 3 · Migrar ngx-translate 15 → 18

**Origen:** `plan-de-modernizacion.md`, etapa 4.
**Estado:** aplazado a propósito.

Toca 11 archivos, elimina `TranslateModule` y **cambia la semántica de `useDefaultLang`**, que es
justo lo que hoy hace que una clave ausente en español caiga al inglés en silencio. Es un cambio con
riesgo real de dejar huecos invisibles, y quiere su propia pasada con verificación de las dos
lenguas, no ir de acompañante de otra cosa.

---

## 4 · Medición fiable de Lighthouse

**Origen:** `auditoria.md`.
**Estado:** pendiente de una máquina en reposo.

Accesibilidad, SEO y buenas prácticas están en 100 y son estables. **Rendimiento no es fiable**: la
misma build medida en momentos distintos dio 52 y 17 en la misma máquina, según la carga. Hace falta
una medición con el equipo en reposo para tener un número del que fiarse antes de decidir si queda
trabajo de rendimiento.
