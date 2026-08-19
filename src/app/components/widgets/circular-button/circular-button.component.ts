import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { parseIconClasses } from '../../../services';

/** Chip circular con icono o logo: redes sociales e insignias de tecnologia. */
@Component({
  selector: 'app-circular-button',
  imports: [TranslateModule, NgTemplateOutlet, NgClass, FontAwesomeModule],
  templateUrl: './circular-button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './circular-button.component.scss'
})
export class CircularButtonComponent {

  readonly icon = input<string | undefined>('');
  readonly image = input<string | undefined>('');
  readonly tooltip = input<string | undefined>('');
  readonly link = input<string | undefined>('');
  readonly classList = input<string | undefined>('');

  /** Traduce la cadena de clases a lo que espera <fa-icon>. null si no es de FontAwesome. */
  readonly parsedIcon = computed(() => parseIconClasses(this.icon()));

  /**
   * Se llamaba `click`, igual que el evento nativo del DOM. Angular registra AMBOS (el
   * listener nativo y la salida), asi que cada clic ejecutaba el handler del padre dos veces.
   * De ahi venian los `$event.stopPropagation()` repartidos por las plantillas, que eran un
   * parche y no una necesidad.
   */
  readonly clicked = output<MouseEvent>();

}
