import { NgClass, NgStyle } from '@angular/common';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { parseIconClasses } from '../../../services';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

/**
 * Boton con etiqueta, e icono o imagen opcional.
 *
 * 100% signals: sin @Input ni @Output, y con OnPush, que es el defecto desde Angular 22.
 * Puede llevarlo porque no mide el DOM ni muta estado desde fuera del flujo de Angular.
 */
@Component({
  selector: 'app-button',
  imports: [NgStyle, NgClass, FontAwesomeModule, TranslateModule],
  templateUrl: './button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './button.component.scss'
})
export class ButtonComponent {

  /** Clave i18n del texto del boton. */
  readonly label = input('');
  readonly buttonClass = input<string | undefined>('');
  readonly buttonStyle = input<string | undefined>('');
  /** Clases de icono, de FontAwesome o de otra libreria. */
  readonly icon = input<string | undefined>('');
  readonly imageSourcePath = input<string | undefined>('');
  readonly imageClass = input<string | undefined>('');
  /** Nombre accesible para botones cuyo unico contenido es un icono o una imagen. Clave i18n. */
  readonly ariaLabel = input<string | undefined>();

  /**
   * Colores para `linear-gradient`, separados por comas.
   *
   * El valor crudo y el CSS derivado van aparte a proposito. El par setter/getter anterior
   * devolvia algo distinto de lo que entraba y nunca devolvia cadena vacia: sin colores
   * producia "linear-gradient(-45deg, )", que es truthy, asi que TODOS los botones recibian
   * la clase .gradient y un background-image invalido.
   */
  readonly gradientColors = input('');

  readonly gradientCss = computed(() => {
    const colores = this.gradientColors();
    return colores ? `linear-gradient(-45deg, ${colores})` : '';
  });

  /** Traduce la cadena de clases a lo que espera <fa-icon>. null si no es de FontAwesome. */
  readonly parsedIcon = computed(() => parseIconClasses(this.icon()));

  /**
   * Se llamaba `click`, igual que el evento nativo. Angular registra AMBOS (listener nativo
   * y salida), asi que cada clic ejecutaba el handler del padre dos veces. De ahi venian los
   * `$event.stopPropagation()` repartidos por las plantillas, que eran un parche.
   */
  readonly clicked = output<MouseEvent>();

}
