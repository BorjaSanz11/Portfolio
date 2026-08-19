import { TimelineEntry } from './models';

/**
 * Formacion academica y certificaciones, en orden cronologico inverso.
 *
 * Comparte modelo con la experiencia laboral, que es justo por lo que las dos secciones
 * reutilizan `TimelineComponent` sin duplicar nada.
 */
export const EDUCATION: readonly TimelineEntry[] = [
  {
    id: 'masterPuertos',
    titleKey: 'education.masterPuertos.title', subtitleKey: 'education.masterPuertos.subtitle',
    timeKey: 'education.masterPuertos.time', bodyKey: 'education.masterPuertos.text',
    startDate: '2023-09', endDate: '2025-07',
    icon: 'fa-solid fa-anchor text-primary-emphasis', url: 'https://www.upv.es/',
  },
  {
    id: 'masterInformatica',
    titleKey: 'education.masterInformatica.title', subtitleKey: 'education.masterInformatica.subtitle',
    timeKey: 'education.masterInformatica.time', bodyKey: 'education.masterInformatica.text',
    startDate: '2021-09', endDate: '2023-07',
    logo: 'assets/images/UPV.png', url: 'https://www.upv.es/',
  },
  {
    id: 'grado',
    titleKey: 'education.grado.title', subtitleKey: 'education.grado.subtitle',
    timeKey: 'education.grado.time', bodyKey: 'education.grado.text',
    startDate: '2017-09', endDate: '2021-07',
    logo: 'assets/images/UPV.png', url: 'https://www.upv.es/',
  },
  {
    id: 'erasmus',
    titleKey: 'education.erasmus.title', subtitleKey: 'education.erasmus.subtitle',
    timeKey: 'education.erasmus.time', bodyKey: 'education.erasmus.text',
    startDate: '2020-09', endDate: '2021-06',
    icon: 'fa-solid fa-plane-departure text-success-emphasis', url: 'https://www.ucd.ie/',
  },
  {
    id: 'certUx',
    titleKey: 'education.certUx.title', subtitleKey: 'education.certUx.subtitle',
    timeKey: 'education.certUx.time', bodyKey: 'education.certUx.text',
    startDate: '2024-09', endDate: '2025-09',
    icon: 'fa-solid fa-pen-ruler text-danger-emphasis',
  },
  {
    id: 'certSeguridad',
    titleKey: 'education.certSeguridad.title', subtitleKey: 'education.certSeguridad.subtitle',
    timeKey: 'education.certSeguridad.time', bodyKey: 'education.certSeguridad.text',
    startDate: '2024-09', endDate: '2025-08',
    icon: 'fa-solid fa-shield-halved text-primary-emphasis',
  },
];
