// @contexto INDICE.md · src/js/components/checkout/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import { analizarImporte, formatoMoneda } from '../forms/utils/money.js';
import {
  PORCENTAJES_PROPINA,
  calcularResumen,
  estadoDesdeFila,
  filaDesdeEstado,
  limitarDescuento,
  metodoDeId,
  normalizarMetodos,
  normalizarMetodoId,
} from './utils/checkout.js';
import type { AccionCobro, CheckoutSheetEventos, MetodoPago, ResumenCobro } from './schemas/checkout-sheet.schemas.js';
import css from 'iswc:css';

/**
 * `<iswc-checkout-sheet>` — la hoja de cobro: la forma de pago, el descuento, la propina y el resumen
 * (el consumo, el descuento, la propina y el total). Al cobrar avisa con `iswc-checkout-pay`.
 *
 * Es un Web Component vanilla con Shadow DOM. El consumo llega por la propiedad `consumo` (o por el
 * atributo `consumo`); las formas de pago llegan por la propiedad `metodos` (si no, son las de siempre:
 * efectivo, tarjeta y transferencia). El estado (la forma de pago, el descuento y la propina) se guarda
 * en la base de datos del navegador (motor de DER, por CDN con el SHA pinado), para que la hoja vuelva
 * como estaba.
 *
 *   <iswc-checkout-sheet base="iswc-demo-checkout" consumo="125000" currency="COP" decimals="0"></iswc-checkout-sheet>
 *   <script>
 *     const hoja = document.querySelector('iswc-checkout-sheet');
 *     hoja.addEventListener('iswc-checkout-pay', (e) => console.log('a cobrar', e.detail.total));
 *   </script>
 *
 * Atributos
 *   consumo              el consumo que se cobra (por defecto 0).
 *   currency             la moneda de los importes (por defecto 'USD').
 *   decimals             los decimales del importe (por defecto 2).
 *   metodos              las formas de pago, en JSON (si no, son las de siempre).
 *   metodo               el identificador de la forma de pago elegida.
 *   descuento            el descuento aplicado (un importe).
 *   propina              la propina por importe.
 *   propina-porcentaje   la propina por porcentaje (cero si la propina es un importe).
 *   base                 la base de datos del navegador donde se guarda el estado (vacío = no se guarda).
 *   read-only            solo lectura: no se puede cobrar ni cambiar nada.
 *   pay-label            el texto del botón de cobrar (si no, el del componente).
 *
 * Propiedades
 *   resumen           ResumenCobro — el consumo, el descuento, la propina y el total.
 *   total             number — lo que hay que cobrar.
 *   metodosDisponibles MetodoPago[] — las formas de pago de la lista.
 *   metodoActual      MetodoPago | null — la forma de pago elegida.
 *
 * Slots
 *   footer   lo que se pinta debajo del botón de cobrar.
 *
 * Eventos
 *   iswc-checkout-pay     detail: { consumo, descuento, propina, total, base, currency, metodo, metodoNombre }
 *   iswc-checkout-change  detail: { accion, resumen, metodo }
 *
 * CSS parts: base, metodos, metodo, metodo-radio, metodo-nombre, descuento, descuento-campo, aplicar,
 *            quitar, propina, propina-select, propina-campo, resumen, resumen-consumo, resumen-descuento,
 *            resumen-propina, resumen-total, pagar, footer
 * Custom states: discounted (hay descuento), tipped (hay propina), zero (el consumo es cero)
 */
