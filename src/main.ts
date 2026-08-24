/*!
 * Portfolio de Borja Sanz Gresa · https://www.borjasanzgresa.com
 *
 * Codigo bajo licencia MIT (ver LICENSE). Si lo reutilizas, la licencia te obliga a conservar
 * el aviso de copyright; una mencion o un enlace de vuelta se agradecen, pero no son obligatorios.
 *
 * El CONTENIDO no entra en esa licencia: textos, fotografias, CV y marca personal son mios.
 */

/// <reference types="@angular/localize" />

import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
