// @contexto INDICE.md · src/js/components/checkout/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type ActionCharge, type CheckoutSheetEvents, type MethodPayment, type SummaryCharge } from './schemas.ts';
import { formatCurrency } from '../forms/utils/money.js';
import {
  calculateSummary,
  fromRowState,
  rowFromState,
  limitDiscount,
  IdMethod,
  normalizeMethods,
  normalizeMethodId,
} from './utils/checkout.js';
import css from 'iswc:css';

/**
 * `<iswc-checkout-sheet>` — la hoja de cobro: la forma de pago, el descuento, la propina y el resumen
 * (el consumo, el descuento, la propina y el total). Al cobrar avisa con `iswc-checkout-pay`.
 *
 * Es un Web Component vanilla con Shadow DOM. El consumo llega por la propiedad `consumo` (o por el
 * atributo `consumo`); las formas de pago llegan por la propiedad `metodos` (si no, son las de siempre:
 * efectivo, tarjeta y transferencia). El descuento se escribe en un `<iswc-money-input>` y la propina se
 * elige en un `<iswc-tips-input>` (los dos del catálogo: aquí no se reimplementa ninguno). El estado (la
 * forma de pago, el descuento y la propina) se guarda en la base de datos del navegador (motor de DER, por
 * CDN con el SHA pinado), para que la hoja vuelva como estaba.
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
 *   resumen            ResumenCobro — el consumo, el descuento, la propina y el total.
 *   total              number — lo que hay que cobrar.
 *   metodosDisponibles MetodoPago[] — las formas de pago de la lista.
 *   metodoActual       MetodoPago | null — la forma de pago elegida.
 *
 * Slots
 *   footer   lo que se pinta al lado del botón de cobrar.
 *
 * Eventos
 *   iswc-checkout-pay     detail: { consumo, descuento, propina, total, base, currency, metodo, metodoNombre }
 *   iswc-checkout-change  detail: { accion, resumen, metodo }
 *
 * CSS parts: base, metodos, metodo, metodo-radio, metodo-nombre, descuento, descuento-campo, quitar,
 *            propina, propina-campo, resumen, resumen-consumo, resumen-descuento, resumen-propina,
 *            resumen-total, pagar, footer
 * Custom states: discounted (hay descuento), tipped (hay propina), zero (el consumo es cero)
 */
