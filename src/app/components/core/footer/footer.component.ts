import { Component, ChangeDetectionStrategy } from '@angular/core';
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
export class FooterComponent {

  socials: Array<Partial<CircularButtonComponent>> = socials;
  currentYear: Date = new Date();

  // Aqui habia un campo screenWidth con su constructor, ngOnInit, ngOnDestroy y onResize,
  // que existian solo para mantenerlo. La plantilla nunca lo leia, asi que todo el bloque
  // era codigo muerto, incluido uno de los tres listeners de resize que nunca se eliminaban:
  // se registraba `this.onResize.bind(this)` y se intentaba quitar `this.onResize`, que es
  // otra funcion distinta.

  downloadCV(): void {
    const assetPath: string = `assets/files/CV_Portfolio_${localStorage.getItem('lang')?.toUpperCase() ?? 'EN'}.pdf`;
    window.open(assetPath, '_blank');
  }

}
