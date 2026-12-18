// @contexto INDICE.md · src/components/ventas/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type OrderState, type OrderVoidEvents, type Pago } from './schemas.ts';
import css from 'iswc:css';
import { formatCurrency } from '../forms/utils/money.js';
import {
  RESTART_STATE,
  clearReason,
  reasonValid,
  normalizeState,
  normalizePayments,
  pagoPagado,
  canVoid,
  restartPayments,
  totalPaid,
} from './utils/order-void.js';
import { saveVoid, readVoid } from './utils/order-void-der.js';

/**
 * `<iswc-order-void>` — anula una orden cerrada y reinicia sus pagos: pide un motivo OBLIGATORIO, avisa de
 * lo que va a pasar y deja la orden anulada con sus pagos en pendiente (para volver a cobrarlos).
 *
 * Es un Web Component vanilla con Shadow DOM, sobre el molde reactivo del kit (`IswcReactive`): estados,
 * foco y eventos tipados.
 *
 *   <iswc-order-void orden='{"id":"O-1","estado":"cerrada","total":42000}' pagos='[{"id":"p1","metodo":"tarjeta","monto":42000,"estado":"pagado"}]'></iswc-order-void>
 *
 * Atributos
 *   orden    la orden que se anula, en JSON: `{"id","estado","total"}`.
 *   pagos    los pagos de la orden, en JSON: `[{"id","metodo","monto","estado"}]`.
 *   motivo   el motivo de la anulacion (obligatorio).
 *   base     la base de datos del navegador donde se guarda la anulacion (vacio = no se guarda).
 *   currency la moneda de los importes (por defecto 'USD').
 *   decimals los decimales de los importes (por defecto 2).
 *
 * Propiedades
 *   ordenActual   la orden que se ve ahora (la que pone la app).
 *   pagosActuales los pagos que se ven ahora (los que se reinician al anular).
 *   estadoOrden   el estado de la orden: `abierta`, `cerrada` o `anulada`.
 *   total         el total de la orden.
 *   totalPagado   lo que ya se ha cobrado.
 *   puedeAnular   si la orden se puede anular ahora mismo.
 *   anulada       si la orden ya quedo anulada.
 *
 * Slots
 *   aviso   el texto del aviso (la app).
 *
 * Eventos
 *   iswc-order-void         detail: { orden, motivo, pagos, fecha } — la orden quedo anulada.
 *   iswc-order-void-load    detail: { orden, anulada, motivo, fecha } — se cargo el estado de la anulacion.
 *   iswc-order-void-blocked detail: { orden, reason } — la orden no se pudo anular.
 *
 * CSS parts: base, header, order-id, order-state, total, payments, payment, payment-method, payment-amount,
 *            payment-state, notice, reason, void-button
 * Custom states: anulada, bloqueada, sin-motivo, guardando
 */