(() => {
  registrarTerminos('es', {
    formaDePago: 'Forma de pago',
    descuento: 'Descuento',
    propina: 'Propina',
    consumo: 'Consumo',
    total: 'Total',
    quitarDescuento: 'Quitar el descuento',
    pagar: 'Pagar',
    resumen: 'Resumen del cobro',
  });

  /** El motor de DER se pide por el alias del import map (`@der/navegador`): la página lo resuelve por CDN. */
  const SPECIFIER_DER = '@der/navegador';

  /** La entidad del estado del cobro (la misma que siembra la página de prueba). */
  const ENTITY_CHARGES = {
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
type Engine = { abrir(): Promise<void>; listar(plural: string): Promise<Record<string, unknown>[]>; insertar(plural: string, fila: Record<string, unknown>): Promise<Record<string, unknown>>; actualizar(plural: string, id: string, cambios: Record<string, unknown>): Promise<Record<string, unknown> | null>; };

  /** El detalle del aviso del campo de importe (`<iswc-money-input>`). */
  type DetailAmount = { value: number };

  /** El detalle del aviso del campo de propina (`<iswc-tips-input>`). */
  type DetailTip = { mode: 'percent' | 'amount'; percent: number; amount: number };

  class IswcCheckoutSheet extends IswcReactive {
    static override tag = 'iswc-checkout-sheet';
    declare static events: CheckoutSheetEvents;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
    /** Los campos del catálogo que usa (los pide al loader al conectar). */
    static override deps = ['iswc-money-input', 'iswc-tips-input'];

    /** El consumo que se cobra (la base de todo). */
    @prop({ type: 'num' }) accessor consumo = 0;

    /** La moneda de los importes. */
    @prop() accessor currency = 'USD';

    /** Los decimales del importe. */
    @prop({ type: 'num' }) accessor decimals = 2;

    /** Las formas de pago (si la lista está vacía, son las de siempre). */
    @prop({ type: 'json', reflect: false }) accessor metodos: MethodPayment[] = [];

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

    /** El último cambio vino del campo de importe (no hay que volver a escribirle el valor). */
    #ecoDiscount = false;

    /** El último cambio vino del campo de propina (no hay que volver a escribirle el valor). */
    #ecoTip = false;

    #motor: Engine | null = null;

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
      this.#sincronizarCampos();
    }

    /** Si el consumo baja, el descuento no puede quedar por encima: se acota. */
    @watch('consumo') onChangeConsumption(): void {
      const acotado = limitDiscount(this.consumo, this.descuento);
      if (acotado !== this.descuento) this.descuento = acotado;
    }

    // ---- API pública ------------------------------------------------------

    /** El resumen del cobro (el consumo, el descuento, la propina y el total). */
    get resumen(): SummaryCharge {
      return calculateSummary({
        consumo: this.consumo,
        descuento: this.descuento,
        propina: this.propina,
        propinaPorcentaje: this.propinaPorcentaje,
        currency: this.currency,
        decimals: this.decimals,
      });
    }

    /** Lo que hay que cobrar. */
    get total(): number {
      return this.resumen.total;
    }

    /** Las formas de pago de la lista (las de siempre, si la lista está vacía). */
    get methodsAvailable(): MethodPayment[] {
      return normalizeMethods(this.metodos);
    }

    /** La forma de pago elegida (la primera de la lista, si la elegida no está). */
    get methodCurrent(): MethodPayment | null {
      return IdMethod(this.methodsAvailable, normalizeMethodId(this.methodsAvailable, this.metodo));
    }

    /** Elige la forma de pago (la que no está en la lista no cambia nada). */
    /**
     * @deprecated Renombrado a `setMethod` (migración de idioma, 11-dic-2026).
     * Se retira tras la Ola 6: no usar en código nuevo.
     */
    get setMethod(): typeof this.setMethod {
      return this.setMethod.bind(this);
    }

    /**
     * @deprecated Renombrado a `setMethod` (migración de idioma, 11-dic-2026).
     * Se retira tras la Ola 6: no usar en código nuevo.
     */
    get setMetodo(): typeof this.setMethod {
      return this.setMethod.bind(this);
    }

    setMethod(id: string): void {
      if (this.readOnly) return;
      const elegido = normalizeMethodId(this.methodsAvailable, id);
      if (!elegido || elegido === this.metodo) return;
      this.metodo = elegido;
      void this.#guardar();
      this.#emitirCambio('metodo');
    }

    /** Aplica un descuento (un importe; nunca mayor que el consumo). */
    /**
     * @deprecated Renombrado a `applyDiscount` (migración de idioma, 11-dic-2026).
     * Se retira tras la Ola 6: no usar en código nuevo.
     */
    get applyDiscount(): typeof this.applyDiscount {
      return this.applyDiscount.bind(this);
    }

    /**
     * @deprecated Renombrado a `applyDiscount` (migración de idioma, 11-dic-2026).
     * Se retira tras la Ola 6: no usar en código nuevo.
     */
    get aplicarDescuento(): typeof this.applyDiscount {
      return this.applyDiscount.bind(this);
    }

    applyDiscount(monto: number): void {
      if (this.readOnly) return;
      const acotado = limitDiscount(this.consumo, Number(monto));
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
    /**
     * @deprecated Renombrado a `setTip` (migración de idioma, 11-dic-2026).
     * Se retira tras la Ola 6: no usar en código nuevo.
     */
    get setTip(): typeof this.setTip {
      return this.setTip.bind(this);
    }

    /**
     * @deprecated Renombrado a `setTip` (migración de idioma, 11-dic-2026).
     * Se retira tras la Ola 6: no usar en código nuevo.
     */
    get setPropina(): typeof this.setTip {
      return this.setTip.bind(this);
    }

    setTip(monto: number): void {
      if (this.readOnly) return;
      const valor = Math.min(Math.max(0, Number(monto) || 0), this.resumen.base);
      if (valor === this.propina && this.propinaPorcentaje === 0) return;
      this.propina = valor;
      this.propinaPorcentaje = 0;
      void this.#guardar();
      this.#emitirCambio('propina');
    }

    /** Pone la propina por porcentaje (cero deja la propina a medida, sin importe). */
    /**
     * @deprecated Renombrado a `setTipPercentage` (migración de idioma, 11-dic-2026).
     * Se retira tras la Ola 6: no usar en código nuevo.
     */
    get setTipPercentage(): typeof this.setTipPercentage {
      return this.setTipPercentage.bind(this);
    }

    /**
     * @deprecated Renombrado a `setTipPercentage` (migración de idioma, 11-dic-2026).
     * Se retira tras la Ola 6: no usar en código nuevo.
     */
    get setPropinaPorcentaje(): typeof this.setTipPercentage {
      return this.setTipPercentage.bind(this);
    }

    setTipPercentage(porcentaje: number): void {
      if (this.readOnly) return;
      const pct = Math.max(0, Number(porcentaje) || 0);
      if (pct === this.propinaPorcentaje) return;
      this.propinaPorcentaje = pct;
      this.propina = pct > 0
        ? calculateSummary({ consumo: this.consumo, descuento: this.descuento, propinaPorcentaje: pct, decimals: this.decimals }).propina
        : 0;
      void this.#guardar();
      this.#emitirCambio('propina');
    }

    /** Cobra: avisa con `iswc-checkout-pay` (si no hay consumo, no cobra). */
    pagar(): boolean {
      if (this.readOnly) return false;
      const resumen = this.resumen;
      if (resumen.consumo <= 0) return false;
      const metodo = this.methodCurrent;
      this.emit('iswc-checkout-pay', {
        ...resumen,
        metodo: metodo?.id ?? '',
        methodName: metodo?.nombre ?? '',
      });
      this.#emitirCambio('pago');
      return true;
    }

    // ---- vista ------------------------------------------------------------

    override render(): Resultado | null {
      const resumen = this.resumen;
      const metodos = this.methodsAvailable;
      const elegido = normalizeMethodId(metodos, this.metodo);
      return html`
        <div class="base" part="base">
          <fieldset class="metodos" part="metodos">
            <legend class="leyenda">${this.t('formaDePago')}</legend>
            ${repetir(metodos, (m: MethodPayment) => m.id, (m: MethodPayment) => this.#templateMethod(m, m.id === elegido))}
          </fieldset>

          <div class="descuento" part="descuento">
            <iswc-money-input
              class="descuento-campo"
              part="descuento-campo"
              label=${this.t('descuento')}
              currency=${this.currency}
              decimals=${String(this.decimals)}
              ?disabled=${this.readOnly}
              @iswc-money-change=${this.#onChangeDiscount}
            ></iswc-money-input>
            <button
              class="boton boton-quitar"
              part="quitar"
              type="button"
              ?disabled=${this.readOnly || this.descuento <= 0}
              @click=${this.#quitarDescuento}
            >${this.t('quitarDescuento')}</button>
          </div>

          <div class="propina" part="propina">
            <iswc-tips-input
              class="propina-campo"
              part="propina-campo"
              label=${this.t('propina')}
              base=${String(resumen.base)}
              currency=${this.currency}
              decimals=${String(this.decimals)}
              percent="0"
              ?disabled=${this.readOnly}
              @iswc-tips-change=${this.#onChangeTip}
            ></iswc-tips-input>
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
    #templateMethod(metodo: MethodPayment, elegido: boolean): Resultado {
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
            @change=${() => this.setMethod(metodo.id)}
          >
          <span class="metodo-nombre" part="metodo-nombre">${metodo.nombre}</span>
          ${metodo.nota ? html`<span class="metodo-nota">${metodo.nota}</span>` : ''}
        </label>`;
    }

    /** El importe con su moneda. */
    #importe(valor: number): string {
      return formatCurrency(valor, this.currency, this.locale, this.decimals);
    }

    /** Lo que se escribe en el campo del descuento: el descuento se aplica solo. */
    #onChangeDiscount = (e: Event): void => {
      const detalle = (e as CustomEvent<DetailAmount>).detail;
      this.#ecoDiscount = true;
      this.descuento = Math.max(0, Number(detalle?.value ?? 0));
      void this.#guardar();
      this.#emitirCambio('descuento');
    };

    /** Lo que se elige en el campo de la propina: la propina se aplica sola. */
    #onChangeTip = (e: Event): void => {
      const detalle = (e as CustomEvent<DetailTip>).detail;
      this.#ecoTip = true;
      this.propina = Math.max(0, Number(detalle?.amount ?? 0));
      this.propinaPorcentaje = detalle?.mode === 'amount' ? 0 : Math.max(0, Number(detalle?.percent ?? 0));
      void this.#guardar();
      this.#emitirCambio('propina');
    };

    /** Quita el descuento (el botón). */
    #quitarDescuento = (): void => {
      this.quitarDescuento();
    };

    /** Cobra (el botón). */
    #pagar = (): void => {
      this.pagar();
    };

    /**
     * Escribe en los campos del catálogo lo que dice el estado de la hoja (cuando el cambio no vino de
     * ellos). Si el cambio vino del campo, no se le devuelve el valor (para no pelearse con quien escribe).
     */
    #sincronizarCampos(): void {
      if (this.#ecoDiscount) {
        this.#ecoDiscount = false;
      } else {
        const campo = this.shadowRoot?.querySelector('iswc-money-input') as (HTMLElement & { value?: number }) | null;
        if (campo && typeof campo.value === 'number' && campo.value !== this.descuento) campo.value = this.descuento;
      }
      if (this.#ecoTip) {
        this.#ecoTip = false;
        return;
      }
      const campo = this.shadowRoot?.querySelector('iswc-tips-input') as (HTMLElement & { percent?: number; amount?: number }) | null;
      if (!campo) return;
      if (this.propinaPorcentaje > 0) {
        if (campo.percent !== this.propinaPorcentaje) campo.percent = this.propinaPorcentaje;
        return;
      }
      if (this.propina > 0) {
        if (campo.amount !== this.propina) campo.amount = this.propina;
        return;
      }
      if (campo.percent !== 0) campo.percent = 0;
    }

    /** Avisa de que el cobro cambió. */
    #emitirCambio(accion: ActionCharge): void {
      this.emit('iswc-checkout-change', {
        accion,
        resumen: this.resumen,
        metodo: this.methodCurrent?.id ?? '',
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
      const filas = await motor.listar(ENTITY_CHARGES.plural);
      const fila = filas.find((item) => String(item['id'] ?? '') === 'estado');
      if (fila) {
        const estado = fromRowState(fila);
        this.#applyState(estado);
      }
      this.solicitarRender();
      this.#emitirCambio('carga');
    }

    /** Pone el estado que venía de la base de datos (lo que el anfitrión puso manda). */
    #applyState(estado: { metodo: string; descuento: number; propina: number; propinaPorcentaje: number }): void {
      const metodos = this.methodsAvailable;
      if (!this.hasAttribute('metodo') && estado.metodo) this.metodo = normalizeMethodId(metodos, estado.metodo);
      if (!this.hasAttribute('descuento') && estado.descuento > 0) this.descuento = limitDiscount(this.consumo, estado.descuento);
      if (!this.hasAttribute('propina') && estado.propina > 0) this.propina = estado.propina;
      if (!this.hasAttribute('propina-porcentaje') && estado.propinaPorcentaje > 0) this.propinaPorcentaje = estado.propinaPorcentaje;
    }

    /** Abre el motor de DER (si la página no lo trae, la hoja sigue en memoria). */
    async #abrirMotor(): Promise<Engine | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(SPECIFIER_DER)) as { crearMotorNavegador?: (opciones: unknown) => Engine };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTITY_CHARGES] });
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
      const fila = rowFromState({
        metodo: this.methodCurrent?.id ?? this.metodo,
        descuento: this.descuento,
        propina: this.propina,
        propinaPorcentaje: this.propinaPorcentaje,
      });
      try {
        const guardado = await motor.actualizar(ENTITY_CHARGES.plural, 'estado', fila);
        if (!guardado) await motor.insertar(ENTITY_CHARGES.plural, fila);
      } catch {
        /* el motor puede estar cerrado: el estado sigue en memoria */
      }
    }
  }

  define(IswcCheckoutSheet);
})();
