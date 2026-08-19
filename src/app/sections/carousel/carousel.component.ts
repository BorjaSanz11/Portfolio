import { AfterViewInit, Component, ElementRef, ChangeDetectionStrategy, input, viewChild } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { NgClass } from '@angular/common';

export interface CarouselItem {
  sourcePath: string;
  label: string;
  attribution?: string;
  licenseLink?: string;
}

@Component({
  selector: 'app-carousel',
  imports: [TranslateModule, NgClass],
  templateUrl: './carousel.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './carousel.component.scss'
})
export class CarouselComponent implements AfterViewInit {

  readonly carouselWrap = viewChild.required<ElementRef>('carouselWrap');

  readonly items = input<CarouselItem[]>([]);
  readonly reverseSlideDirection = input(false);
  readonly carouselClass = input('');

  keyFrame = 'calc(-4 * 250px)';

  ngAfterViewInit(): void {
    this.setColumns();
  }

  setColumns(): void {
    const carouselWrap = this.carouselWrap();
    if (carouselWrap) {
      this.keyFrame = `calc(-${this.items()?.length ?? 4} * 250px)`;
      carouselWrap.nativeElement.style.setProperty('--translateValue', this.keyFrame);
    }
  }

}
