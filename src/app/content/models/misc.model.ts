/** Enlace a un perfil externo. */
export interface SocialLink {
  readonly id: string;
  /** Nombre de marca, no se traduce. */
  readonly label: string;
  readonly icon: string;
  readonly url: string;
  readonly styleClass: string;
}

/** Cifra de la cabecera. */
export interface Metric {
  readonly id: string;
  /** `undefined` cuando el valor se calcula (los anos de experiencia). */
  readonly value?: number;
  readonly labelKey: string;
}

/** Entrada del menu de navegacion. */
export interface NavItem {
  readonly id: string;
  readonly labelKey: string;
}
