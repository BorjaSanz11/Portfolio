# Imágenes de origen

Másteres sin recortar de los que salen los assets de `public/assets/images/`. Viven **fuera** de
`public/` a propósito: todo lo que está ahí se despliega, y estos ficheros no se sirven nunca.

| Fichero | Deriva en |
|---|---|
| `profile-original.png` (1792×2380) | `profile.webp` y `og-card.png` |

## Regenerar la foto de perfil

El original traía **761 px transparentes por arriba**, el 32% del alto, que en pantalla eran unos
184 px de vacío entre la cabeza y el navbar. El recorte se hace en el fichero, no con márgenes:

```python
from PIL import Image
src = Image.open('docs/imagenes-origen/profile-original.png').convert('RGBA')
w, h = src.size
x0, y0, x1, y1 = src.split()[-1].getbbox()          # caja del contenido no transparente
rec = src.crop((max(0, x0 - 25), max(0, y0 - 55), min(w, x1 + 25), y1))   # algo de aire sobre el pelo
ancho = 900                                          # cubre 1920 a 1x y 1280 a 2x
rec.resize((ancho, round(rec.height * ancho / rec.width)), Image.LANCZOS) \
   .save('public/assets/images/profile.webp', 'WEBP', quality=82, method=6)
```

Después hay que **actualizar `width` y `height`** en `presentation.component.html` con las
dimensiones reales. Esos atributos reservan la caja para evitar el CLS: si mienten sobre la
proporción, el hueco reservado no coincide con lo que la imagen acaba ocupando. Se quedaron en
`980x980`, la proporción de la foto anterior, al cambiar de foto.

Y regenerar `og-card.png`, que si no sigue enseñando la foto vieja en LinkedIn y WhatsApp: fondo
`#faf5e9`, franja inferior `#ffe4b5` de 12 px, sujeto al 55% del ancho, lienzo 1200×630.
