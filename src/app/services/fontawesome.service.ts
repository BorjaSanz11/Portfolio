import { Injectable, inject } from '@angular/core';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';

import {
  faBars, faBriefcase, faChevronDown, faChevronUp, faChildren, faCircleXmark,
  faCircleInfo, faFile, faLaptopCode, faLightbulb, faSchool, faSquareUpRight, faUserTie,
  faSun, faMoon, faGraduationCap, faAnchor, faPlaneDeparture, faPenRuler, faShieldHalved,
} from '@fortawesome/free-solid-svg-icons';
import { faCircleDown, faLightbulb as faLightbulbRegular } from '@fortawesome/free-regular-svg-icons';
import { faGithub, faLinkedin } from '@fortawesome/free-brands-svg-icons';

/**
 * Registro de los 16 iconos que usa la web.
 *
 * Historia, porque el fallo era doble y nada obvio:
 *
 * 1. Antes se hacia `library.add(fas, far, fab)`, que embarcaba los tres paquetes enteros:
 *    2.077 definiciones de icono en main.js para usar 16. Se desplegaban a produccion
 *    iconos como `poop`, `hippo` y `dragon`.
 *
 * 2. Y aun asi NINGUNO se renderizaba. `dom.watch()` no convertia los `<i>` en `<svg>`:
 *    comprobado en el sitio real y forzando `dom.i2svg()` a mano sobre cinco sintaxis de
 *    clase distintas, con la libreria cargada y la config correcta. Los 21 iconos de la
 *    web llevaban en blanco quien sabe cuanto.
 *
 * Ahora los renderiza el componente `<fa-icon>`, que no depende de `dom.watch()` ni muta
 * el DOM por fuera de Angular (eso ultimo bloqueaba ademas la migracion a zoneless).
 *
 * OJO: hay que registrar en `FaIconLibrary`, el servicio de @fortawesome/angular-fontawesome,
 * y NO en el `library` global de @fortawesome/fontawesome-svg-core. Son dos registros
 * distintos, y usar el equivocado hace que <fa-icon> lance "Could not find icon", lo que a
 * su vez tumba el render de la seccion entera.
 */
@Injectable({ providedIn: 'root' })
export class FontawesomeService {

  private readonly library = inject(FaIconLibrary);

  constructor() {
    this.library.addIcons(
      faBars, faBriefcase, faChevronDown, faChevronUp, faChildren, faCircleXmark,
      faCircleInfo, faFile, faLaptopCode, faLightbulb, faSchool, faSquareUpRight, faUserTie,
      faSun, faMoon, faGraduationCap, faAnchor, faPlaneDeparture, faPenRuler, faShieldHalved,
      faCircleDown, faLightbulbRegular,
      faGithub, faLinkedin,
    );
  }

}
