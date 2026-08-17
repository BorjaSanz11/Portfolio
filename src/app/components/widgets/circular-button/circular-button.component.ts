import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

const modules: any = [TranslateModule];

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
  
  @Output() click: EventEmitter<MouseEvent> = new EventEmitter<MouseEvent>();

}
