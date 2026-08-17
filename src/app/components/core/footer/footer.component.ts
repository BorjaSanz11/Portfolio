import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CircularButtonComponent } from '../../widgets';
import { DatePipe } from '@angular/common';

const modules: any = [TranslateModule];
const components: any = [CircularButtonComponent];
const pipes: any = [DatePipe];

const socials: Array<Partial<CircularButtonComponent>> = [
  { tooltip: 'LinkedIn', icon: 'fab fa-linkedin fa-2x', classList: 'bg-offwhite text-primary border border-primary text-center', link: 'https://www.linkedin.com/in/borjasanzgresa/' },
  { tooltip: 'GitHub', icon: 'fab fa-github fa-2x', classList: 'bg-offwhite text-dark border border-dark text-center', link: 'https://github.com/BorjaSanz11' },
];

@Component({
  selector: 'app-footer',
  imports: [...modules, ...components, ...pipes],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './footer.component.html'
})
export class FooterComponent implements OnInit, OnDestroy {

  socials: Array<Partial<CircularButtonComponent>> = socials;
  screenWidth: number = 0;
  currentYear: Date = new Date();

  constructor() { this.screenWidth = window.innerWidth; }

  ngOnInit(): void { window.addEventListener('resize', this.onResize.bind(this)); }

  ngOnDestroy(): void { window.removeEventListener('resize', this.onResize); }

  onResize(): void { this.screenWidth = window.innerWidth; }

  downloadCV(): void {
    const assetPath: string = `assets/files/CV_Portfolio_${localStorage.getItem('lang')?.toUpperCase() ?? 'EN'}.pdf`;
    window.open(assetPath, '_blank');
  }

}
