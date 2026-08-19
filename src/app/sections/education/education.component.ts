import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { TimelineComponent, TimelineNode } from '../../components/shared';

/**
 * Formacion academica y certificaciones.
 *
 * Reutiliza TimelineComponent en vez de crear un componente propio: la forma del dato es la
 * misma que la de la experiencia laboral (titulo, entidad, fechas, texto) y asi las dos
 * secciones se ven iguales sin duplicar nada.
 *
 * Orden cronologico inverso, como el resto de la web.
 */
const educationNodes: TimelineNode[] = [
  {
    title: 'education.masterPuertos.title', subtitle: 'education.masterPuertos.subtitle',
    time: 'education.masterPuertos.time', text: 'education.masterPuertos.text',
    icon: 'fa-solid fa-anchor text-primary-emphasis', link: 'https://www.upv.es/',
  },
  {
    title: 'education.masterInformatica.title', subtitle: 'education.masterInformatica.subtitle',
    time: 'education.masterInformatica.time', text: 'education.masterInformatica.text',
    image: 'assets/images/UPV.png', link: 'https://www.upv.es/',
  },
  {
    title: 'education.grado.title', subtitle: 'education.grado.subtitle',
    time: 'education.grado.time', text: 'education.grado.text',
    image: 'assets/images/UPV.png', link: 'https://www.upv.es/',
  },
  {
    title: 'education.erasmus.title', subtitle: 'education.erasmus.subtitle',
    time: 'education.erasmus.time', text: 'education.erasmus.text',
    icon: 'fa-solid fa-plane-departure text-success-emphasis', link: 'https://www.ucd.ie/',
  },
  {
    title: 'education.certUx.title', subtitle: 'education.certUx.subtitle',
    time: 'education.certUx.time', text: 'education.certUx.text',
    icon: 'fa-solid fa-pen-ruler text-danger-emphasis',
  },
  {
    title: 'education.certSeguridad.title', subtitle: 'education.certSeguridad.subtitle',
    time: 'education.certSeguridad.time', text: 'education.certSeguridad.text',
    icon: 'fa-solid fa-shield-halved text-primary-emphasis',
  },
];

@Component({
  selector: 'app-education',
  imports: [TimelineComponent, TranslateModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './education.component.html'
})
export class EducationComponent {

  readonly educationNodes: TimelineNode[] = educationNodes;

}
