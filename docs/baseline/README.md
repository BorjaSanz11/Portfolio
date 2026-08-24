# Línea base — 17 de agosto de 2026

Estado del proyecto **antes** de empezar el plan de `plan-de-modernizacion.md`. Sirve para demostrar la mejora:
sin el "antes", el "después" no prueba nada.

## Entorno

- Node **v22.12.0**, npm 11.11.1
- Angular **18.2.0** (lock), TypeScript 5.5.4

## Bundle (`npm run build`, producción)

| Chunk | Raw | Transferencia |
|---|---:|---:|
| `main.js` | 1.980.655 B (1,98 MB) | 527,60 kB |
| `styles.css` | 273.508 B | 24,47 kB |
| `scripts.js` | 80.553 B | 21,57 kB |
| `polyfills.js` | 35.821 B | 11,80 kB |
| **Total inicial** | **2.370.537 B (2,37 MB)** | **585,44 kB** |

**La build pasa con 3 avisos**, incluido el budget inicial excedido en 273 kB.

Dos métricas de desperdicio medidas sobre el bundle compilado:

- **2.077** definiciones de iconos de FontAwesome embebidas (se usan **16**)
- **146** reglas `@font-face` en `styles.css` (se usa **una** familia, Lora 400)

## Lighthouse (móvil, throttling por defecto, build de producción servido en local)

| Categoría | Puntuación |
|---|---:|
| **Performance** | **17** |
| Accessibility | 82 |
| Best Practices | 93 |
| SEO | 82 |

| Métrica | Valor |
|---|---:|
| **LCP** | **18,2 s** |
| FCP | 12,6 s |
| Speed Index | 12,6 s |
| TBT | 670 ms |
| **CLS** | **0,55** |

## Cómo regenerar

El informe completo de Lighthouse (1,1 MB) no se versiona. Para reproducirlo:

```bash
npm run build
npx http-server dist/portfolio/browser -p 4310 --silent &
npx lighthouse http://localhost:4310 --quiet --chrome-flags="--headless" \
  --output=json --output-path=lighthouse.json \
  --only-categories=performance,accessibility,best-practices,seo
```


---

## Resultado tras las etapas 0-6 (18/08/2026)

Mismo metodo: build de produccion servido en local, Lighthouse movil.

| Categoria | Antes | Ahora |
|---|---:|---:|
| **Performance** | 17 | **52** |
| **Accessibility** | 82 | **100** |
| **SEO** | 82 | **100** |
| Best Practices | 93 | 92 |

| Metrica | Antes | Ahora |
|---|---:|---:|
| **LCP** | 18,2 s | **7,9 s** |
| FCP | 12,6 s | **5,4 s** |
| Speed Index | 12,6 s | **5,4 s** |
| TBT | 670 ms | **420 ms** |
| **CLS** | 0,55 | **0,004** |

| Bundle | Antes | Ahora |
|---|---:|---:|
| main.js | 1.980,7 kB | **~427 kB** |
| Total inicial | 2.370,5 kB | **~750 kB** |
| Transferencia | 585,4 kB | **~159 kB** |
| Reglas @font-face | 146 | **14** |
| Iconos en el bundle | 2.077 (0 visibles) | **17 (20 visibles)** |

Performance sigue en 52 y no en 90: lo que queda es Bootstrap CSS completo
(37 kB en brotli, render-blocking) y el JS global de Bootstrap. Estan en la
etapa 6.9, marcada como la de peor relacion riesgo/beneficio del plan.
