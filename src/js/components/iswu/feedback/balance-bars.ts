// @contexto INDICE.md · src/js/components/iswu/feedback/balance-bars.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type BalanceItem } from './schemas.ts';
import { readBalance, signed, widths } from './utils/balance.js';
import css from 'iswc:css';

/**
 * `<iswc-balance-bars>` — saldos a los dos lados del cero: a la izquierda lo negativo y a la derecha lo positivo.
 *
 *   bars.items = [{ key: 'a', label: 'Norte', value: 99700 }, { key: 'b', label: 'Costa', value: -99700 }];
 *   bars.current = 'a';
 *
 * No sabe de dinero ni de quién es cada fila: las palabras de cada lado las pone quien la usa.
 *
 * CSS parts: base, head, row, name, track, bar, value.
 */
(() => {
  class IswcBalanceBars extends IswcReactive {
    static override tag = 'iswc-balance-bars';
    static override css = css;

    /** Las filas: `{ key, label, value }[]`. Se pintan en el orden en que llegan. */
    @prop({ type: 'json', reflect: false }) accessor items: unknown[] = [];
    /** La clave de la fila que se destaca. */
    @prop() accessor current = '';
    /** Qué significa estar a la izquierda del cero. */
    @prop({ attr: 'negative-label' }) accessor negativeLabel = '';
    /** Qué significa estar a la derecha del cero. */
    @prop({ attr: 'positive-label' }) accessor positiveLabel = '';
    /** El nombre de la lista para el lector de pantalla. */
    @prop() accessor label = '';

    #row(item: BalanceItem, width: number): Resultado {
      const side = item.value > 0 ? 'positive' : item.value < 0 ? 'negative' : 'zero';
      const meaning = side === 'positive' ? this.positiveLabel : side === 'negative' ? this.negativeLabel : '';
      const text = signed(item.value, this.lang || document.documentElement.lang || 'es');
      return html`<li class="row" part="row" data-key=${item.key} data-side=${side} aria-current=${item.key === this.current ? 'true' : null}>
        <span class="name" part="name">${item.label || item.key}</span>
        <span class="track" part="track" aria-hidden="true"><span class="bar" part="bar" style=${`--_w:${(width * 50).toFixed(2)}%`}></span></span>
        <span class="value" part="value">${text}<span class="solo-lector">${meaning ? `, ${meaning}` : ''}</span></span>
      </li>`;
    }

    override render(): Resultado {
      const items = readBalance(this.items);
      const sizes = widths(items);
      const head = !!(this.negativeLabel || this.positiveLabel);
      return html`<div class="base" part="base">
        <div class="head" part="head" aria-hidden="true" ?hidden=${!head}><span></span><span class="sides"><span>${this.negativeLabel}</span><span>${this.positiveLabel}</span></span><span></span></div>
        <ul aria-label=${this.label || null}>${repetir(items, (i) => i.key, (i) => this.#row(i, sizes[items.indexOf(i)] ?? 0))}</ul>
      </div>`;
    }
  }

  define(IswcBalanceBars, 'IswcBalanceBars');
})();
