// @contexto INDICE.md · src/components/layout/grid-layout.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { setStringAttr } from '@jeff-aporta/iswc-base/core/attrs-basics.min.mjs';
import { BreakpointHost } from './utils/breakpoint-host.js';
import css from 'iswc:css';

/**
 * <iswc-grid-layout> — el contenedor de rejilla: UNA pieza por funcion (grupo 19 del plan del ecosistema).
 *
 * Comparte con el flexible el motor de breakpoints (`utils/breakpoint-host.ts`): lo que se reparte es la
 * lista de tracks (`cells`), no el motor.
 *
 * Atributos
 *   cells        number | track list CSS   (default: 3 columnas)
 *   cells-fit    boolean  -> repeat(n, max-content)
 *   direction    column | row                       (default column)
 *   gap          string   cualquier valor CSS
 *   justify      start | center | end | between | around | evenly | stretch | normal
 *   items        align-items
 *   inline       boolean  -> display: inline-grid
 *   cscroll      boolean  -> overflow: auto
 *   label, labelledby   etiqueta accesible del landmark
 *   remember-scroll, storage-key, scroll-ttl   memoria de scroll
 *
 * Eventos: `iswc-breakpoint`.
 * Geometria: getWidth(), getHeight(), rect() / getRect().
 */
(() => {
  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = /* html */ `<slot part="content"></slot>`;

  const OBSERVED = [
    'cells', 'cells-fit', 'direction', 'gap', 'justify', 'items', 'inline', 'cscroll',
    'label', 'labelledby',
    ...BreakpointHost.scrollMemoryAttrs,
  ];

  const IS_NUMBER = /^\d+(\.\d+)?$/;

  class IswcGridLayout extends BreakpointHost {
    static override tag = 'iswc-grid-layout';
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open' };
    static override template = TEMPLATE;
    static override observed = OBSERVED;

    override onConnected(): void {
      super.onConnected();
      this.#syncVars();
      this.#syncAria();
    }

    override onAttributeChanged(name: string, prev: string | null, next: string | null): void {
      super.onAttributeChanged(name, prev, next);
      if (name === 'cells' || name === 'cells-fit' || name === 'gap') this.#syncVars();
      if (name === 'label' || name === 'labelledby' || name === 'direction') this.#syncAria();
    }

    #syncAria(): void {
      const dir = (this.getAttribute('direction') || 'column').toLowerCase();
      this.syncAriaLandmark(dir === 'row' ? 'horizontal' : 'vertical');
    }

    #syncVars(): void {
      const gap = (this.getAttribute('gap') ?? '').trim();
      if (gap) this.style.setProperty('--gap', gap);
      else this.style.removeProperty('--gap');
      const cells = this.#resolveCells();
      if (cells) this.style.setProperty('--cells', cells);
      else this.style.removeProperty('--cells');
    }

    /** Traduce `cells` + `cells-fit` a una lista de tracks. */
    #resolveCells(): string {
      const raw = (this.getAttribute('cells') ?? '').trim();
      if (!raw) return '';
      if (!IS_NUMBER.test(raw)) return raw;
      return `repeat(${raw}, ${this.cellsFit ? 'max-content' : 'minmax(0, 1fr)'})`;
    }

    get cells(): string | null {
      return this.getAttribute('cells');
    }

    set cells(v: string | null) {
      setStringAttr(this, 'cells', v);
    }

    get cellsFit(): boolean {
      return this.hasAttribute('cells-fit');
    }

    set cellsFit(v: boolean) {
      this.setBooleanAttr('cells-fit', v);
    }

    get direction(): string {
      return this.getAttribute('direction') ?? 'column';
    }

    set direction(v: string | null) {
      if (v == null || v === '') this.removeAttribute('direction');
      else this.setAttribute('direction', v);
    }

    get inline(): boolean {
      return this.hasAttribute('inline');
    }

    set inline(v: boolean) {
      this.setBooleanAttr('inline', v);
    }

    get cscroll(): boolean {
      return this.hasAttribute('cscroll');
    }

    set cscroll(v: boolean) {
      this.setBooleanAttr('cscroll', v);
    }

    /** Etiqueta accesible del landmark; se refleja a `aria-label`. */
    get label(): string {
      return this.getAttribute('label') ?? '';
    }

    set label(v: string | null) {
      if (v == null || v === '') this.removeAttribute('label');
      else this.setAttribute('label', String(v));
    }

    /** ID del elemento que etiqueta al landmark; se refleja a `aria-labelledby`. */
    get labelledby(): string {
      return this.getAttribute('labelledby') ?? '';
    }

    set labelledby(v: string | null) {
      if (v == null || v === '') this.removeAttribute('labelledby');
      else this.setAttribute('labelledby', String(v));
    }
  }

  define(IswcGridLayout, 'IswcGridLayout');
})();
