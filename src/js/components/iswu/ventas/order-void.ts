// @contexto INDICE.md · src/components/ventas/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import css from 'iswc:css';
import { formatoMoneda } from '../forms/utils/money.js';
import type { EstadoOrden, OrderVoidEventos, Pago } from './schemas/order-void.schemas.js';
import {
  ESTADO_REINICIO,
  limpiarMotivo,
  motivoValido,
  normalizarEstado,
  normalizarPagos,
  pagoPagado,
  puedeAnular,
  reiniciarPagos,
  totalPagado,
} from './utils/order-void.js';
import { guardarAnulacion, leerAnulacion } from './utils/order-void-der.js';

/**
 * `<iswc-order-void>` — anula una orden cerrada y reinicia sus pagos: pide un motivo OBLIGATORIO, avisa de
 * lo que va a pasar y deja la orden anulada con sus pagos en pending (para volver a cobrarlos).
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
    declare static events: OrderVoidEventos;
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
    @state() accessor pagosActuales: Pago[] = [];

    /** Si la orden ya quedo anulada. */
    @state() accessor anulada = false;

    /** El motivo con el que se anulo (el que se guarda). */
    @state() accessor motivoGuardado = '';

    /** La fecha de la anulacion (ISO). */
    @state() accessor fechaAnulacion = '';

    /** Si se esta guardando la anulacion. */
    @state() accessor guardando = false;

    /** Si se avisa de que falta el motivo. */
    @state() accessor errorMotivo = false;

    /** Si ya se leyo el estado de la anulacion de la base de datos. */
    #leido = false;

    override onConnected(): void {
      this.#escuchar();
      void this.#cargar();
    }

    override actualizado(): void {
      this.estado('anulada', this.anulada);
      this.estado('bloqueada', !this.anulada && this.estadoOrden !== 'cerrada');
      this.estado('sin-motivo', this.errorMotivo);
      this.estado('guardando', this.guardando);
    }

    // ---- public API ---------------------------------------------------------

    /** La orden que se ve ahora (la que pone la app). */
    get ordenActual(): { id: string; estado: string; total: number } {
      const bruto = this.orden && typeof this.orden === 'object' ? (this.orden as Record<string, unknown>) : {};
      const total = Number(bruto['total'] ?? 0);
      return {
        id: String(bruto['id'] ?? '').trim(),
        estado: String(bruto['estado'] ?? '').trim(),
        total: Number.isFinite(total) ? total : 0,
      };
    }

    /** El estado de la orden (`abierta`, `cerrada` o `anulada`). */
    get estadoOrden(): EstadoOrden {
      if (this.anulada) return 'anulada';
      return normalizarEstado(this.ordenActual.estado);
    }

    /** El total de la orden. */
    get total(): number {
      return this.ordenActual.total;
    }

    /** Lo que ya se ha cobrado. */
    get totalPagado(): number {
      return totalPagado(this.pagosActuales);
    }

    /** Si la orden se puede anular ahora mismo. */
    get puedeAnular(): boolean {
      return puedeAnular(this.estadoOrden, this.anulada);
    }

    /** Anula la orden: reinicia sus pagos y guarda el motivo. */
    anular(): void {
      const id = this.ordenActual.id;
      if (this.anulada) {
        this.emit('iswc-order-void-blocked', { orden: id, reason: this.t('blockedVoided') });
        return;
      }
      if (this.estadoOrden !== 'cerrada') {
        this.emit('iswc-order-void-blocked', { orden: id, reason: this.t('blockedNotClosed') });
        return;
      }
      const motivo = limpiarMotivo(this.motivo);
      if (!motivoValido(motivo)) {
        this.errorMotivo = true;
        this.emit('iswc-order-void-blocked', { orden: id, reason: this.t('blockedNoReason') });
        this.#enfocarMotivo();
        return;
      }
      this.errorMotivo = false;
      this.anulada = true;
      this.motivoGuardado = motivo;
      this.fechaAnulacion = new Date().toISOString();
      this.pagosActuales = reiniciarPagos(this.pagosActuales);
      this.solicitarRender();
      void this.#guardar(motivo);
      this.emit('iswc-order-void', {
        orden: id,
        motivo,
        pagos: this.pagosActuales,
        fecha: this.fechaAnulacion,
      });
    }

    // ---- the view ------------------------------------------------------------

    override render(): Resultado | null {
      const orden = this.ordenActual;
      const pagos = this.pagosActuales;
      return html`
        <div class="base" part="base">
          <header class="cabecera" part="header">
            <span class="orden-id" part="order-id">${orden.id || this.t('noOrder')}</span>
            <span class="estado" part="order-state">${this.#textoEstado(this.estadoOrden)}</span>
            <span class="total" part="total">${this.#importe(this.total)}</span>
          </header>

          <ul class="pagos" part="payments">
            ${repetir(pagos, (pago: Pago) => pago.id, (pago: Pago) => this.#plantillaPago(pago))}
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
            ?error=${this.errorMotivo}
            error-text=${this.t('reasonError')}
          ></iswc-input>

          <button
            class="anular"
            part="void-button"
            type="button"
            ?disabled=${!this.puedeAnular || this.guardando}
            @click=${(): void => this.anular()}
          >${this.#textoBoton()}</button>
        </div>`;
    }

    // ---- the parts of the view -----------------------------------------------

    /** La fila de un pago (la forma, el importe y el estado). */
    #plantillaPago(pago: Pago): Resultado {
      return html`
        <li class="pago" part="payment" ?data-pagado=${pagoPagado(pago)}>
          <span class="pago-metodo" part="payment-method">${pago.metodo || this.t('methodLabel')}</span>
          <span class="pago-monto" part="payment-amount">${this.#importe(pago.monto)}</span>
          <span class="pago-estado" part="payment-state">${this.#textoEstadoPago(pago.estado)}</span>
        </li>`;
    }

    /** El texto del estado de la orden. */
    #textoEstado(estado: EstadoOrden): string {
      if (estado === 'anulada') return this.t('stateVoid');
      if (estado === 'cerrada') return this.t('stateClosed');
      return this.t('stateOpen');
    }

    /** El texto del estado del pago. */
    #textoEstadoPago(estado: string): string {
      if (estado === 'pagado') return this.t('paymentPaid');
      if (estado === ESTADO_REINICIO) return this.t('paymentPending');
      if (estado === 'revertido') return this.t('paymentReversed');
      if (estado === 'anulado') return this.t('paymentVoid');
      return estado;
    }

    /** El aviso: el de la anulacion hecha o el de lo que va a pasar. */
    #aviso(): string {
      if (this.anulada) return this.t('voidedNotice', this.#fecha(), this.motivoGuardado);
      if (this.estadoOrden !== 'cerrada') return this.t('blockedNotClosed');
      return this.t('warning', this.errorMotivo ? limpiarMotivo(this.motivo) : '');
    }

    /** El texto del boton (segun lo que este pasando). */
    #textoBoton(): string {
      if (this.anulada) return this.t('voidedButton');
      if (this.guardando) return this.t('voidingButton');
      return this.t('voidButton');
    }

    /** La fecha de la anulacion (el dia, sin la hora). */
    #fecha(): string {
      const iso = this.fechaAnulacion;
      if (!iso) return '';
      return iso.slice(0, 10);
    }

    /** Un importe con su moneda. */
    #importe(valor: number): string {
      return formatoMoneda(valor, this.currency, this.locale, this.decimals);
    }

    // ---- the fields ----------------------------------------------------------

    /** Escucha el motivo que se escribe. */
    #escuchar(): void {
      const root = this.shadowRoot;
      if (!root) return;
      root.addEventListener('iswc-input', (event) => {
        const campo = event.target;
        if (!(campo instanceof HTMLElement)) return;
        if (!campo.hasAttribute('data-motivo')) return;
        const detail = (event as CustomEvent<{ value?: string }>).detail;
        this.motivo = limpiarMotivo(detail?.value ?? '');
        if (this.errorMotivo && motivoValido(this.motivo)) this.errorMotivo = false;
      });
    }

    /** Pone el foco en el campo del motivo. */
    #enfocarMotivo(): void {
      const root = this.shadowRoot;
      const campo = root?.querySelector('[data-motivo]') as (HTMLElement & { focus?: () => void }) | null;
      campo?.focus?.();
    }

    // ---- the data -------------------------------------------------------------

    /** Los pagos que pone la app (a la lista que se ve). */
    @watch('pagos')
    onPagosChanged(): void {
      this.pagosActuales = normalizarPagos(this.pagos);
    }

    /** Lee la anulacion guardada (si la orden ya estaba anulada). */
    async #cargar(): Promise<void> {
      if (this.#leido) return;
      this.#leido = true;
      if (this.pagosActuales.length === 0) this.pagosActuales = normalizarPagos(this.pagos);
      const id = this.ordenActual.id;
      const guardado = await leerAnulacion(this.base, id);
      if (guardado) {
        this.anulada = true;
        this.motivoGuardado = guardado.motivo;
        this.fechaAnulacion = guardado.fecha;
        if (guardado.pagos.length > 0) this.pagosActuales = guardado.pagos;
      }
      this.solicitarRender();
      this.emit('iswc-order-void-load', {
        orden: id,
        anulada: this.anulada,
        motivo: this.motivoGuardado,
        fecha: this.fechaAnulacion,
      });
    }

    /** Guarda la anulacion en la base de datos del navegador (si hay base). */
    async #guardar(motivo: string): Promise<void> {
      if (!this.base) return;
      this.guardando = true;
      this.solicitarRender();
      try {
        await guardarAnulacion(this.base, this.ordenActual.id, motivo, this.pagosActuales);
      } finally {
        this.guardando = false;
        this.solicitarRender();
      }
    }
  }

  define(IswcOrderVoid);
})();
