// @contexto INDICE.md · src/components/layout/flex-layout.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { BreakpointHost } from '../utils/breakpoint-host.js';
import css from 'iswc:css';

/**
 * <iswc-flex-layout> — el contenedor flexible: UNA pieza por funcion (grupo 19 del plan del ecosistema).
 *
 * El layout en bloque NO es otro contenedor: es el MODO BLOQUE de este (`display="block"`), asi que el
 * motor (los breakpoints, la memoria de scroll y la geometria) vive una vez en `utils/breakpoint-host.ts`.
 *
 * Atributos
 *   display      flex | block                        (default flex)
 *   gap          string   cualquier valor CSS de gap
 *   direction    row | column                       (default row)
 *   wrap         boolean
 *   justify      start | center | end | between | around | evenly | left | right
 *   align        start | center | end | stretch | baseline
 *   items        alias de `align` (gana `align`)
 *   grow         boolean  -> flex: 1 1 auto
 *   inline       boolean  -> display: inline-flex
 *   cscroll      boolean  -> overflow: auto (con memoria de scroll)
 *   label, labelledby   etiqueta accesible del landmark
 *   width, height, min-width, min-height, max-width, max-height   string CSS
 *   remember-scroll, storage-key, scroll-ttl   memoria de scroll
 *
 * Eventos: `iswc-breakpoint`.
 * Geometria: getWidth(), getHeight(), rect() / getRect().
 */
(() => {
  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = /* html */ `<slot part="content"></slot>`;

  // Atributo -> custom property que consume el CSS.
  const SIZE_VARS = {
    gap: '--gap',
    width: '--width',
    height: '--height',
    'min-width': '--min-width',
    'min-height': '--min-height',
    'max-width': '--max-width',
    'max-height': '--max-height',
  };

  const OBSERVED = [
    ...Object.keys(SIZE_VARS),
    'display', 'direction', 'wrap', 'justify', 'align', 'items', 'grow', 'inline', 'cscroll',
    'label', 'labelledby',
    ...BreakpointHost.scrollMemoryAttrs,
  ];

  class IswcFlexLayout extends BreakpointHost {
    static override tag = 'iswc-flex-layout';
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
      if (name in SIZE_VARS) this.#syncVars();
      if (name === 'label' || name === 'labelledby' || name === 'direction') this.#syncAria();
    }

    #syncAria(): void {
      const dir = (this.getAttribute('direction') || 'row').toLowerCase();
      this.syncAriaLandmark(dir === 'row' ? 'horizontal' : 'vertical');
    }

    #syncVars(): void {
      for (const [attr, prop] of Object.entries(SIZE_VARS)) {
        const raw = this.getAttribute(attr);
        const value = raw == null ? '' : raw.trim();
        if (value) this.style.setProperty(prop, value);
        else this.style.removeProperty(prop);
      }
    }

    /** El modo del contenedor: `flex` (por defecto) o `block` (el layout en bloque). */
    get display(): string {
      const v = (this.getAttribute('display') ?? '').trim().toLowerCase();
      return v === 'block' ? 'block' : 'flex';
    }

    set display(v: string | null) {
      if (v == null || v === '') this.removeAttribute('display');
      else this.setAttribute('display', v === 'block' ? 'block' : 'flex');
    }

    get gap(): string | null {
      return this.getAttribute('gap');
    }

    set gap(v: string | null) {
      if (v == null || v === '') this.removeAttribute('gap');
      else this.setAttribute('gap', v);
    }

    get direction(): string {
      return this.getAttribute('direction') ?? 'row';
    }

    set direction(v: string | null) {
      if (v == null || v === '') this.removeAttribute('direction');
      else this.setAttribute('direction', v);
    }

    get wrap(): boolean {
      return this.hasAttribute('wrap');
    }

    set wrap(v: boolean) {
      this.setBooleanAttr('wrap', v);
    }

    get grow(): boolean {
      return this.hasAttribute('grow');
    }

    set grow(v: boolean) {
      this.setBooleanAttr('grow', v);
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

  /**
   * <iswc-block-layout> — el puente del nombre viejo: el MISMO flexible con el modo bloque ya fijado.
   * No es un contenedor aparte (no tiene motor propio): el tag sigue enrutando y conserva su ficha.
   */
  class IswcBlockLayout extends IswcFlexLayout {
    static override tag = 'iswc-block-layout';

    constructor() {
      super();
      this.setAttribute('display', 'block');
    }
  }

  define(IswcFlexLayout, 'IswcFlexLayout');
  define(IswcBlockLayout, true);
})();
