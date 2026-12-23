// @contexto INDICE.md · src/js/components/iswu/forms/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcFormControl } from '@jeff-aporta/iswc-base/core/iswc-form-control.min.mjs';
import { prop } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { html } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type ColorRangeEventos } from './schemas.ts';
import css from 'iswc:css';

/**
 * `<iswc-color-range>` — rango lineal cuya superficie muestra el color resultante en cada punto (0 = el color original).
 * Es genérico: no sabe de paletas; el color de cada punto lo pone quien lo usa, con `from`/`to` o con un `track` propio.
 *
 * Atributos
 *   value        número dentro del rango (default 0)
 *   min, max     rango (default -100 y 100)
 *   step         paso (default 1)
 *   shift-step   paso con Shift y PageUp/PageDown (default 10)
 *   from, to     colores CSS de los dos extremos (la superficie es el degradado entre ambos)
 *   track        fondo CSS de la superficie; gana sobre `from`/`to`
 *   invert       el sentido se invierte (el valor menor queda a la derecha; también el degradado y las flechas)
 *   label        nombre accesible
 *   name, disabled, readonly, required   (de formulario)
 *
 * Parts: range, track, thumb
 * Custom states: dragging, disabled, readonly, inverted
 * Eventos: iswc-input (durante el arrastre o la tecla), iswc-change (al confirmar)
 */
(() => {
  const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));

  class IswcColorRange extends IswcFormControl {
    static override tag = 'iswc-color-range';
    declare static events: ColorRangeEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    @prop({ type: 'num', attr: 'value', reflect: false }) accessor value = 0;
    @prop({ type: 'num' }) accessor min = -100;
    @prop({ type: 'num' }) accessor max = 100;
    @prop({ type: 'num' }) accessor step = 1;
    @prop({ type: 'num', attr: 'shift-step' }) accessor shiftStep = 10;
    @prop({ vacio: true }) accessor from = '';
    @prop({ vacio: true }) accessor to = '';
    @prop({ vacio: true }) accessor track = '';
    @prop({ type: 'bool' }) accessor invert = false;
    @prop({ vacio: true }) accessor label = '';

    #inicial = 0;
    #arrastrando = false;
    #antes = 0;

    override onConnected(): void {
      this.#inicial = this.value;
    }

    /** Posición 0..1 del mango a lo largo de la superficie (ya con `invert`). */
    get posicion(): number {
      const ancho = this.max - this.min;
      const f = ancho === 0 ? 0 : clamp((this.value - this.min) / ancho, 0, 1);
      return this.invert ? 1 - f : f;
    }

    #fondo(): string {
      if (this.track) return this.track;
      if (this.from && this.to) return `linear-gradient(${this.invert ? 'to left' : 'to right'}, ${this.from}, ${this.to})`;
      return '';
    }

    override render(): Resultado | null {
      const bloqueado = this.inhabilitado || this.readonly;
      return html`
        <div
          class="range"
          part="range"
          role="slider"
          tabindex=${bloqueado ? '-1' : '0'}
          aria-label=${this.label || 'Rango'}
          aria-valuemin=${String(this.min)}
          aria-valuemax=${String(this.max)}
          aria-valuenow=${String(this.value)}
          aria-orientation="horizontal"
          aria-disabled=${this.inhabilitado ? 'true' : 'false'}
          aria-readonly=${this.readonly ? 'true' : 'false'}
          style=${`--iswc-color-range-pos:${this.posicion * 100}%;`}
          @pointerdown=${this.#onPointerDown}
          @pointermove=${this.#onPointerMove}
          @pointerup=${this.#onPointerUp}
          @pointercancel=${this.#onPointerUp}
          @keydown=${this.#onKeyDown}
        >
          <span class="track" part="track" style=${this.#fondo() ? `background:${this.#fondo()};` : ''}></span>
          <span class="thumb" part="thumb"></span>
        </div>`;
    }

    override actualizado(): void {
      super.actualizado();
      this.estado('dragging', this.#arrastrando);
      this.estado('inverted', this.invert);
    }

    override valorFormulario(): string | null {
      return String(this.value);
    }

    override restablecer(): void {
      this.value = this.#inicial;
    }

    /** Pone un valor (acotado y ajustado al paso) y avisa; `confirmar` además emite `iswc-change`. */
    fijar(v: number, confirmar: boolean): void {
      const paso = this.step > 0 ? this.step : 1;
      const ajustado = Math.round((v - this.min) / paso) * paso + this.min;
      const nuevo = Number(clamp(ajustado, this.min, this.max).toFixed(6));
      if (nuevo !== this.value) {
        this.value = nuevo;
        this.cambioDelUsuario('input', { value: nuevo });
      }
      if (confirmar) this.cambioDelUsuario('change', { value: this.value });
    }

    #desdePuntero(e: PointerEvent): number {
      const caja = this.shadowRoot!.querySelector<HTMLElement>('.range')!.getBoundingClientRect();
      let f = caja.width ? (e.clientX - caja.left) / caja.width : 0;
      f = clamp(f, 0, 1);
      if (this.invert) f = 1 - f;
      return this.min + f * (this.max - this.min);
    }

    #onPointerDown = (e: PointerEvent): void => {
      if (this.inhabilitado || this.readonly) return;
      this.#arrastrando = true;
      this.#antes = this.value;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      this.fijar(this.#desdePuntero(e), false);
      this.solicitarRender();
      e.preventDefault();
    };

    #onPointerMove = (e: PointerEvent): void => {
      if (!this.#arrastrando) return;
      this.fijar(this.#desdePuntero(e), false);
    };

    #onPointerUp = (): void => {
      if (!this.#arrastrando) return;
      this.#arrastrando = false;
      this.solicitarRender();
      if (this.value !== this.#antes) this.cambioDelUsuario('change', { value: this.value });
    };

    #onKeyDown = (e: KeyboardEvent): void => {
      if (this.inhabilitado || this.readonly) return;
      const paso = e.shiftKey ? this.shiftStep : this.step;
      const signo = this.invert ? -1 : 1;
      let v: number | null = null;
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowUp':
          v = this.value + signo * paso;
          break;
        case 'ArrowLeft':
        case 'ArrowDown':
          v = this.value - signo * paso;
          break;
        case 'PageUp':
          v = this.value + signo * this.shiftStep;
          break;
        case 'PageDown':
          v = this.value - signo * this.shiftStep;
          break;
        case 'Home':
          v = this.min;
          break;
        case 'End':
          v = this.max;
          break;
        default:
          return;
      }
      e.preventDefault();
      this.fijar(v, true);
    };
  }

  define(IswcColorRange);
})();
