import { AfterViewInit, Component, ElementRef, Input, ViewChild } from '@angular/core';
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
export class CarouselComponent implements AfterViewInit {

  @ViewChild('carouselWrap') carouselWrap!: ElementRef;

  @Input() items: Array<CarouselItem> = [];
  @Input() reverseSlideDirection: boolean = false;
  @Input() carouselClass: string = '';

  keyFrame: string = 'calc(-4 * 250px)';

  constructor() { }

  ngAfterViewInit(): void {
    this.setColumns();
  }

  setColumns(): void {
    if (this.carouselWrap) {
      this.keyFrame = `calc(-${this.items?.length ?? 4} * 250px)`;
      this.carouselWrap.nativeElement.style.setProperty('--translateValue', this.keyFrame);
    }
  }

}
