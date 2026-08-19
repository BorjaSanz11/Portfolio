import { TimelineEntry } from './models';
import { byMostRecent } from './timeline.util';

/**
 * Formacion academica y certificaciones, en orden cronologico inverso.
 *
 * Comparte modelo con la experiencia laboral, que es justo por lo que las dos secciones
 * reutilizan `TimelineComponent` sin duplicar nada.
 *
 * El orden NO se mantiene a mano: lo calcula `byMostRecent` a partir de las fechas. Escrito a
 * mano estaba agrupado por tipo (titulos y luego certificados), asi que en pantalla los
 * certificados de 2024-2025 salian despues del grado de 2017-2021.
 */
const ENTRIES: readonly TimelineEntry[] = [
  {
    id: 'masterPuertos',
    titleKey: 'education.masterPuertos.title', subtitleKey: 'education.masterPuertos.subtitle',
    timeKey: 'education.masterPuertos.time', bodyKey: 'education.masterPuertos.text',
    startDate: '2024-10', endDate: '2025-07',
    icon: 'fa-solid fa-anchor text-primary-emphasis', url: 'https://www.upv.es/',
  },
  {
    id: 'masterInformatica',
    titleKey: 'education.masterInformatica.title', subtitleKey: 'education.masterInformatica.subtitle',
    timeKey: 'education.masterInformatica.time', bodyKey: 'education.masterInformatica.text',
    startDate: '2021', endDate: '2023',
    logo: 'assets/images/UPV.png', url: 'https://www.upv.es/',
  },
  {
    id: 'grado',
    titleKey: 'education.grado.title', subtitleKey: 'education.grado.subtitle',
    timeKey: 'education.grado.time', bodyKey: 'education.grado.text',
    startDate: '2017', endDate: '2021',
    logo: 'assets/images/UPV.png', url: 'https://www.upv.es/',
  },
  {
    id: 'erasmus',
    titleKey: 'education.erasmus.title', subtitleKey: 'education.erasmus.subtitle',
    timeKey: 'education.erasmus.time', bodyKey: 'education.erasmus.text',
    startDate: '2021-01', endDate: '2021-06',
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

export const EDUCATION = byMostRecent(ENTRIES);
