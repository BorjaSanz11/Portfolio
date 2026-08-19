/**
 * Interfaces de DATOS para los widgets.
 *
 * Antes los objetos de datos se tipaban como `Partial<CircularButtonComponent>` y
 * `Partial<ButtonComponent>`, es decir, usando un COMPONENTE como si fuera una interfaz.
 * Funcionaba por casualidad estructural y se rompio en cuanto los inputs pasaron a
 * `input()`: un `InputSignal<string>` ya no acepta un string.
 *
 * Tenerlas aparte tambien deja el camino hecho para la capa de contenido de la etapa 5.
 */

/** Boton circular con icono o imagen: redes sociales, insignias de tecnologia. */
export interface CircularButtonData {
  /** Clases de FontAwesome, p. ej. 'fab fa-github fa-2x'. Excluyente con `image`. */
  readonly icon?: string;
  /** Ruta a un logo. Excluyente con `icon`. */
  readonly image?: string;
  /** Clave i18n o nombre de marca a mostrar al pasar por encima. */
  readonly tooltip?: string;
  /** Si viene, el boton se renderiza como enlace externo. */
  readonly link?: string;
  /** Clases de presentacion del chip. */
  readonly classList?: string;
}

/** Boton con etiqueta de texto. */
export interface LabelledButtonData {
  readonly label: string;
  readonly icon?: string;
  readonly buttonClass?: string;
  readonly buttonStyle?: string;
  readonly imageSourcePath?: string;
  readonly imageClass?: string;
  readonly gradientColors?: string;
  readonly ariaLabel?: string;
}

/** Medio de una tarjeta. Union discriminada: sin campos opcionales que permitan estados imposibles. */
export type CardMedia =
  | { readonly type: 'image'; readonly path: string; readonly altText?: string; readonly classList?: string }
  | { readonly type: 'video'; readonly path: string };

/** Datos de una tarjeta de proyecto. */
export interface CardData {
  readonly title?: string;
  readonly subtitle?: string;
  readonly text?: string;
  readonly media?: CardMedia;
  readonly buttons?: readonly CircularButtonData[];
  readonly cardClass?: string;
  readonly cardStyle?: Record<string, string | number>;
}
