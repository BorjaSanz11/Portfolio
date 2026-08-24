# Documentación del proyecto

Estos documentos son el rastro de trabajo de la modernización del portfolio: de Angular 18 con
varios fallos en producción a Angular 22 con verificaciones automáticas. Se publican porque el
razonamiento suele ser más útil que el resultado, y porque el repositorio es un ejemplo de cómo
trabajo.

| Documento | Qué es |
|---|---|
| [`auditoria.md`](auditoria.md) | Auditoría del estado de partida, ordenada por severidad. Cada hallazgo lleva su medición: contraste calculado, píxeles de desbordamiento, tamaños de bundle. Nada es «parece que». |
| [`plan-de-modernizacion.md`](plan-de-modernizacion.md) | El plan por etapas que salió de esa auditoría: rama, esfuerzo, riesgo, verificación y reversión de cada una. |
| [`backlog.md`](backlog.md) | Lo identificado y **no** hecho, con la causa por la que sigue abierto. Un backlog honesto vale más que uno vacío. |
| [`baseline/`](baseline/) | Medidas del estado inicial (bundle, Lighthouse, salida de build) para poder comparar después. |
| [`cv/`](cv/) | Los CV en Markdown de los que se generan los PDF descargables. |
| [`imagenes-origen/`](imagenes-origen/) | Másteres sin recortar de las imágenes, fuera de `public/` para que no se desplieguen. |

## Sobre el tono de la auditoría

`auditoria.md` es duro con el código de partida, que era mío. Está escrito para que sea accionable,
no para quedar bien: si un bocadillo se salía 1.000 px del documento al redimensionar, lo dice con
ese número. Lo interesante no es la lista de fallos, sino que la mayoría **no se veían**: el
listener de `resize` que nunca se eliminaba, los iconos que no renderizaban porque se registraban
en el registro equivocado, o la clave de traducción ausente que se pintaba en vertical, una letra
por párrafo.

De ahí salieron las comprobaciones automáticas que hoy corren en cada push, que son la parte que
de verdad importa: cada una existe porque algo se rompió sin que nadie se enterara.
