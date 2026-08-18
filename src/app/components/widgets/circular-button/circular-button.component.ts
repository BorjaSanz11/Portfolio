import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { parseIconClasses } from '../../../services';

const modules: any = [TranslateModule, NgTemplateOutlet, NgClass, FontAwesomeModule];

@Component({
  selector: 'app-circular-button',
  imports: [...modules],
  templateUrl: './circular-button.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './circular-button.component.scss'
})
export class CircularButtonComponent {

  @Input() icon?: string = '';
  @Input() image?: string = '';
  @Input() tooltip?: string = '';
  @Input() link?: string = '';
  @Input() classList?: string = '';

  /**
   * Se llamaba `click`, igual que el evento nativo del DOM. Angular registra AMBOS
   * (el listener nativo y la salida), asi que cada clic ejecutaba el handler del padre
   * dos veces: una por el emit interno y otra por el evento nativo al burbujear hasta
   * el host. De ahi venian los `$event.stopPropagation()` repartidos por las plantillas,
   * que eran un parche y no una necesidad.
   */
  /** Traduce la cadena de clases a lo que espera <fa-icon>. null si no es de FontAwesome. */
  parsedIcon() { return parseIconClasses(this.icon); }

  @Output() clicked: EventEmitter<MouseEvent> = new EventEmitter<MouseEvent>();

}
