// @contexto INDICE.md · src/js/components/iswu/actions/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type BatchBarEventos } from './schemas.ts';
import './button.js';
import { botonesDe } from './utils/batch-bar.js';
import css from 'iswc:css';

/**
 * `<iswc-batch-bar>` — la barra de lo elegido en una lista: cuántos, las acciones sobre ellos y soltar. No sabe de la
 * lista: recibe `count` y `actions` y avisa. La selección la lleva `core/seleccion` del kit.
 *
 *   <iswc-batch-bar count="3" actions='[{"id":"borrar","titulo":"Borrar","icono":"mdi:delete"}]'></iswc-batch-bar>
 *
 * CSS parts: base, count, actions, action, release. Custom state: empty.
 */
(() => {
  registrarTerminos('es', {
    batchBarLabel: 'Acciones sobre lo elegido',
    batchBarCount: (n: number) => `${n} ${n === 1 ? 'elegido' : 'elegidos'}`,
    batchBarRelease: 'Soltar la selección',
  });
  registrarTerminos('en', {
    batchBarLabel: 'Actions on selected items',
    batchBarCount: (n: number) => `${n} selected`,
    batchBarRelease: 'Clear selection',
  });

  class IswcBatchBar extends IswcReactive {
    static override tag = 'iswc-batch-bar';
    declare static events: BatchBarEventos;
    static override css = css;
    static override deps = ['iswc-icon'];
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** Cuántos hay elegidos; con 0 la barra no se ve. */
    @prop({ type: 'num' }) accessor count = 0;

    /** Las acciones: `{ id, titulo, icono?, minimo?, maximo? }`. */
    @prop({ type: 'json', reflect: false }) accessor actions: unknown[] = [];

    override onConnected(): void {
      this.addEventListener('keydown', this.#tecla);
    }

    override onDisconnected(): void {
      this.removeEventListener('keydown', this.#tecla);
    }

    override actualizado(): void {
      this.estado('empty', !(this.count > 0));
    }

    render() {
      const n = this.count > 0 ? this.count : 0;
      return html`<div part="base" class="base" role="toolbar" aria-label=${this.t('batchBarLabel')}>
        <span part="count" class="cuantos" aria-live="polite">${n ? this.t('batchBarCount', n) : ''}</span>
        <div part="actions" class="acciones">
          ${repetir(botonesDe(this.actions, n), (b) => b.id, (b) => html`<iswc-button part="action" variant="soft" data-accion=${b.id}
              ?disabled=${b.apagada} @click=${() => this.#accion(b.id, b.apagada)}>
            <iswc-icon icon=${b.icono} ?hidden=${!b.icono} aria-hidden="true"></iswc-icon> ${b.titulo}
          </iswc-button>`)}
          <slot></slot>
        </div>
        <iswc-button part="release" class="soltar" variant="plain" padding="square" aria-label=${this.t('batchBarRelease')} title=${this.t('batchBarRelease')}
            @click=${() => this.#soltar()}><iswc-icon icon="mdi:close" aria-hidden="true"></iswc-icon></iswc-button>
      </div>`;
    }

    #accion(id: string, apagada: boolean): void {
      if (!apagada) this.emit('iswc-batch-action', { id });
    }

    #soltar(): void {
      this.emit('iswc-batch-release');
    }

    /** Escape suelta; las flechas, Inicio y Fin recorren los botones como en una barra de herramientas. */
    #tecla = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.preventDefault();
        this.#soltar();
        return;
      }
      const botones = [
        ...this.shadowRoot!.querySelectorAll<HTMLElement>('.acciones iswc-button:not([disabled])'),
        ...this.querySelectorAll<HTMLElement>(':scope > :not([disabled])'),
        this.shadowRoot!.querySelector<HTMLElement>('.soltar')!,
      ];
      const actual = botones.findIndex((b) => e.composedPath().includes(b));
      if (actual < 0) return;
      const destino = e.key === 'ArrowRight' ? actual + 1 : e.key === 'ArrowLeft' ? actual - 1
        : e.key === 'Home' ? 0 : e.key === 'End' ? botones.length - 1 : null;
      if (destino === null) return;
      e.preventDefault();
      botones[(destino + botones.length) % botones.length]!.focus();
    };
  }

  define(IswcBatchBar);
})();
