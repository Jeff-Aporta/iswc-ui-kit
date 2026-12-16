// @contexto INDICE.md · src/components/layout/divider.md
import { INTENT, withStyleAttrs } from '@jeff-aporta/iswc-base/core/attrs.min.mjs';
import { IswcElement, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import css from 'iswc:css';


/**
 * <iswc-divider> — Web Component (vanilla).
 *
 * Separador visual horizontal o vertical.
 *
 * Atributos
 *   orientation  horizontal | vertical (default horizontal)
 *   opacity      0–100 (default 20)
 *   color        familia del catalogo del kit: brand (default) | neutral | text | success |
 *                warning | danger | info | error
 *   color-role   text-soft | text-dim | border | control | accent (el tono neutro de la linea)
 *
 * role=separator + aria-orientation en el host
 * CSS vars: --color, --opacity, --width, --spacing
 */

(() => {
  const OBSERVED = ['orientation', 'opacity', 'color', 'color-role'];
  const VALID_ORIENTATION = ['horizontal', 'vertical'];
  // El catalogo de color es el del NUCLEO (una sola fuente): ver `core/attrs.ts`.
  const VALID_COLOR = INTENT;
  // Los "roles" (tonos neutros de la linea) viven aparte: `color` es la FAMILIA de color.
  const VALID_ROLE = ['text-soft', 'text-dim', 'border', 'control', 'accent'];

  class IswcDivider extends withStyleAttrs(IswcElement) {
    static override tag = 'iswc-divider';
    static override css = css;


    static override observed = [...OBSERVED, 'color', 'spacing', 'width'];

    constructor() {
      super();
      const shadow = this.shadowRoot!;
      shadow.innerHTML = '<span part="divider" class="divider" aria-hidden="true"></span>'
        + '<span part="label" class="rotulo" hidden><slot></slot></span>'
        + '<span part="divider" class="divider fin" aria-hidden="true" hidden></span>';
      const slot = shadow.querySelector('slot')!;
      slot.addEventListener('slotchange', () => {
        const conTexto = slot.assignedNodes().some((n) => (n.textContent ?? '').trim());
        shadow.querySelector<HTMLElement>('.rotulo')!.hidden = !conTexto;
        shadow.querySelector<HTMLElement>('.fin')!.hidden = !conTexto;
      });
    }

    override connectedCallback(): void {
      super.connectedCallback();
      if (!this.hasAttribute('orientation')) this.setAttribute('orientation', 'horizontal');
      if (!this.hasAttribute('opacity')) this.setAttribute('opacity', '20');
      if (!this.hasAttribute('color')) this.setAttribute('color', 'text');
      this.setAttribute('role', 'separator');
      this.#syncA11y();
      this.#syncOpacity();
    }

    override attributeChangedCallback(name: string, oldVal: string | null, newVal: string | null): void {
      super.attributeChangedCallback(name, oldVal, newVal);
      if (oldVal === newVal) return;
      if (name === 'orientation') {
        if (newVal && !VALID_ORIENTATION.includes(newVal)) this.setAttribute('orientation', 'horizontal');
        this.#syncA11y();
      }
      if (name === 'opacity') this.#syncOpacity();
      if (name === 'color' && newVal) {
        // Antes `color` mezclaba familias y roles: los roles migran a `color-role`.
        if (VALID_ROLE.includes(newVal)) {
          this.setAttribute('color-role', newVal);
          this.setAttribute('color', 'text');
          return;
        }
        if (!VALID_COLOR.includes(newVal)) this.setAttribute('color', 'text');
      }
      if (name === 'color-role' && newVal && !VALID_ROLE.includes(newVal)) {
        this.removeAttribute('color-role');
      }
    }

    get orientation(): string {
      const v = this.getAttribute('orientation') ?? '';
      return VALID_ORIENTATION.includes(v) ? v : 'horizontal';
    }
    set orientation(v: string | null) {
      if (v == null || v === '') this.removeAttribute('orientation');
      else if (VALID_ORIENTATION.includes(v)) this.setAttribute('orientation', v);
    }

    get opacity(): number {
      const n = parseFloat(this.getAttribute('opacity') ?? '');
      return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 20;
    }
    set opacity(v: number | string | null) {
      if (v == null || v === '') this.removeAttribute('opacity');
      else this.setAttribute('opacity', String(v));
    }

    /** La familia de color de la linea (catalogo del kit). */
    get color(): string {
      const v = this.getAttribute('color') ?? '';
      return VALID_COLOR.includes(v) ? v : 'text';
    }
    set color(v: string | null) {
      if (v == null || v === '') this.removeAttribute('color');
      else if (VALID_ROLE.includes(v)) {
        this.setAttribute('color-role', v);
        this.setAttribute('color', 'text');
      } else if (VALID_COLOR.includes(v)) this.setAttribute('color', v);
    }

    /** El tono neutro de la linea (text-soft | text-dim | border | control | accent). */
    get colorRole(): string {
      const v = this.getAttribute('color-role') ?? '';
      return VALID_ROLE.includes(v) ? v : '';
    }
    set colorRole(v: string | null) {
      if (v == null || v === '') this.removeAttribute('color-role');
      else if (VALID_ROLE.includes(v)) this.setAttribute('color-role', v);
    }

    #syncA11y(): void {
      this.setAttribute('aria-orientation', this.orientation);
    }

    #syncOpacity(): void {
      this.style.setProperty('--opacity', String(this.opacity / 100));
    }
  }

  define(IswcDivider, 'IswcDivider');
})();
