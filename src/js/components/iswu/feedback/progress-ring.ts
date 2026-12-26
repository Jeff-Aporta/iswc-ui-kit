// @contexto INDICE.md · src/components/feedback/progress-ring.md
import { DEFAULT_INTENT, INTENT } from '@jeff-aporta/iswc-base/core/attrs.min.mjs';
import { setStringAttr } from '@jeff-aporta/iswc-base/core/attrs-basics.min.mjs';
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import css from 'iswc:css';

/**
 * <iswc-progress-ring> — Web Component (vanilla).
 *
 * El progreso es UNA pieza con dos formas: el anillo (`shape="ring"`, por defecto) y la barra
 * (`shape="bar"`). La medida va de `min` a `max` (0 a 100 por defecto).
 *
 * Atributos
 *   value           number — el valor de la medida
 *   min             number — el minimo de la medida (0)
 *   max             number — el maximo de la medida (100)
 *   shape           ring | bar — la forma del progreso (ring)
 *   label           string — aria-label / texto central
 *   indeterminate   boolean — sin progreso real (aria-busy)
 *   color           familia del catalogo del kit: brand (default) | neutral | text | success |
 *                   warning | danger | info | error
 *
 * Slots: default (forma barra) — texto bajo la barra
 *
 * CSS Parts: ::part(progress-ring) ::part(progress-bar) ::part(track) ::part(indicator) ::part(label)
 */

