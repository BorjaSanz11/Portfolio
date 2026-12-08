# Imágenes de origen

Másteres sin recortar de los que salen los assets de `public/assets/images/`. Viven **fuera** de
`public/` a propósito: todo lo que está ahí se despliega, y estos ficheros no se sirven nunca.

| Fichero | Deriva en |
|---|---|
| `profile-2026-original.png` (1360×1616) | `profile-v3.webp` y `og-card-v3.png` |

Sale de una foto con fondo (diciembre de 2026). El fondo se quita en local con la API de Vision de
macOS, sin servicios externos ni modelos descargados.

## Regenerar la foto de perfil

Herramientas: `swiftc` (Xcode Command Line Tools) y `cwebp` (`brew install webp`). Los dos
scripts están en `scripts/imagenes/`.

```bash
swiftc -O scripts/imagenes/recortar-foto.swift -o /tmp/recortar-foto
swiftc -O scripts/imagenes/og-card.swift -o /tmp/og-card

# 1. Máster: sin fondo, a resolución nativa, de la cabeza (con 20 px de aire) al pie de la foto.
/tmp/recortar-foto foto.jpg docs/imagenes-origen/profile-AAAA-original.png 1360 1616
# 2. Foto de la cabecera, 900x1069: la proporción que reservan width/height en la plantilla.
/tmp/recortar-foto foto.jpg /tmp/perfil.png 900 1069
cwebp -q 85 -alpha_q 90 -m 6 /tmp/perfil.png -o public/assets/images/profile-vN.webp
# 3. Tarjeta para compartir.
/tmp/og-card docs/imagenes-origen/profile-AAAA-original.png public/assets/images/og-card-vN.png
```

El recorte encoge el borde de la máscara 2 px y lo suaviza 1 px: sin eso quedaba un halo azul del
cielo pegado al pelo y a los hombros.

Si cambian las dimensiones, hay que **actualizar `width` y `height`** en
`presentation.component.html`. Esos atributos reservan la caja para evitar el CLS: si mienten sobre
la proporción, el hueco reservado no coincide con lo que la imagen acaba ocupando.

La tarjeta (`og-card`) es lo que enseñan LinkedIn y WhatsApp: fondo `#faf5e9`, franja inferior
`#ffe4b5` de 12 px, sujeto a partir del 55% del ancho, de la cabeza a justo debajo de los brazos,
lienzo 1200×630. Las tres URL de `src/index.html` (og:image, twitter:image y el JSON-LD) apuntan
a ella.

## Al cambiar de foto, SUBE EL SUFIJO DEL NOMBRE

`profile-v3.webp` → `profile-v4.webp`, y lo mismo con `og-card-v3.png`. No es manía: las imágenes
se sirven con `max-age=86400, stale-while-revalidate=604800`, así que reemplazar el contenido
manteniendo el nombre deja a quien ya visitó la web viendo **la foto anterior hasta una semana**.
Cambiar el nombre cambia la URL y no hay copia vieja que reutilizar.

Pasó justo así al subir esta foto: el fichero nuevo estaba desplegado y el CDN seguía devolviendo
el antiguo con `Age: 2021`.

No se resuelve con un sello de build en la query (como sí se hace con los JSON de i18n) porque eso
obligaría a redescargar la foto en **cada** despliegue, y es el recurso del LCP. Renombrar solo
cuesta cuando de verdad cambia la imagen, que es una vez cada mucho.

Los enlaces ya compartidos en LinkedIn seguirán mostrando la tarjeta antigua hasta que su
rastreador la refresque: se fuerza desde su Post Inspector.
