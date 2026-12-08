import { Project } from './models';

/**
 * Proyectos, en el orden en que se muestran.
 *
 * Las tecnologias se referencian por id contra `tech.catalog.ts`. Antes cada proyecto llevaba
 * copiados el tooltip, la ruta de la imagen, el enlace y las clases de cada chip, repartidos en
 * dos arrays (`fvTechs` y `pcsTechs`) que ademas se reutilizaban entre proyectos que no
 * comparten stack.
 */
export const PROJECTS: readonly Project[] = [
  {
    // Sin medio: no hay captura publicable del producto. PostgreSQL,
    // FastAPI y AWS se nombran en el texto pero no llevan chip: sus politicas de marca no
    // permiten el logo en este uso sin permiso previo.
    id: 'eaship',
    titleKey: 'projects.eaship.title', subtitleKey: 'projects.eaship.subtitle', bodyKey: 'projects.eaship.text',
    tech: ['react', 'vue', 'typescript', 'python'],
  },
  {
    id: 'pcs',
    titleKey: 'projects.pcs.title', subtitleKey: 'projects.pcs.subtitle', bodyKey: 'projects.pcs.text',
    media: { kind: 'image', src: 'assets/images/projects/ValenciaportPCS.png', altKey: 'projects.pcs.title' },
    tech: ['angular', 'typescript', 'dotnet', 'mongodb', 'azureDevops'],
  },
  {
    id: 'transporte',
    titleKey: 'projects.transporte.title', subtitleKey: 'projects.transporte.subtitle', bodyKey: 'projects.transporte.text',
    media: { kind: 'image', src: 'assets/images/projects/ValenciaportPCS.png', altKey: 'projects.transporte.title' },
    tech: ['angular', 'typescript', 'dotnet', 'mongodb', 'azureDevops'],
  },
  {
    // Sin medio a proposito: es una libreria interna y no tiene pantalla que ensenar. La tarjeta
    // pasa a ancho completo.
    id: 'libreria',
    titleKey: 'projects.libreria.title', subtitleKey: 'projects.libreria.subtitle', bodyKey: 'projects.libreria.text',
    tech: ['angular', 'typescript', 'bootstrap', 'git', 'azureDevops'],
  },
  {
    id: 'vigia',
    titleKey: 'projects.vigia.title', subtitleKey: 'projects.vigia.subtitle', bodyKey: 'projects.vigia.text',
    media: { kind: 'youtube', videoId: 'JhAwU8AoZSg' },
    tech: ['angular', 'typescript', 'nodejs', 'mongodb', 'jira', 'rancher', 'jenkins'],
  },
  {
    id: 'bolsa',
    titleKey: 'projects.bolsa.title', subtitleKey: 'projects.bolsa.subtitle', bodyKey: 'projects.bolsa.text',
    media: { kind: 'youtube', videoId: 'Cw7chxYzoos', placeholderQuality: 'low' },
    tech: ['angular', 'typescript', 'nodejs', 'mongodb', 'jira', 'rancher', 'jenkins'],
  },
  {
    id: 'seamless',
    titleKey: 'projects.seamless.title', subtitleKey: 'projects.seamless.subtitle', bodyKey: 'projects.seamless.text',
    media: { kind: 'youtube', videoId: 'nRx_toc24nw', placeholderQuality: 'low' },
    tech: ['angular', 'typescript', 'nodejs', 'mongodb', 'jira', 'rancher', 'jenkins'],
  },
];
