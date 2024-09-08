import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CardComponent } from '../../components/widgets';
import { NgClass } from '@angular/common';

const directives: any = [NgClass];
const modules: any = [TranslateModule];
const widgets: any = [CardComponent];

export interface CarouselItem {
  sourcePath: string;
  label: string;
  attribution?: string;
  licenseLink?: string;
}

@Component({
  selector: 'app-carousel',
  standalone: true,
  imports: [...modules, ...widgets, ...directives],
  templateUrl: './carousel.component.html',
  styleUrl: './carousel.component.scss'
})
export class CarouselComponent {

  @Input() items: Array<CarouselItem> = [];
  @Input() reverseSlideDirection: boolean = false;
  @Input() carouselClass: string = '';

}
