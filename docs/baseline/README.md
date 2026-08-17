# Línea base — 17 de agosto de 2026

Estado del proyecto **antes** de empezar el plan de `PLAN.md`. Sirve para demostrar la mejora:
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