(() => {
  registrarTerminos('es', {
    caption: 'Anulación de la orden',
    orderLabel: 'Orden',
    stateLabel: 'Estado',
    stateOpen: 'Abierta',
    stateClosed: 'Cerrada',
    stateVoid: 'Anulada',
    totalLabel: 'Total',
    paidLabel: 'Cobrado',
    paymentsCaption: 'Pagos de la orden',
    methodLabel: 'Forma de pago',
    amountLabel: 'Importe',
    stateOfPayment: 'Estado del pago',
    paymentPaid: 'Pagado',
    paymentPending: 'Pendiente',
    paymentReversed: 'Revertido',
    paymentVoid: 'Anulado',
    reasonLabel: 'Motivo de la anulación',
    reasonHint: 'Obligatorio: por qué se anula la orden',
    reasonError: 'Escribe el motivo de la anulación (cinco caracteres o más).',
    voidButton: 'Anular la orden',
    voidingButton: 'Anulando…',
    voidedButton: 'Orden anulada',
    warning: (motivo: string) => `Al anular la orden sus pagos se reinician (vuelven a pendiente) y no se puede deshacer.${motivo ? ` Motivo: ${motivo}.` : ''}`,
    blockedNotClosed: 'Solo se puede anular una orden cerrada.',
    blockedVoided: 'La orden ya está anulada.',
    blockedNoReason: 'Falta el motivo de la anulación: la orden no se anula.',
    voidedNotice: (fecha: string, motivo: string) => `Orden anulada${fecha ? ` el ${fecha}` : ''}. Motivo: ${motivo}. Los pagos quedan reiniciados (vuelven a pendiente).`,
    noOrder: 'No hay ninguna orden que anular.',
    noPayments: 'La orden no tiene pagos.',
  });

  class IswcOrderVoid extends IswcReactive {
    static override tag = 'iswc-order-void';
    declare static events: OrderVoidEvents;
    static override css = css;
    static override deps = ['iswc-input'];
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** La orden que se anula (la que pone la app). */
    @prop({ type: 'json', reflect: false }) accessor orden: unknown = null;

    /** Los pagos de la orden (los que pone la app). */
    @prop({ type: 'json', reflect: false }) accessor pagos: unknown[] = [];

    /** El motivo de la anulacion (obligatorio). */
    @prop({ reflect: false }) accessor motivo = '';

    /** La base de datos del navegador donde se guarda la anulacion (vacio = no se guarda). */
    @prop({ vacio: true }) accessor base = '';

    /** La moneda de los importes. */
    @prop() accessor currency = 'USD';

    /** Los decimales de los importes. */
    @prop({ type: 'num' }) accessor decimals = 2;

    /** Los pagos que se ven ahora (los que se reinician al anular). */
    @state() accessor paymentsCurrent: Pago[] = [];

    /** Si la orden ya quedo anulada. */
    @state() accessor anulada = false;

    /** El motivo con el que se anulo (el que se guarda). */
    @state() accessor reasonSaved = '';

    /** La fecha de la anulacion (ISO). */
    @state() accessor dateVoid = '';

    /** Si se esta guardando la anulacion. */
    @state() accessor guardando = false;

    /** Si se avisa de que falta el motivo. */
    @state() accessor errorReason = false;

    /** Si ya se leyo el estado de la anulacion de la base de datos. */
    #leido = false;

    override onConnected(): void {
      this.#escuchar();
      void this.#cargar();
    }

    override actualizado(): void {
      this.estado('anulada', this.anulada);
      this.estado('bloqueada', !this.anulada && this.orderState !== 'cerrada');
      this.estado('sin-motivo', this.errorReason);
      this.estado('guardando', this.guardando);
    }

    // ---- API pública --------------------------------------------------------

    /** La orden que se ve ahora (la que pone la app). */
    get orderCurrent(): { id: string; estado: string; total: number } {
      const gross = this.orden && typeof this.orden === 'object' ? (this.orden as Record<string, unknown>) : {};
      const total = Number(gross['total'] ?? 0);
      return {
        id: String(gross['id'] ?? '').trim(),
        estado: String(gross['estado'] ?? '').trim(),
        total: Number.isFinite(total) ? total : 0,
      };
    }

    /** El estado de la orden (`abierta`, `cerrada` o `anulada`). */
    get orderState(): OrderState {
      if (this.anulada) return 'anulada';
      return normalizeState(this.orderCurrent.estado);
    }

    /** El total de la orden. */
    get total(): number {
      return this.orderCurrent.total;
    }

    /** Lo que ya se ha cobrado. */
    get totalPaid(): number {
      return totalPaid(this.paymentsCurrent);
    }

    /** Si la orden se puede anular ahora mismo. */
    get canVoid(): boolean {
      return canVoid(this.orderState, this.anulada);
    }

    /** Anula la orden: reinicia sus pagos y guarda el motivo. */
    anular(): void {
      const id = this.orderCurrent.id;
      if (this.anulada) {
        this.emit('iswc-order-void-blocked', { orden: id, reason: this.t('blockedVoided') });
        return;
      }
      if (this.orderState !== 'cerrada') {
        this.emit('iswc-order-void-blocked', { orden: id, reason: this.t('blockedNotClosed') });
        return;
      }
      const motivo = clearReason(this.motivo);
      if (!reasonValid(motivo)) {
        this.errorReason = true;
        this.emit('iswc-order-void-blocked', { orden: id, reason: this.t('blockedNoReason') });
        this.#focusReason();
        return;
      }
      this.errorReason = false;
      this.anulada = true;
      this.reasonSaved = motivo;
      this.dateVoid = new Date().toISOString();
      this.paymentsCurrent = restartPayments(this.paymentsCurrent);
      this.solicitarRender();
      void this.#guardar(motivo);
      this.emit('iswc-order-void', {
        orden: id,
        motivo,
        pagos: this.paymentsCurrent,
        fecha: this.dateVoid,
      });
    }

    // ---- la vista ------------------------------------------------------------

    override render(): Resultado | null {
      const orden = this.orderCurrent;
      const pagos = this.paymentsCurrent;
      return html`
        <div class="base" part="base">
          <header class="cabecera" part="header">
            <span class="orden-id" part="order-id">${orden.id || this.t('noOrder')}</span>
            <span class="estado" part="order-state">${this.#textState(this.orderState)}</span>
            <span class="total" part="total">${this.#importe(this.total)}</span>
          </header>

          <ul class="pagos" part="payments">
            ${repetir(pagos, (pago: Pago) => pago.id, (pago: Pago) => this.#templatePayment(pago))}
          </ul>

          <p class="aviso" part="notice" role="status" aria-live="polite">
            <slot name="aviso">${this.#aviso()}</slot>
          </p>

          <iswc-input
            class="motivo"
            part="reason"
            data-motivo
            label=${this.t('reasonLabel')}
            hint=${this.t('reasonHint')}
            required
            ?disabled=${this.anulada}
            ?error=${this.errorReason}
            error-text=${this.t('reasonError')}
          ></iswc-input>

          <button
            class="anular"
            part="void-button"
            type="button"
            ?disabled=${!this.canVoid || this.guardando}
            @click=${(): void => this.anular()}
          >${this.#textButton()}</button>
        </div>`;
    }

    // ---- las partes de la vista ----------------------------------------------

    /** La fila de un pago (la forma, el importe y el estado). */
    #templatePayment(pago: Pago): Resultado {
      return html`
        <li class="pago" part="payment" ?data-pagado=${pagoPagado(pago)}>
          <span class="pago-metodo" part="payment-method">${pago.metodo || this.t('methodLabel')}</span>
          <span class="pago-monto" part="payment-amount">${this.#importe(pago.monto)}</span>
          <span class="pago-estado" part="payment-state">${this.#textStatePayment(pago.estado)}</span>
        </li>`;
    }

    /** El texto del estado de la orden. */
    #textState(estado: OrderState): string {
      if (estado === 'anulada') return this.t('stateVoid');
      if (estado === 'cerrada') return this.t('stateClosed');
      return this.t('stateOpen');
    }

    /** El texto del estado del pago. */
    #textStatePayment(estado: string): string {
      if (estado === 'pagado') return this.t('paymentPaid');
      if (estado === RESTART_STATE) return this.t('paymentPending');
      if (estado === 'revertido') return this.t('paymentReversed');
      if (estado === 'anulado') return this.t('paymentVoid');
      return estado;
    }

    /** El aviso: el de la anulacion hecha o el de lo que va a pasar. */
    #aviso(): string {
      if (this.anulada) return this.t('voidedNotice', this.#fecha(), this.reasonSaved);
      if (this.orderState !== 'cerrada') return this.t('blockedNotClosed');
      return this.t('warning', this.errorReason ? clearReason(this.motivo) : '');
    }

    /** El texto del boton (segun lo que este pasando). */
    #textButton(): string {
      if (this.anulada) return this.t('voidedButton');
      if (this.guardando) return this.t('voidingButton');
      return this.t('voidButton');
    }

    /** La fecha de la anulacion (el dia, sin la hora). */
    #fecha(): string {
      const iso = this.dateVoid;
      if (!iso) return '';
      return iso.slice(0, 10);
    }

    /** Un importe con su moneda. */
    #importe(valor: number): string {
      return formatCurrency(valor, this.currency, this.locale, this.decimals);
    }

    // ---- los campos ----------------------------------------------------------

    /** Escucha el motivo que se escribe. */
    #escuchar(): void {
      const root = this.shadowRoot;
      if (!root) return;
      root.addEventListener('iswc-input', (event) => {
        const campo = event.target;
        if (!(campo instanceof HTMLElement)) return;
        if (!campo.hasAttribute('data-motivo')) return;
        const detail = (event as CustomEvent<{ value?: string }>).detail;
        this.motivo = clearReason(detail?.value ?? '');
        if (this.errorReason && reasonValid(this.motivo)) this.errorReason = false;
      });
    }

    /** Pone el foco en el campo del motivo. */
    #focusReason(): void {
      const root = this.shadowRoot;
      const campo = root?.querySelector('[data-motivo]') as (HTMLElement & { focus?: () => void }) | null;
      campo?.focus?.();
    }

    // ---- los datos ------------------------------------------------------------

    /** Los pagos que pone la app (a la lista que se ve). */
    @watch('pagos')
    onPaymentsChanged(): void {
      this.paymentsCurrent = normalizePayments(this.pagos);
    }

    /** Lee la anulacion guardada (si la orden ya estaba anulada). */
    async #cargar(): Promise<void> {
      if (this.#leido) return;
      this.#leido = true;
      if (this.paymentsCurrent.length === 0) this.paymentsCurrent = normalizePayments(this.pagos);
      const id = this.orderCurrent.id;
      const guardado = await readVoid(this.base, id);
      if (guardado) {
        this.anulada = true;
        this.reasonSaved = guardado.motivo;
        this.dateVoid = guardado.fecha;
        if (guardado.pagos.length > 0) this.paymentsCurrent = guardado.pagos;
      }
      this.solicitarRender();
      this.emit('iswc-order-void-load', {
        orden: id,
        anulada: this.anulada,
        motivo: this.reasonSaved,
        fecha: this.dateVoid,
      });
    }

    /** Guarda la anulacion en la base de datos del navegador (si hay base). */
    async #guardar(motivo: string): Promise<void> {
      if (!this.base) return;
      this.guardando = true;
      this.solicitarRender();
      try {
        await saveVoid(this.base, this.orderCurrent.id, motivo, this.paymentsCurrent);
      } finally {
        this.guardando = false;
        this.solicitarRender();
      }
    }
  }

  define(IswcOrderVoid);
})();
