// @contexto INDICE.md · src/components/feedback/spinner.md
import { withStyleAttrs } from '@jeff-aporta/iswc-base/core/attrs.min.mjs';
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import css from 'iswc:css';


/**
 * <iswc-spinner> — Web Component (vanilla).
 *
 * Indicador de carga animado (anillo via border).
 *
 * Es la UNA pieza de los estados de carga (grupo 14 del plan del ecosistema):
 * el anillo, su etiqueta (`label`) y su modo capa (`overlay`).
 *
 * role=status en el host; respeta prefers-reduced-motion.
 *
 * CSS Parts: ::part(spinner), ::part(etiqueta)
 * CSS vars: --iswc-spinner-track-width, --iswc-spinner-track-color, --iswc-spinner-color, --iswc-spinner-speed
 */

(() => {
  registrarTerminos('es', { estadoCargando: 'Cargando' });

  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = /* html */ `
    <span part="spinner" class="spinner" aria-hidden="true"></span>
    <span part="etiqueta" class="etiqueta" hidden></span>
  `;

  class IswcSpinner extends withStyleAttrs(IswcReactive) {
    /** La etiqueta: el texto que acompaña al anillo (el estado legible). */
    @prop() accessor label: string = '';

    /** El modo capa: el anillo se centra sobre un velo que tapa la superficie. */
    @prop({ type: 'bool' }) accessor overlay: boolean = false;

    static override tag = 'iswc-spinner';
    static override css = css;

    static override observed: readonly string[] = [];

    /** El `aria-label` que puso el propio componente (uno del consumidor no se toca). */
    #ariaPropio = '';

    #anillo: HTMLElement;
    #etiqueta: HTMLElement;

    constructor() {
      super();
      const shadow = this.shadowRoot!;
      shadow.appendChild(TEMPLATE.content.cloneNode(true));
      this.#anillo = shadow.querySelector<HTMLElement>('.spinner')!;
      this.#etiqueta = shadow.querySelector<HTMLElement>('.etiqueta')!;
    }

    override connectedCallback(): void {
      super.connectedCallback();
      if (!this.hasAttribute('role')) this.setAttribute('role', 'status');
      if (!this.hasAttribute('aria-live')) this.setAttribute('aria-live', 'polite');
    }

    override actualizado(): void {
      const etiqueta = this.label.trim();
      this.#etiqueta.textContent = etiqueta;
      this.#etiqueta.hidden = etiqueta === '';
      // Con etiqueta, el estado lo anuncia el texto: el «Cargando» del anillo sobraria.
      this.#anillo.setAttribute('aria-hidden', String(etiqueta !== ''));
      this.#pintarAria(etiqueta);
    }

    /** El `aria-label` por defecto (el idioma heredado); el del consumidor no se toca. */
    #pintarAria(etiqueta: string): void {
      const actual = this.getAttribute('aria-label');
      if (actual !== null && actual !== this.#ariaPropio) return;
      const texto = etiqueta === '' ? this.t('estadoCargando') : etiqueta;
      this.#ariaPropio = texto;
      if (actual !== texto) this.setAttribute('aria-label', texto);
    }
  }

  define(IswcSpinner, 'IswcSpinner');

  /**
   * <iswc-loading> — Alias de <iswc-spinner>: el MISMO anillo con la etiqueta.
   *
   * El tag viejo sigue enrutando (el puente de los nombres viejos, 12-dic-2026) y conserva su
   * ficha y su demo, pero ya no es un componente: no hay copia del codigo.
   */
  class IswcLoading extends IswcSpinner {
    static override tag = 'iswc-loading';

    /** `texto` es el nombre viejo de la etiqueta: se traduce a `label`. */
    static override observed: readonly string[] = ['texto'];

    /** Traduce el `texto` viejo a la etiqueta de la pieza. */
    #traducirTexto(): void {
      const texto = this.getAttribute('texto');
      if (texto === null) return;
      this.label = texto;
    }

    override connectedCallback(): void {
      this.#traducirTexto();
      super.connectedCallback();
    }

    override onAttributeChanged(nombre: string, antes: string | null, ahora: string | null): void {
      super.onAttributeChanged(nombre, antes, ahora);
      if (nombre === 'texto') this.#traducirTexto();
    }
  }

  define(IswcLoading, true);
})();
