/**
 * Interfaces de DATOS para los widgets.
 *
 * Antes los objetos de datos se tipaban como `Partial<CircularButtonComponent>` y
 * `Partial<ButtonComponent>`, es decir, usando un COMPONENTE como si fuera una interfaz.
 * Funcionaba por casualidad estructural y se rompio en cuanto los inputs pasaron a
 * `input()`: un `InputSignal<string>` ya no acepta un string.
 *
 * `CircularButtonData`, `CardData` y `CardMedia` vivian aqui y se han ido: eran estructura de
 * CONTENIDO, y su sitio es `src/app/content/models`. Las tarjetas reciben un `Project` y los
 * chips se resuelven desde el catalogo de tecnologias.
 */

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
