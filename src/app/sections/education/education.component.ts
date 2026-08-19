import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { TimelineComponent } from '../../components/shared';
import { EDUCATION } from '../../content';

/**
 * Formacion academica y certificaciones.
 *
 * Reutiliza TimelineComponent en vez de crear un componente propio: la forma del dato es la
 * misma que la de la experiencia laboral y asi las dos secciones se ven iguales sin duplicar
 * nada.
 */
@Component({
  selector: 'app-education',
  imports: [TimelineComponent, TranslateModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './education.component.html'
})
export class EducationComponent {

  readonly nodes = EDUCATION;

}
