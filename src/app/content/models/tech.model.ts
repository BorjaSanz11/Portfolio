/**
 * Catalogo de tecnologias.
 *
 * `TechId` es una union de literales y no un `string` a proposito: los proyectos referencian
 * tecnologias por id, asi que una id mal escrita tiene que ser un error de compilacion y no un
 * chip que desaparece en silencio.
 */
export type TechId =
  | 'angular' | 'typescript' | 'nodejs' | 'mongodb' | 'bootstrap'
  | 'kubernetes' | 'rancher' | 'jenkins' | 'git' | 'jira' | 'dotnet' | 'azureDevops'
  | 'react' | 'vue' | 'python';

export interface TechBadge {
  readonly id: TechId;
  /** Nombre de marca. NO se traduce: "Angular" es "Angular" en los dos idiomas. */
  readonly label: string;
  /** Marca cuadrada, para el chip circular de una tarjeta de proyecto. */
  readonly image: string;
  /**
   * Logotipo ancho para el carrusel, cuando la marca tiene una version distinta de la del chip.
   * Si falta se usa `image`.
   *
   * Existe por un caso real: Rancher tiene `Rancher.png` (28x28, una marca) y `Rancher-big.png`
   * (338x149, un logotipo con texto). El carrusel usaba el segundo y el chip el primero. Forzar
   * una sola imagen degradaria una de las dos: el logotipo ancho queda diminuto dentro de un
   * circulo, y la marca de 28 px sale borrosa al tamano del carrusel.
   */
  readonly carouselImage?: string;
  readonly url: string;
  /** Clases del chip circular donde aparece dentro de una tarjeta de proyecto. */
  readonly styleClass: string;
  /**
   * Atribucion de marca. Obligatoria, no opcional: es cumplimiento de licencia, y hacerla
   * opcional en el tipo permitiria anadir un logo sin ella.
   */
  readonly attribution: string;
  readonly licenseUrl: string;
}
