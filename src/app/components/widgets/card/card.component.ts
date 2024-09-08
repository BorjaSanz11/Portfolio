import { Component, Input } from '@angular/core';
import { ButtonComponent } from '../button/button.component';
import { NgClass, NgStyle } from '@angular/common';

const directives: any = [NgClass, NgStyle];
const widgets: any = [ButtonComponent];

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [...directives, ...widgets],
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss'
})
export class CardComponent {

  @Input() cardClass: string = '';
  @Input() cardStyle: { [klass: string]: any; } = {};
  @Input() title: string = '';
  @Input() subtitle: string = '';  
  @Input() text: string = '';
  @Input() mediaSourcePath: string = '';
  @Input() mediaAltText: string = '';
  @Input() imageClass: string = '';  
  @Input() imageStyle: string = '';
  @Input() buttons: Array<Partial<ButtonComponent>> = [];

  _defaultButtonGradientColors: Array<string> = new Array<string>();

}
