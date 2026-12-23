// @contexto INDICE.md · src/js/components/iswu/forms/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcFormControl } from '@jeff-aporta/iswc-base/core/iswc-form-control.min.mjs';
import { prop } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { html } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type AngleDialEventos } from './schemas.ts';
import css from 'iswc:css';

/**
 * `<iswc-angle-dial>` — spinner polar: un valor dentro de un rango (0 a 360 por defecto, o -180 a 180) que se gira con el
 * puntero (ratón o dedo) o con el teclado. Es genérico: no sabe de paletas; la pista se pinta con el degradado que se le pase.
 *
 * Atributos
 *   value        número dentro del rango (default 0)
 *   min, max     rango (default 0 y 360; con -180 y 180 el cero queda arriba)
 *   step         paso (default 1)
 *   shift-step   paso con Shift (default 15)
 *   track        fondo CSS de la pista, p. ej. `conic-gradient(red, yellow, red)` (sin él, un anillo liso)
 *   invert       el valor crece en sentido antihorario
 *   label        nombre accesible
 *   name, disabled, readonly, required   (de formulario)
 *
 * Teclado: flechas ±step, Shift+flechas ±shift-step, PageUp/PageDown ±shift-step, Home y End.
 *
 * Parts: dial, track, handle, value
 * Custom states: dragging, disabled, readonly
 * Eventos: iswc-input (durante el giro o la tecla), iswc-change (al confirmar)
 */
(() => {
  const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));

  class IswcAngleDial extends IswcFormControl {
    static override tag = 'iswc-angle-dial';
    declare static events: AngleDialEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    @prop({ type: 'num', attr: 'value', reflect: false }) accessor value = 0;
    @prop({ type: 'num' }) accessor min = 0;
    @prop({ type: 'num' }) accessor max = 360;
    @prop({ type: 'num' }) accessor step = 1;
    @prop({ type: 'num', attr: 'shift-step' }) accessor shiftStep = 15;
    @prop({ vacio: true }) accessor track = '';
    @prop({ type: 'bool' }) accessor invert = false;
    @prop({ vacio: true }) accessor label = '';

    #inicial = 0;
    #arrastrando = false;
    #antes = 0;

    override onConnected(): void {
      this.#inicial = this.value;
    }

    /** Fracción 0..1 del valor dentro del rango (el giro que se dibuja es esa fracción de 360°). */
    get fraccion(): number {
      const ancho = this.max - this.min;
      return ancho === 0 ? 0 : clamp((this.value - this.min) / ancho, 0, 1);
    }

    /** Ángulo dibujado en grados horarios desde arriba. */
    get grados(): number {
      const g = this.fraccion * 360;
      return this.invert ? (360 - g) % 360 : g;
    }

    override render(): Resultado | null {
      const bloqueado = this.inhabilitado || this.readonly;
      return html`
        <div
          class="dial"
          part="dial"
          role="slider"
          tabindex=${bloqueado ? '-1' : '0'}
          aria-label=${this.label || 'Ángulo'}
          aria-valuemin=${String(this.min)}
          aria-valuemax=${String(this.max)}
          aria-valuenow=${String(this.value)}
          aria-valuetext=${`${this.value}°`}
          aria-disabled=${this.inhabilitado ? 'true' : 'false'}
          aria-readonly=${this.readonly ? 'true' : 'false'}
          style=${`--iswc-angle-dial-angle:${this.grados}deg;`}
          @pointerdown=${this.#onPointerDown}
          @pointermove=${this.#onPointerMove}
          @pointerup=${this.#onPointerUp}
          @pointercancel=${this.#onPointerUp}
          @keydown=${this.#onKeyDown}
        >
          <span class="track" part="track" style=${this.track ? `background:${this.track};` : ''}></span>
          <span class="handle" part="handle"></span>
          <span class="value" part="value">${this.value}°</span>
        </div>`;
    }

    override actualizado(): void {
      super.actualizado();
      this.estado('dragging', this.#arrastrando);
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
      const caja = this.shadowRoot!.querySelector<HTMLElement>('.dial')!.getBoundingClientRect();
      const dx = e.clientX - (caja.left + caja.width / 2);
      const dy = e.clientY - (caja.top + caja.height / 2);
      let g = (Math.atan2(dx, -dy) * 180) / Math.PI;
      if (g < 0) g += 360;
      if (this.invert) g = (360 - g) % 360;
      return this.min + (g / 360) * (this.max - this.min);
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
      const grande = this.shiftStep;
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
          v = this.value + signo * grande;
          break;
        case 'PageDown':
          v = this.value - signo * grande;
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

  define(IswcAngleDial);
})();
