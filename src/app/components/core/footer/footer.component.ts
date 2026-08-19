import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CircularButtonComponent } from '../../widgets';
import { DatePipe } from '@angular/common';
import { SOCIALS } from '../../../content';
import { CvService } from '../../../services';

@Component({
  selector: 'app-footer',
  imports: [TranslateModule, CircularButtonComponent, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './footer.component.html'
})
export class FooterComponent {

  readonly socials = SOCIALS;
  readonly currentYear = new Date();

  private readonly cv = inject(CvService);

  // Aqui habia un campo screenWidth con su constructor, ngOnInit, ngOnDestroy y onResize,
  // que existian solo para mantenerlo. La plantilla nunca lo leia, asi que todo el bloque
  // era codigo muerto, incluido uno de los tres listeners de resize que nunca se eliminaban:
  // se registraba `this.onResize.bind(this)` y se intentaba quitar `this.onResize`, que es
  // otra funcion distinta.

  downloadCV(): void {
    this.cv.download();
  }

}
