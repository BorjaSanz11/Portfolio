import { AfterViewInit, Component, ElementRef, Input, ViewChild, ChangeDetectionStrategy } from '@angular/core';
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
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './carousel.component.scss'
})
export class CarouselComponent implements AfterViewInit {

  @ViewChild('carouselWrap') carouselWrap!: ElementRef;

  @Input() items: CarouselItem[] = [];
  @Input() reverseSlideDirection = false;
  @Input() carouselClass = '';

  keyFrame = 'calc(-4 * 250px)';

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
