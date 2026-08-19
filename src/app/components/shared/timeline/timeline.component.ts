import { NgClass } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { parseIconClasses } from '../../../services';
import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { ButtonComponent } from '../../widgets';
import { TimelineEntry } from '../../../content';
import { ParagraphsPipe } from '../../../pipes';

/**
 * Linea temporal. La usan experiencia laboral y formacion, que comparten el modelo
 * `TimelineEntry`.
 *
 * La interfaz `TimelineNode` que se declaraba aqui se ha ido a `content/models`: era estructura
 * de contenido viviendo dentro de un componente de presentacion.
 */
@Component({
  selector: 'app-timeline',
  imports: [TranslateModule, NgClass, FontAwesomeModule, ButtonComponent, ParagraphsPipe],
  templateUrl: './timeline.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './timeline.component.scss'
})
export class TimelineComponent {

  readonly nodes = input<readonly TimelineEntry[]>([]);

  parseIcon(classes: string | undefined) { return parseIconClasses(classes); }

  openLink(url: string | undefined): void {
    if (!url) { return; }
    window.open(url, '_blank', 'noopener,noreferrer');
  }

}