(() => {
  registrarTerminos('es', { estadoCargando: 'Cargando' });

  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = /* html */ `
    <div part="progress-ring" class="ring-wrap" role="progressbar" hidden>
      <svg class="svg" viewBox="0 0 36 36" aria-hidden="true">
        <circle part="track" class="track" cx="18" cy="18" r="15.9155"></circle>
        <circle part="indicator" class="indicator" cx="18" cy="18" r="15.9155"></circle>
      </svg>
      <span part="label" class="label ring-label"></span>
    </div>
    <div part="progress-bar" class="bar-wrap" role="progressbar" hidden>
      <div part="track" class="bar-track">
        <div part="indicator" class="bar-indicator"></div>
      </div>
      <span part="label" class="bar-label" hidden><slot></slot></span>
    </div>
  `;

  const OBSERVED = ['value', 'min', 'max', 'shape', 'label', 'indeterminate'];
  const CIRC = 2 * Math.PI * 15.9155;

  class IswcProgressRing extends IswcReactive {
    static override tag = 'iswc-progress-ring';
    static override css = css;

    static override observed = [...OBSERVED, 'track-width', 'width', 'track-color', 'color', 'track-height'];

    #ring!: HTMLElement;
    #ringIndicator!: HTMLElement;
    #ringLabel!: HTMLElement;
    #bar!: HTMLElement;
    #barIndicator!: HTMLElement;
    #barLabel!: HTMLElement;
    constructor() {
      super();
      const shadow = this.shadowRoot!;
      shadow.appendChild(TEMPLATE.content.cloneNode(true));
      this.#ring = shadow.querySelector<HTMLElement>('.ring-wrap')!;
      this.#ringIndicator = shadow.querySelector<HTMLElement>('.indicator')!;
      this.#ringLabel = shadow.querySelector<HTMLElement>('.ring-label')!;
      this.#bar = shadow.querySelector<HTMLElement>('.bar-wrap')!;
      this.#barIndicator = shadow.querySelector<HTMLElement>('.bar-indicator')!;
      this.#barLabel = shadow.querySelector<HTMLElement>('.bar-label')!;
      shadow.querySelector('slot')!.addEventListener('slotchange', (e) => {
        const nodos = (e.target as HTMLSlotElement).assignedNodes();
        this.#barLabel.hidden = !nodos.some((n) => n.nodeType === Node.ELEMENT_NODE || n.textContent?.trim());
      });
    }

    override onConnected() {
      // La forma por defecto se fija al conectar (nunca en el constructor: el DOM prohibe anadir atributos ahi).
      if (!this.hasAttribute('shape')) this.setAttribute('shape', this.defaultShape());
      this.#render();
    }

    override onAttributeChanged(name: string, oldVal: string | null, newVal: string | null) {
      // El color es la familia del catalogo del kit (una sola fuente).
      if (name === 'color' && newVal && !INTENT.includes(newVal)) {
        this.setAttribute('color', DEFAULT_INTENT);
      }
      this.#render();
    }

    /** Repinta al cambiar el idioma heredado (el primer pintado lo hace `onConnected`). */
    override actualizado(): void {
      if (this.mounted) this.#render();
    }

    /** La forma por defecto de la pieza (la que usa el alias cuando no se fija la forma). */
    protected defaultShape(): 'ring' | 'bar' { return 'ring'; }

    /** La forma del progreso: `ring` (por defecto) o `bar`. */
    get shape(): 'ring' | 'bar' {
      return this.getAttribute('shape') === 'bar' ? 'bar' : 'ring';
    }
    set shape(v: 'ring' | 'bar' | null | undefined) {
      if (v == null) this.removeAttribute('shape');
      else this.setAttribute('shape', v);
    }

    /** El minimo de la medida (0). */
    get min(): number { return this.#number('min', 0); }
    set min(v: number | string | null | undefined) {
      if (v == null || v === '') this.removeAttribute('min');
      else this.setAttribute('min', String(v));
    }

    /** El maximo de la medida (100). */
    get max(): number { return this.#number('max', 100); }
    set max(v: number | string | null | undefined) {
      if (v == null || v === '') this.removeAttribute('max');
      else this.setAttribute('max', String(v));
    }

    /** El valor de la medida (acotado entre `min` y `max`). */
    get value(): number {
      const raw = this.getAttribute('value');
      const n = raw == null || raw === '' ? NaN : parseFloat(raw);
      if (!Number.isFinite(n)) return this.min;
      return Math.min(this.max, Math.max(this.min, n));
    }
    set value(v: number | string | null | undefined) {
      if (v == null || v === '') this.removeAttribute('value');
      else this.setAttribute('value', String(v));
    }

    /** La parte de la medida que se ha recorrido (0 a 1). */
    get fraction(): number {
      const min = this.min;
      const max = this.max;
      if (max <= min) return 0;
      return Math.min(1, Math.max(0, (this.value - min) / (max - min)));
    }

    /** La parte de la medida en porcentaje (0 a 100). */
    get percent(): number { return Math.round(this.fraction * 100); }

    get label() { return this.getAttribute('label') ?? ''; }
    set label(v) { setStringAttr(this, 'label', v); }

    /** Sin progreso real: la pieza avisa con `aria-busy` y no da valor. */
    get indeterminate() { return this.hasAttribute('indeterminate'); }
    set indeterminate(v) { this.toggleAttribute('indeterminate', !!v); }

    #number(attr: string, porDefecto: number): number {
      const raw = this.getAttribute(attr);
      const n = raw == null || raw === '' ? NaN : parseFloat(raw);
      return Number.isFinite(n) ? n : porDefecto;
    }

    #render() {
      const esBarra = this.shape === 'bar';
      this.#ring.hidden = esBarra;
      this.#bar.hidden = !esBarra;
      if (esBarra) this.#renderBar();
      else this.#renderRing();
    }

    /** El anillo: un arco SVG que se cierra segun avanza la medida. */
    #renderRing() {
      const indet = this.indeterminate;
      const val = this.value;
      const pct = this.percent;
      const label = this.label.trim();

      this.#ring.setAttribute('aria-valuemin', String(this.min));
      this.#ring.setAttribute('aria-valuemax', String(this.max));

      if (indet) {
        // g07 (Cat 27): sin valuenow + busy=true. Mantenemos el ring como
        // progressbar para que el SR lo identifique como tal, pero dejamos
        // el label interno vacio para no duplicar el porcentaje.
        this.#ring.removeAttribute('aria-valuenow');
        this.#ring.setAttribute('aria-busy', 'true');
        this.#ring.setAttribute('aria-valuetext', label || this.t('estadoCargando'));
        // Arco fijo que gira: el CSS lo anima, aqui solo se fija su largo.
        this.#ringIndicator.style.strokeDasharray = `${CIRC * 0.28} ${CIRC}`;
        this.#ringIndicator.style.strokeDashoffset = '0';
        this.#ringIndicator.classList.add('iswc-indeterminate');
      } else {
        this.#ringIndicator.style.strokeDasharray = `${CIRC}`;
        this.#ringIndicator.style.strokeDashoffset = `${CIRC * (1 - this.fraction)}`;
        this.#ring.setAttribute('aria-valuenow', String(val));
        this.#ring.setAttribute('aria-busy', 'false');
        this.#ring.setAttribute('aria-valuetext', `${pct}%`);
        this.#ringIndicator.classList.remove('iswc-indeterminate');
      }

      if (label) {
        this.#ring.setAttribute('aria-label', label);
        this.#ringLabel.textContent = label;
        this.#ringLabel.hidden = false;
      } else if (indet) {
        // g07 (Cat 27): sin label ni valor, el texto central queda vacio.
        this.#ring.removeAttribute('aria-label');
        this.#ringLabel.textContent = '';
        this.#ringLabel.hidden = true;
      } else {
        this.#ring.removeAttribute('aria-label');
        this.#ringLabel.textContent = `${pct}%`;
        this.#ringLabel.hidden = false;
      }
    }

    /** La barra: una pista con el indicador que crece segun avanza la medida. */
    #renderBar() {
      const indet = this.indeterminate;
      const val = this.value;
      const label = this.label.trim();

      this.#bar.setAttribute('aria-valuemin', String(this.min));
      this.#bar.setAttribute('aria-valuemax', String(this.max));

      if (indet) {
        // g07 (Cat 26): en indeterminate no hay progreso real -> el role sigue
        // siendo progressbar pero aria-busy=true avisa al SR de que ignore el
        // valuenow ausente y anuncie que el proceso sigue en curso.
        this.#bar.removeAttribute('aria-valuenow');
        this.#bar.setAttribute('aria-valuetext', label || this.t('estadoCargando'));
        this.#bar.setAttribute('aria-busy', 'true');
        this.#barIndicator.style.width = '';
        this.#barIndicator.classList.add('iswc-indeterminate');
      } else {
        this.#bar.setAttribute('aria-valuenow', String(val));
        // El nombre va en aria-label: valuetext dice cuanto lleva, no que es.
        this.#bar.setAttribute('aria-valuetext', `${this.percent}%`);
        this.#bar.setAttribute('aria-busy', 'false');
        this.#barIndicator.style.width = `${this.fraction * 100}%`;
        this.#barIndicator.classList.remove('iswc-indeterminate');
      }

      if (label) this.#bar.setAttribute('aria-label', label);
      else this.#bar.removeAttribute('aria-label');
    }
  }

  define(IswcProgressRing, 'IswcProgressRing');

  /**
   * <iswc-progress-bar> — Alias de <iswc-progress-ring>: la MISMA pieza con la forma `bar` ya
   * fijada. El tag viejo sigue enrutando (su ficha y su demo se conservan), pero la implementacion
   * es una sola: la del anillo.
   */
  class IswcProgressBar extends IswcProgressRing {
    static override tag = 'iswc-progress-bar';

    /** El alias es el mismo progreso con la forma de barra ya fijada. */
    protected override defaultShape(): 'ring' | 'bar' { return 'bar'; }
  }

  define(IswcProgressBar, true);
})();
