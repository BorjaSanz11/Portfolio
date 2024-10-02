import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

const modules: any = [TranslateModule];

@Component({
  selector: 'app-circular-button',
  standalone: true,
  imports: [...modules],
  templateUrl: './circular-button.component.html',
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
