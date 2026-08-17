import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { NgTemplateOutlet } from '@angular/common';

const modules: any = [TranslateModule, NgTemplateOutlet];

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
  @Output() clicked: EventEmitter<MouseEvent> = new EventEmitter<MouseEvent>();

}
