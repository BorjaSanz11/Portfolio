import { TechId } from './tech.model';

/**
 * Union discriminada en vez de un objeto con `image?` y `video?`.
 *
 * Con campos opcionales el tipo permite estados imposibles: los dos a la vez, o ninguno. Con la
 * union, `kind` decide que campos existen y el compilador obliga a tratar los dos casos.
 * Ademas obliga a que una imagen lleve SIEMPRE su texto alternativo, que es de donde salia el
 * `alt="undefined"` que aparecia en la auditoria.
 */
export type ProjectMedia =
  | { readonly kind: 'image'; readonly src: string; readonly altKey: string }
  | {
      readonly kind: 'youtube';
      readonly videoId: string;
      /**
       * Miniatura que pide el reproductor antes de cargar el video. Por defecto 'standard'
       * (`sddefault`), pero YouTube solo genera esa resolucion si el video se subio con calidad
       * suficiente; si no existe, el reproductor se queda en negro. 'low' (`hqdefault`) existe
       * siempre. Se comprueba con `curl -I https://i.ytimg.com/vi_webp/<id>/sddefault.webp`.
       */
      readonly placeholderQuality?: 'low' | 'standard' | 'high';
    };

export interface Project {
  readonly id: string;
  readonly titleKey: string;
  readonly subtitleKey?: string;
  /** Clave del cuerpo. SIEMPRE apunta a un `string[]` en los JSON. */
  readonly bodyKey: string;
  /** Ausente cuando el proyecto no tiene nada que ensenar (una libreria interna, por ejemplo). */
  readonly media?: ProjectMedia;
  /** Referencias al catalogo, no copias: cambiar el logo de Angular se toca en un sitio. */
  readonly tech: readonly TechId[];
}