(() => {
  registrarTerminos('es', {
    formaDePago: 'Forma de pago',
    descuento: 'Descuento',
    propina: 'Propina',
    consumo: 'Consumo',
    total: 'Total',
    aplicar: 'Aplicar',
    quitarDescuento: 'Quitar el descuento',
    pagar: 'Pagar',
    propinaPersonalizada: 'A medida',
    propinaPorcentaje: (pct: number) => `${pct} %`,
    descuentoDe: 'El descuento (un importe)',
    propinaDe: 'La propina (un importe)',
    resumen: 'Resumen del cobro',
  });

  /** El motor de DER se pide por el alias del import map (`@der/navegador`): la página lo resuelve por CDN. */
  const ESPECIFICADOR_DER = '@der/navegador';

  /** La entidad del estado del cobro (la misma que siembra la página de prueba). */
  const ENTIDAD_COBROS = {
    plural: 'cobros',
    singular: 'cobro',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        metodo: { type: 'string', length: 40 },
        descuento: { type: 'float' },
        propina: { type: 'float' },
        propinaPorcentaje: { type: 'float' },
      },
    },
  };

  /** Lo mínimo del motor de DER que usa esta pieza (el motor de navegador). */
  type Motor = {
    abrir(): Promise<void>;
    listar(plural: string): Promise<Record<string, unknown>[]>;
    insertar(plural: string, fila: Record<string, unknown>): Promise<Record<string, unknown>>;
    actualizar(plural: string, id: string, cambios: Record<string, unknown>): Promise<Record<string, unknown> | null>;
  };

  class IswcCheckoutSheet extends IswcReactive {
    static override tag = 'iswc-checkout-sheet';
    declare static events: CheckoutSheetEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** El consumo que se cobra (la base de todo). */
    @prop({ type: 'num' }) accessor consumo = 0;

    /** La moneda de los importes. */
    @prop() accessor currency = 'USD';

    /** Los decimales del importe. */
    @prop({ type: 'num' }) accessor decimals = 2;

    /** Las formas de pago (si la lista está vacía, son las de siempre). */
    @prop({ type: 'json', reflect: false }) accessor metodos: MetodoPago[] = [];

    /** El identificador de la forma de pago elegida. */
    @prop() accessor metodo = '';

    /** El descuento aplicado (un importe). */
    @prop({ type: 'num' }) accessor descuento = 0;

    /** La propina por importe (se usa si no hay porcentaje). */
    @prop({ type: 'num' }) accessor propina = 0;

    /** La propina por porcentaje (cero si la propina es un importe). */
    @prop({ type: 'num' }) accessor propinaPorcentaje = 0;

    /** La base de datos del navegador donde se guarda el estado (vacío = no se guarda). */
    @prop({ vacio: true }) accessor base = 'iswc-checkout-sheet';

    /** Solo lectura: no se puede cobrar ni cambiar nada. */
    @prop({ type: 'bool' }) accessor readOnly = false;

    /** El texto del botón de cobrar (si no, el del componente). */
    @prop() accessor payLabel = '';

    /** Lo que se ha escrito en el campo del descuento (aún sin aplicar). */
    #descuentoTexto = '';

    /** Lo que se ha escrito en el campo de la propina (aún sin aplicar). */
    #propinaTexto = '';

    #motor: Motor | null = null;

    /** Si el estado vino de la base de datos (entonces la base manda sobre la semilla). */
    #desdeBase = false;

    override onConnected(): void {
      void this.#arrancar();
    }

    override onDisconnected(): void {
      this.#motor = null;
    }

    override actualizado(): void {
      const resumen = this.resumen;
      this.estado('discounted', resumen.descuento > 0);
      this.estado('tipped', resumen.propina > 0);
      this.estado('zero', resumen.consumo <= 0);
    }

    /** Si el consumo baja, el descuento no puede quedar por encima: se acota. */
    @watch('consumo') alCambiarConsumo(): void {
      const acotado = limitarDescuento(this.consumo, this.descuento);
      if (acotado !== this.descuento) this.descuento = acotado;
    }

    // ---- API pública ------------------------------------------------------

    /** El resumen del cobro (el consumo, el descuento, la propina y el total). */
    get resumen(): ResumenCobro {
      return calcularResumen({
        consumo: this.consumo,
        descuento: this.descuento,
        propina: this.propina,
        propinaPorcentaje: this.propinaPorcentaje,
        currency: this.currency,
      });
    }

    /** Lo que hay que cobrar. */
    get total(): number {
      return this.resumen.total;
    }

    /** Las formas de pago de la lista (las de siempre, si la lista está vacía). */
    get metodosDisponibles(): MetodoPago[] {
      return normalizarMetodos(this.metodos);
    }

    /** La forma de pago elegida (la primera de la lista, si la elegida no está). */
    get metodoActual(): MetodoPago | null {
      return metodoDeId(this.metodosDisponibles, normalizarMetodoId(this.metodosDisponibles, this.metodo));
    }

    /** Elige la forma de pago (la que no está en la lista no cambia nada). */
    setMetodo(id: string): void {
      if (this.readOnly) return;
      const elegido = normalizarMetodoId(this.metodosDisponibles, id);
      if (!elegido || elegido === this.metodo) return;
      this.metodo = elegido;
      void this.#guardar();
      this.#emitirCambio('metodo');
    }

    /** Aplica un descuento (un importe; nunca mayor que el consumo). */
    aplicarDescuento(monto: number): void {
      if (this.readOnly) return;
      const acotado = limitarDescuento(this.consumo, Number(monto));
      if (acotado === this.descuento) return;
      this.descuento = acotado;
      void this.#guardar();
      this.#emitirCambio('descuento');
    }

    /** Quita el descuento. */
    quitarDescuento(): void {
      if (this.readOnly) return;
      if (this.descuento <= 0) return;
      this.descuento = 0;
      void this.#guardar();
      this.#emitirCambio('descuento');
    }

    /** Pone la propina por importe (la porcentaje se quita). */
    setPropina(monto: number): void {
      if (this.readOnly) return;
      const valor = Math.min(Math.max(0, Number(monto) || 0), this.resumen.base);
      if (valor === this.propina && this.propinaPorcentaje === 0) return;
      this.propina = valor;
      this.propinaPorcentaje = 0;
      void this.#guardar();
      this.#emitirCambio('propina');
    }

    /** Pone la propina por porcentaje (cero deja la propina a medida, sin importe). */
    setPropinaPorcentaje(porcentaje: number): void {
      if (this.readOnly) return;
      const pct = Math.max(0, Number(porcentaje) || 0);
      if (pct === this.propinaPorcentaje) return;
      this.propinaPorcentaje = pct;
      this.propina = pct > 0
        ? calcularResumen({ consumo: this.consumo, descuento: this.descuento, propinaPorcentaje: pct }).propina
        : 0;
      void this.#guardar();
      this.#emitirCambio('propina');
    }

    /** Cobra: avisa con `iswc-checkout-pay` (si no hay consumo, no cobra). */
    pagar(): boolean {
      if (this.readOnly) return false;
      const resumen = this.resumen;
      if (resumen.consumo <= 0) return false;
      const metodo = this.metodoActual;
      this.emit('iswc-checkout-pay', {
        ...resumen,
        metodo: metodo?.id ?? '',
        metodoNombre: metodo?.nombre ?? '',
      });
      this.#emitirCambio('pago');
      return true;
    }

    // ---- vista ------------------------------------------------------------

    override render(): Resultado | null {
      const resumen = this.resumen;
      const metodos = this.metodosDisponibles;
      const elegido = normalizarMetodoId(metodos, this.metodo);
      const porcentaje = this.propinaPorcentaje;
      return html`
        <div class="base" part="base">
          <fieldset class="metodos" part="metodos">
            <legend class="leyenda">${this.t('formaDePago')}</legend>
            ${repetir(metodos, (m: MetodoPago) => m.id, (m: MetodoPago) => this.#plantillaMetodo(m, m.id === elegido))}
          </fieldset>

          <div class="descuento" part="descuento">
            <label class="etiqueta" for="descuento-campo">${this.t('descuento')}</label>
            <input
              id="descuento-campo"
              class="campo descuento-campo"
              part="descuento-campo"
              type="text"
              inputmode="decimal"
              .value=${this.#descuentoTexto || (this.descuento > 0 ? String(this.descuento) : '')}
              ?readonly=${this.readOnly}
              aria-label=${this.t('descuentoDe')}
              @input=${(e: Event) => this.#textoDescuento(e)}
            >
            <button
              class="boton"
              part="aplicar"
              type="button"
              ?disabled=${this.readOnly}
              @click=${this.#aplicarDescuento}
            >${this.t('aplicar')}</button>
            <button
              class="boton boton-quitar"
              part="quitar"
              type="button"
              ?disabled=${this.readOnly || this.descuento <= 0}
              @click=${this.#quitarDescuento}
            >${this.t('quitarDescuento')}</button>
          </div>

          <div class="propina" part="propina">
            <label class="etiqueta" for="propina-select">${this.t('propina')}</label>
            <select
              id="propina-select"
              class="campo propina-select"
              part="propina-select"
              ?disabled=${this.readOnly}
              aria-label=${this.t('propina')}
              @change=${this.#cambiarPorcentaje}
            >
              ${repetir(PORCENTAJES_PROPINA, (pct: number) => pct, (pct: number) => this.#plantillaPorcentaje(pct, pct === porcentaje))}
            </select>
            <input
              id="propina-campo"
              class="campo propina-campo"
              part="propina-campo"
              type="text"
              inputmode="decimal"
              .value=${this.#propinaTexto || (this.propina > 0 ? String(this.propina) : '')}
              ?readonly=${this.readOnly || porcentaje > 0}
              aria-label=${this.t('propinaDe')}
              @change=${(e: Event) => this.#textoPropina(e)}
            >
          </div>

          <div class="resumen" part="resumen" role="status" aria-live="polite" aria-label=${this.t('resumen')}>
            <dl class="resumen-lista">
              <div class="fila" part="resumen-consumo">
                <dt class="fila-etiqueta">${this.t('consumo')}</dt>
                <dd class="fila-valor">${this.#importe(resumen.consumo)}</dd>
              </div>
              <div class="fila" part="resumen-descuento" ?hidden=${resumen.descuento <= 0}>
                <dt class="fila-etiqueta">${this.t('descuento')}</dt>
                <dd class="fila-valor">-${this.#importe(resumen.descuento)}</dd>
              </div>
              <div class="fila" part="resumen-propina" ?hidden=${resumen.propina <= 0}>
                <dt class="fila-etiqueta">${this.t('propina')}</dt>
                <dd class="fila-valor">${this.#importe(resumen.propina)}</dd>
              </div>
              <div class="fila fila-final" part="resumen-total">
                <dt class="fila-etiqueta">${this.t('total')}</dt>
                <dd class="fila-valor">${this.#importe(resumen.total)}</dd>
              </div>
            </dl>
          </div>

          <div class="acciones" part="footer">
            <button
              class="boton boton-pagar"
              part="pagar"
              type="button"
              ?disabled=${this.readOnly || resumen.consumo <= 0}
              @click=${this.#pagar}
            >${this.payLabel || this.t('pagar')}</button>
            <slot name="footer"></slot>
          </div>
        </div>`;
    }

    // ---- privados ---------------------------------------------------------

    /** La fila de una forma de pago (un radio con su nombre). */
    #plantillaMetodo(metodo: MetodoPago, elegido: boolean): Resultado {
      return html`
        <label class="metodo" part="metodo">
          <input
            class="metodo-radio"
            part="metodo-radio"
            type="radio"
            name="iswc-checkout-metodo"
            value=${metodo.id}
            .checked=${elegido}
            ?disabled=${this.readOnly}
            @change=${() => this.setMetodo(metodo.id)}
          >
          <span class="metodo-nombre" part="metodo-nombre">${metodo.nombre}</span>
          ${metodo.nota ? html`<span class="metodo-nota">${metodo.nota}</span>` : ''}
        </label>`;
    }

    /** La opción de un porcentaje de propina. */
    #plantillaPorcentaje(pct: number, elegido: boolean): Resultado {
      const texto = pct > 0 ? this.t('propinaPorcentaje', pct) : this.t('propinaPersonalizada');
      return html`<option value=${String(pct)} ?selected=${elegido}>${texto}</option>`;
    }

    /** El importe con su moneda. */
    #importe(valor: number): string {
      return formatoMoneda(valor, this.currency, this.locale, this.decimals);
    }

    /** Lo que se escribe en el campo del descuento (aún sin aplicar). */
    #textoDescuento(e: Event): void {
      const campo = e.target as HTMLInputElement | null;
      this.#descuentoTexto = campo?.value ?? '';
    }

    /** Lo que se escribe en el campo de la propina (se aplica al salir del campo). */
    #textoPropina(e: Event): void {
      const campo = e.target as HTMLInputElement | null;
      const analisis = analizarImporte(campo?.value ?? '', this.decimals);
      this.#propinaTexto = analisis.texto;
      this.setPropina(analisis.valor);
    }

    /** El porcentaje de propina que se elige en la lista. */
    #cambiarPorcentaje(e: Event): void {
      const campo = e.target as HTMLSelectElement | null;
      this.setPropinaPorcentaje(Number(campo?.value ?? 0));
    }

    /** Aplica el descuento escrito en el campo. */
    #aplicarDescuento = (): void => {
      const analisis = analizarImporte(this.#descuentoTexto, this.decimals);
      this.#descuentoTexto = analisis.texto;
      this.aplicarDescuento(analisis.valor);
    };

    /** Quita el descuento. */
    #quitarDescuento = (): void => {
      this.#descuentoTexto = '';
      this.quitarDescuento();
    };

    /** Cobra (el botón). */
    #pagar = (): void => {
      this.pagar();
    };

    /** Avisa de que el cobro cambió. */
    #emitirCambio(accion: AccionCobro): void {
      this.emit('iswc-checkout-change', {
        accion,
        resumen: this.resumen,
        metodo: this.metodoActual?.id ?? '',
      });
    }

    // ---- los datos --------------------------------------------------------

    /** Arranca: lee el estado de la base de datos del navegador (si lo hay, manda sobre la semilla). */
    async #arrancar(): Promise<void> {
      const motor = await this.#abrirMotor();
      this.#motor = motor;
      if (!motor) {
        this.solicitarRender();
        this.#emitirCambio('carga');
        return;
      }
      const filas = await motor.listar(ENTIDAD_COBROS.plural);
      const fila = filas.find((item) => String(item['id'] ?? '') === 'estado');
      if (fila) {
        const estado = estadoDesdeFila(fila);
        this.#desdeBase = true;
        this.#aplicarEstado(estado);
      }
      this.solicitarRender();
      this.#emitirCambio('carga');
    }

    /** Pone el estado que venía de la base de datos (lo que el anfitrión puso manda). */
    #aplicarEstado(estado: { metodo: string; descuento: number; propina: number; propinaPorcentaje: number }): void {
      const metodos = this.metodosDisponibles;
      if (!this.hasAttribute('metodo') && estado.metodo) this.metodo = normalizarMetodoId(metodos, estado.metodo);
      if (!this.hasAttribute('descuento') && estado.descuento > 0) this.descuento = limitarDescuento(this.consumo, estado.descuento);
      if (!this.hasAttribute('propina') && estado.propina > 0) this.propina = estado.propina;
      if (!this.hasAttribute('propina-porcentaje') && estado.propinaPorcentaje > 0) this.propinaPorcentaje = estado.propinaPorcentaje;
    }

    /** Abre el motor de DER (si la página no lo trae, la hoja sigue en memoria). */
    async #abrirMotor(): Promise<Motor | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(ESPECIFICADOR_DER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTIDAD_COBROS] });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }

    /** Guarda el estado (la forma de pago, el descuento y la propina) en la base de datos del navegador. */
    async #guardar(): Promise<void> {
      const motor = this.#motor;
      if (!motor) return;
      const fila = filaDesdeEstado({
        metodo: this.metodoActual?.id ?? this.metodo,
        descuento: this.descuento,
        propina: this.propina,
        propinaPorcentaje: this.propinaPorcentaje,
      });
      try {
        const guardado = await motor.actualizar(ENTIDAD_COBROS.plural, 'estado', fila);
        if (!guardado) await motor.insertar(ENTIDAD_COBROS.plural, fila);
      } catch {
        /* el motor puede estar cerrado: el estado sigue en memoria */
      }
    }
  }

  define(IswcCheckoutSheet);
})();
