import { NgTemplateOutlet } from '@angular/common';
import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, OnInit, Renderer2, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CountUpDirective } from '../../directives';
import { ButtonComponent, CircularButtonComponent } from '../../components/widgets';

const modules: any = [TranslateModule];
const directives: any = [NgTemplateOutlet, CountUpDirective];
const components: any = [ButtonComponent, CircularButtonComponent];

const dataFigures: Array<{ highlight?: number; unit?: string; description?: string; }> = [
  { highlight: 4, description: 'presentation.yearsOfExperience' },
  { highlight: 5, description: 'presentation.technologiesMastered' },
  { highlight: 6, description: 'presentation.applicationsDeveloped' },
  { highlight: 100, unit: '%', description: 'presentation.customerSatisfaction' },
];

const socials: Array<Partial<CircularButtonComponent>> = [
  { tooltip: 'LinkedIn', icon: 'fab fa-linkedin fa-2x', classList: 'bg-white text-primary', link: 'https://www.linkedin.com/in/borjasanzgresa/' },
  { tooltip: 'GitHub', icon: 'fab fa-github fa-2x', classList: 'bg-white text-dark', link: 'https://github.com/BorjaSanz11' },
];

@Component({
  selector: 'app-presentation',
  imports: [...modules, ...directives, ...components],
  templateUrl: './presentation.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './presentation.component.scss'
})
export class PresentationComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('bgImage') bgImage!: ElementRef<HTMLImageElement>;
  @ViewChild('speechBubble_1') speechBubble_1!: ElementRef<HTMLDivElement>;
  @ViewChild('speechBubble_2') speechBubble_2!: ElementRef<HTMLDivElement>;
  @ViewChild('speechBubble_3') speechBubble_3!: ElementRef<HTMLDivElement>;

  screenWidth: number = 0;
  dataFigures: Array<{ highlight?: number; unit?: string; description?: string; }> = dataFigures;
  socials:Array<Partial<CircularButtonComponent>> = socials;

  constructor(private renderer: Renderer2, private ngZone: NgZone) { this.screenWidth = window.innerWidth; }

  ngOnInit(): void { window.addEventListener('resize', this.onResize.bind(this)); }

  ngAfterViewInit(): void {
    this.bgImage.nativeElement.onload = (): void => {
      this.ngZone.runOutsideAngular(() => {
        setTimeout(() => this.onResize(), 0);
      });
    };
    if (this.bgImage.nativeElement.complete) {
      this.ngZone.runOutsideAngular(() => {
        setTimeout(() => this.onResize(), 0);
      });
    }
  }

  ngOnDestroy(): void { window.removeEventListener('resize', this.onResize); }

  onResize(): void {
    this.ngZone.runOutsideAngular(() => {
      this.screenWidth = window.innerWidth;
      this.updateSpeechBubblePositions();
    });
  }

  updateSpeechBubblePositions(): void {
    if (this.screenWidth < 768) { return; }
    if (this.bgImage?.nativeElement && this.speechBubble_1?.nativeElement && this.speechBubble_2?.nativeElement && this.speechBubble_3?.nativeElement) {
      const imageRect: DOMRect = this.bgImage.nativeElement.getBoundingClientRect();
      // Bubble 1 - Left-hand side, first third vertically
      const bubble1Position = {
        top: `${imageRect.top + (imageRect.height / 3) * 0.8 - (this.speechBubble_1.nativeElement.offsetHeight / 2)}px`,
        left: `${imageRect.left - (this.speechBubble_1.nativeElement.offsetWidth / 2)}px`,
      };
      // Bubble 2 - Right-hand side, second third vertically
      const bubble2Position = {
        top: `${imageRect.top + ((imageRect.height / 3) * 1.5) - this.speechBubble_2.nativeElement.offsetHeight / 2}px`,
        left: `${imageRect.right - (this.speechBubble_2.nativeElement.offsetWidth / 2.25)}px`,
      };
      // Bubble 3 - Left-hand side, third third vertically
      const bubble3Position = {
        top: `${imageRect.top + ((imageRect.height / 3) * 1.8) - this.speechBubble_3.nativeElement.offsetHeight / 2}px`,
        left: `${imageRect.left - (this.speechBubble_3.nativeElement.offsetWidth / 2.5)}px`,
      };
      this.renderer.setStyle(this.speechBubble_1.nativeElement, 'top', bubble1Position.top);
      this.renderer.setStyle(this.speechBubble_1.nativeElement, 'left', bubble1Position.left);
      this.renderer.setStyle(this.speechBubble_2.nativeElement, 'top', bubble2Position.top);
      this.renderer.setStyle(this.speechBubble_2.nativeElement, 'left', bubble2Position.left);
      this.renderer.setStyle(this.speechBubble_3.nativeElement, 'top', bubble3Position.top);
      this.renderer.setStyle(this.speechBubble_3.nativeElement, 'left', bubble3Position.left);
    }
  }

  downloadCV(): void {
    const assetPath: string = `assets/files/CV_Portfolio_${localStorage.getItem('lang')?.toUpperCase() ?? 'EN'}.pdf`;
    window.open(assetPath, '_blank');
  }
}
