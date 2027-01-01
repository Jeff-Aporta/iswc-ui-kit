// @contexto INDICE.md · src/js/components/iswu/feedback/price.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { html } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { amountText, readAmount } from './utils/price.js';
import css from 'iswc:css';

/**
 * `<iswc-price>` — un precio en su moneda y, pequeño, lo que equivale en otra.
 *
 *   <iswc-price amount="30" currency="USD" suffix="al mes" alt-amount="119700" alt-currency="COP"></iswc-price>
 *
 * No convierte: el equivalente llega calculado. Sin `amount` válido no escribe nada, nunca un cero inventado.
 *
 * CSS parts: base, amount, currency, suffix, alt.
 */
(() => {
  class IswcPrice extends IswcReactive {
    static override tag = 'iswc-price';
    static override css = css;

    /** El precio. */
    @prop() accessor amount = '';
    /** El código de su moneda (USD, COP, USDT). */
    @prop() accessor currency = '';
    /** Lo que sigue al precio: «al mes», «una vez». */
    @prop() accessor suffix = '';
    /** El equivalente, ya calculado. */
    @prop({ attr: 'alt-amount' }) accessor altAmount = '';
    /** El código de la moneda del equivalente. */
    @prop({ attr: 'alt-currency' }) accessor altCurrency = '';
    /** Lo que sigue al equivalente: «hoy». */
    @prop({ attr: 'alt-suffix' }) accessor altSuffix = '';
    /** Lo que se escribe en lugar de un precio de cero: «Gratis». */
    @prop({ attr: 'zero-label' }) accessor zeroLabel = '';

    override render(): Resultado {
      const locale = this.lang || document.documentElement.lang || 'es';
      const value = readAmount(this.amount);
      const alt = readAmount(this.altAmount);
      const free = value === 0 && !!this.zeroLabel;
      const tail = [free ? '' : this.currency, this.suffix].filter(Boolean).join(' ');
      return html`<span class="base" part="base" ?hidden=${value === null}>
        <span class="main"><span class="amount" part="amount">${free ? this.zeroLabel : value === null ? '' : amountText(value, this.currency, locale)}</span> <span class="tail" part="currency suffix">${tail}</span></span>
        <span class="alt" part="alt" ?hidden=${alt === null || free}>≈ ${alt === null ? '' : amountText(alt, this.altCurrency, locale)} ${[this.altCurrency, this.altSuffix].filter(Boolean).join(' ')}</span>
      </span>`;
    }
  }

  define(IswcPrice, 'IswcPrice');
})();
