// @contexto INDICE.md · src/js/components/iswu/cash/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import { formatoMoneda } from '../forms/utils/money.js';
import type {
  CashMovement,
  CashSessionCloseX,
  CashSessionCloseZ,
  CashSessionEventos,
  CashSessionStatus,
  CashSessionSummary,
} from './schemas/cash-session.schemas.js';
import {
  estaAbierto,
  estaCerrado,
  motivoDeAbrir,
  motivoDeCerrar,
  normalizarEstado,
  normalizarMovimientos,
  numero,
  resumenTurno,
} from './utils/cash-session.js';
import css from 'iswc:css';

/**
 * `<iswc-cash-session>` — the shift and the cash register: it opens the shift (with the opening cash),
 * shows the movements of the turn and closes it with the close X and the close Z.
 *
 * It is a Web Component vanilla with Shadow DOM, built on the reactive mould of the kit (`IswcReactive`):
 * states, focus and typed events.
 *
 * The session lives in the browser database (DER engine, by CDN with the pinned SHA): the session row
 * (`sesion_caja`) and the movements of the turn (`movimiento_caja`). Without a database, the movements
 * come from the property `movements`.
 *
 *   <iswc-cash-session base="iswc-demo-cash" shift="T-1" register="C-1"></iswc-cash-session>
 *
 * Attributes
 *   base       the browser database where the session is read and saved (empty = only memory).
 *   shift      the id of the shift (the turn).
 *   register   the id of the cash register that is being closed.
 *   opening    the opening cash (the amount the shift starts with).
 *   counted    the counted cash (the amount of the cash count).
 *   movements  the movements of the turn, in JSON (the seed when the database is empty).
 *   currency   the currency of the amounts (by default 'USD').
 *   decimals   the decimals of the amounts (by default 2).
 *   read-only  only reading: the shift can not be opened nor closed.
 *
 * Properties
 *   shift       string — the id of the shift.
 *   register    string — the id of the cash register.
 *   opening     number — the opening cash.
 *   counted     number — the counted cash.
 *   movements   CashMovement[] — the movements of the turn.
 *   status      CashSessionStatus — how the shift stands: `closed`, `open`, `counting`, `closedX` or `closedZ`.
 *   summary     CashSessionSummary — the totals of the turn (the opening, the sales, the expected cash…).
 *   isOpen      boolean — if the shift is open.
 *   isClosed    boolean — if the shift is already closed.
 *
 * Events
 *   iswc-cash-open            detail: { shift, register, opening, currency } — the shift was opened.
 *   iswc-cash-opening-change  detail: { shift, register, opening, currency } — the opening cash changed.
 *   iswc-cash-close-x         detail: { shift, register, summary, currency } — the shift was closed (X).
 *   iswc-cash-close-z         detail: { shift, summary, registers, currency } — the shift was closed (Z).
 *   iswc-cash-blocked         detail: { shift, register, reason } — the shift could not be opened nor closed.
 *
 * CSS parts: base, header, header-title, status, actions, action, opening, opening-field, movements, movement,
 *            movement-type, movement-amount, totals, total, total-label, total-value, count, count-field,
 *            difference, notice, empty, footer
 * Custom states: loading (it is reading the database), open (the shift is open), closed (the shift is closed),
 *                balanced (the count squares), difference (there is a difference), readonly
 */
(() => {
  registrarTerminos('es', {
    title: 'Turno y caja',
    shift: 'Turno',
    register: 'Caja',
    opening: 'Efectivo inicial',
    openingHint: 'El dinero con el que se abre el turno',
    counted: 'Efectivo contado',
    countedHint: 'El dinero que hay en caja después del conteo',
    open: 'Abrir turno',
    closeX: 'Cierre X',
    closeZ: 'Cierre Z',
    statusClosed: 'Sin abrir',
    statusOpen: 'Abierto',
    statusCounting: 'En conteo',
    statusClosedX: 'Cerrado (X)',
    statusClosedZ: 'Cerrado (Z)',
    movements: 'Movimientos del turno',
    noMovements: 'El turno no tiene movimientos',
    totals: 'Totales del turno',
    sales: 'Ventas en efectivo',
    payments: 'Otros medios de pago',
    cashIn: 'Ingresos de caja',
    cashOut: 'Egresos de caja',
    expected: 'Efectivo esperado',
    difference: 'Diferencia',
    differenceNone: 'El conteo cuadra',
    differenceShort: 'Faltan',
    differenceLong: 'Sobran',
    closed: 'El turno está cerrado',
    noRegister: 'Falta la caja del turno',
    notOpen: 'El turno no está abierto',
    noShift: 'Falta el turno',
    openingRequired: 'El efectivo inicial tiene que ser mayor que cero',
    movementSale: 'Venta',
    movementPayment: 'Pago',
    movementIn: 'Ingreso de caja',
    movementOut: 'Egreso de caja',
  });

  /** The DER engine is asked by the alias of the import map (`@der/navegador`): the page resolves it by CDN. */
  const ESPECIFICADOR_DER = '@der/navegador';

  /** The session of the shift (the row that says how the shift stands). */
  const ENTIDAD_SESIONES = {
    plural: 'sesion_caja',
    singular: 'sesion_caja',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        turno: { type: 'string', length: 40 },
        caja: { type: 'string', length: 40 },
        estado: { type: 'string', length: 20 },
        efectivoInicial: { type: 'float' },
        efectivoContado: { type: 'float' },
        abiertoEn: { type: 'string', length: 40 },
        cerradoEn: { type: 'string', length: 40 },
      },
    },
  };

  /** The movements of the turn (what enters and leaves the cash register). */
  const ENTIDAD_MOVIMIENTOS = {
    plural: 'movimiento_caja',
    singular: 'movimiento_caja',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        turnoId: { type: 'string', length: 40 },
        tipo: { type: 'string', length: 20 },
        importe: { type: 'float' },
        nota: { type: 'string', length: 160 },
      },
    },
  };

  /** The minimum of the DER engine that this piece uses (the browser engine). */
  type Motor = {
    abrir(): Promise<void>;
    listar(plural: string): Promise<Record<string, unknown>[]>;
    insertar(plural: string, fila: Record<string, unknown>): Promise<Record<string, unknown>>;
    actualizar(plural: string, id: string, cambios: Record<string, unknown>): Promise<Record<string, unknown> | null>;
  };

  /** The detail of the amount field (`<iswc-money-input>`). */
  type DetalleImporte = { value: number };

  class IswcCashSession extends IswcReactive {
    static override tag = 'iswc-cash-session';
    declare static events: CashSessionEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
    /** The fields of the catalog it uses (it asks the loader for them when it connects). */
    static override deps = ['iswc-money-input'];

    /** The browser database where the session is read and saved (empty = only memory). */
    @prop({ vacio: true }) accessor base = 'iswc-cash-session';

    /** The id of the shift (the turn). */
    @prop() accessor shift = '';

    /** The id of the cash register that is being closed. */
    @prop() accessor register = '';

    /** The opening cash (the amount the shift starts with). */
    @prop({ type: 'num' }) accessor opening = 0;

    /** The counted cash (the amount of the cash count). */
    @prop({ type: 'num' }) accessor counted = 0;

    /** The movements of the turn (the seed when the database is empty). */
    @prop({ type: 'json', reflect: false }) accessor movements: CashMovement[] = [];

    /** The currency of the amounts. */
    @prop() accessor currency = 'USD';

    /** The decimals of the amounts. */
    @prop({ type: 'num' }) accessor decimals = 2;

    /** Only reading: the shift can not be opened nor closed. */
    @prop({ type: 'bool' }) accessor readOnly = false;

    /** How the shift stands. */
    @prop({ reflect: false }) accessor status: CashSessionStatus = 'closed';

    /** It is reading the browser database. */
    #cargando = false;

    #motor: Motor | null = null;

    /** The last change came from the opening amount field (it is not written back to it). */
    #ecoApertura = false;

    /** The last change came from the counted amount field (it is not written back to it). */
    #ecoConteo = false;

    override onConnected(): void {
      void this.#arrancar();
    }

    override onDisconnected(): void {
      this.#motor = null;
    }

    override actualizado(): void {
      this.estado('loading', this.#cargando);
      this.estado('open', this.isOpen);
      this.estado('closed', this.isClosed);
      this.estado('balanced', this.isOpen && this.summary.difference === 0);
      this.estado('difference', this.isOpen && this.summary.difference !== 0);
      this.estado('readonly', this.readOnly);
      this.#sincronizarCampos();
    }

    // ---- public API -------------------------------------------------------

    /** If the shift is open. */
    get isOpen(): boolean {
      return estaAbierto(this.status);
    }

    /** If the shift is already closed. */
    get isClosed(): boolean {
      return estaCerrado(this.status);
    }

    /** The totals of the turn. */
    get summary(): CashSessionSummary {
      return resumenTurno({
        opening: this.opening,
        movements: this.movements,
        counted: this.counted,
      });
    }

    /** The movements of the turn (clean). */
    get turnMovements(): CashMovement[] {
      return normalizarMovimientos(this.movements);
    }

    /** Sets the opening cash (before opening the shift). */
    setOpening(valor: number): void {
      if (this.readOnly) return;
      const nuevo = Math.max(0, numero(valor));
      if (nuevo === this.opening) return;
      this.opening = nuevo;
      void this.#guardar();
      this.emit('iswc-cash-opening-change', {
        shift: this.shift,
        register: this.register,
        opening: this.opening,
        currency: this.currency,
      });
    }

    /** Sets the counted cash (the cash count). */
    setCounted(valor: number): void {
      if (this.readOnly) return;
      const nuevo = Math.max(0, numero(valor));
      if (nuevo === this.counted) return;
      this.counted = nuevo;
      void this.#guardar();
    }

    /** Opens the shift (with the opening cash). */
    abrir(): boolean {
      if (this.readOnly) {
        this.#bloquear('El turno es de solo lectura');
        return false;
      }
      if (!this.shift) {
        this.#bloquear(this.t('noShift'));
        return false;
      }
      if (!this.register) {
        this.#bloquear(this.t('noRegister'));
        return false;
      }
      const motivo = motivoDeAbrir(this.status, this.isOpen);
      if (motivo) {
        this.#bloquear(motivo);
        return false;
      }
      if (this.opening <= 0) {
        this.#bloquear(this.t('openingRequired'));
        return false;
      }
      this.status = 'open';
      void this.#guardar();
      this.emit('iswc-cash-open', {
        shift: this.shift,
        register: this.register,
        opening: this.opening,
        currency: this.currency,
      });
      return true;
    }

    /** Closes the shift of this cash register (the close X). */
    cerrarX(): boolean {
      if (this.readOnly) {
        this.#bloquear('El turno es de solo lectura');
        return false;
      }
      const motivo = motivoDeCerrar(this.status, this.turnMovements.length > 0);
      if (motivo) {
        this.#bloquear(motivo);
        return false;
      }
      const resumen = this.summary;
      this.status = 'closedX';
      void this.#guardar();
      const cierre: CashSessionCloseX = {
        shift: this.shift,
        register: this.register,
        summary: resumen,
        closedAt: new Date().toISOString(),
      };
      this.emit('iswc-cash-close-x', {
        shift: this.shift,
        register: this.register,
        summary: cierre.summary,
        currency: this.currency,
      });
      return true;
    }

    /** Closes the shift with the reading of every cash register (the close Z). */
    cerrarZ(registros: { register: string; counted: number }[] = []): boolean {
      if (this.readOnly) {
        this.#bloquear('El turno es de solo lectura');
        return false;
      }
      const motivo = motivoDeCerrar(this.status, this.turnMovements.length > 0);
      if (motivo) {
        this.#bloquear(motivo);
        return false;
      }
      const lista = registros.length
        ? registros.map((r) => ({ register: String(r.register ?? ''), counted: numero(r.counted) }))
        : [{ register: this.register, counted: this.counted }];
      const totalContado = lista.reduce((suma, r) => suma + r.counted, 0);
      const resumen = resumenTurno({
        opening: this.opening,
        movements: this.turnMovements,
        counted: totalContado,
      });
      this.status = 'closedZ';
      void this.#guardar();
      const cierre: CashSessionCloseZ = {
        shift: this.shift,
        summary: resumen,
        registers: lista,
        closedAt: new Date().toISOString(),
      };
      this.emit('iswc-cash-close-z', {
        shift: this.shift,
        summary: cierre.summary,
        registers: cierre.registers,
        currency: this.currency,
      });
      return true;
    }

    // ---- view -------------------------------------------------------------

    override render(): Resultado | null {
      const resumen = this.summary;
      const movimientos = this.turnMovements;
      const estado = this.status;
      return html`
        <div class="base" part="base">
          <header class="header" part="header">
            <div class="header-titulo" part="header-title">
              <span class="titulo">${this.t('title')}</span>
              <span class="turno">${this.t('shift')}: ${this.shift || '—'}</span>
              <span class="caja">${this.t('register')}: ${this.register || '—'}</span>
            </div>
            <span class="estado" part="status" data-estado=${estado}>${this.#textoEstado(estado)}</span>
          </header>

          <div class="apertura" part="opening">
            <iswc-money-input
              class="apertura-campo"
              part="opening-field"
              label=${this.t('opening')}
              hint=${this.t('openingHint')}
              currency=${this.currency}
              decimals=${String(this.decimals)}
              ?disabled=${this.readOnly || this.isOpen}
              @iswc-money-change=${this.#alCambiarApertura}
            ></iswc-money-input>
            <button
              class="boton boton-abrir"
              part="action"
              type="button"
              ?disabled=${this.readOnly || this.isOpen}
              @click=${this.#abrir}
            >${this.t('open')}</button>
          </div>

          <section class="movimientos" part="movements">
            <h3 class="movimientos-titulo">${this.t('movements')}</h3>
            ${movimientos.length
              ? html`<ul class="movimientos-lista">
                  ${repetir(movimientos, (m: CashMovement) => m.id, (m: CashMovement) => html`
                    <li class="movimiento" part="movement" data-tipo=${m.type}>
                      <span class="movimiento-tipo" part="movement-type">${this.#textoMovimiento(m.type)}</span>
                      <span class="movimiento-importe" part="movement-amount">${this.#importe(m.amount)}</span>
                      <span class="movimiento-nota">${m.note}</span>
                    </li>`)}
                </ul>`
              : html`<p class="vacio" part="empty">${this.t('noMovements')}</p>`}
          </section>

          <dl class="totales" part="totals">
            ${this.#fila('sales', resumen.sales)}
            ${this.#fila('payments', resumen.payments)}
            ${this.#fila('cashIn', resumen.cashIn)}
            ${this.#fila('cashOut', -resumen.cashOut)}
            ${this.#fila('expected', resumen.expected)}
          </dl>

          <div class="conteo" part="count">
            <iswc-money-input
              class="conteo-campo"
              part="count-field"
              label=${this.t('counted')}
              hint=${this.t('countedHint')}
              currency=${this.currency}
              decimals=${String(this.decimals)}
              value=${String(this.counted)}
              ?disabled=${this.readOnly || !this.isOpen}
              @iswc-money-change=${this.#alCambiarConteo}
            ></iswc-money-input>
            <p class="diferencia" part="difference" role="status" aria-live="polite">
              ${this.#textoDiferencia(resumen.difference)}
            </p>
          </div>

          <div class="acciones" part="actions">
            <button
              class="boton boton-x"
              part="action"
              type="button"
              ?disabled=${this.readOnly || !this.isOpen}
              @click=${this.#cerrarX}
            >${this.t('closeX')}</button>
            <button
              class="boton boton-z"
              part="action"
              type="button"
              ?disabled=${this.readOnly || !this.isOpen}
              @click=${this.#cerrarZ}
            >${this.t('closeZ')}</button>
          </div>

          <div class="pie" part="footer">
            <slot name="footer"></slot>
          </div>
        </div>`;
    }

    // ---- private ----------------------------------------------------------

    /** A line of the totals. */
    #fila(clave: string, valor: number): Resultado {
      return html`
        <div class="total" part="total" data-clave=${clave}>
          <dt class="total-etiqueta" part="total-label">${this.t(clave)}</dt>
          <dd class="total-valor" part="total-value">${this.#importe(valor)}</dd>
        </div>`;
    }

    /** The amount with its currency. */
    #importe(valor: number): string {
      return formatoMoneda(valor, this.currency, this.locale, this.decimals);
    }

    /** The state of the shift, in words. */
    #textoEstado(estado: CashSessionStatus): string {
      if (estado === 'open') return this.t('statusOpen');
      if (estado === 'counting') return this.t('statusCounting');
      if (estado === 'closedX') return this.t('statusClosedX');
      if (estado === 'closedZ') return this.t('statusClosedZ');
      return this.t('statusClosed');
    }

    /** The kind of a movement, in words. */
    #textoMovimiento(tipo: string): string {
      if (tipo === 'sale') return this.t('movementSale');
      if (tipo === 'payment') return this.t('movementPayment');
      if (tipo === 'out') return this.t('movementOut');
      return this.t('movementIn');
    }

    /** The difference between the count and what was expected, in words. */
    #textoDiferencia(diferencia: number): string {
      if (diferencia === 0) return this.t('differenceNone');
      const importe = this.#importe(Math.abs(diferencia));
      return diferencia < 0 ? `${this.t('differenceShort')} ${importe}` : `${this.t('differenceLong')} ${importe}`;
    }

    /** Says that the shift can not be opened nor closed. */
    #bloquear(motivo: string): void {
      this.emit('iswc-cash-blocked', {
        shift: this.shift,
        register: this.register,
        reason: motivo,
      });
    }

    /**
     * Writes in the fields of the catalog what the state says (when the change did not come from them).
     * If the change came from the field, the value is not written back (to not fight with who writes).
     */
    #sincronizarCampos(): void {
      const campos = this.shadowRoot?.querySelectorAll('iswc-money-input') ?? [];
      const apertura = campos[0] as (HTMLElement & { value?: number }) | undefined;
      const conteo = campos[1] as (HTMLElement & { value?: number }) | undefined;
      if (this.#ecoApertura) this.#ecoApertura = false;
      else if (apertura && typeof apertura.value === 'number' && apertura.value !== this.opening) apertura.value = this.opening;
      if (this.#ecoConteo) this.#ecoConteo = false;
      else if (conteo && typeof conteo.value === 'number' && conteo.value !== this.counted) conteo.value = this.counted;
    }

    /** The opening amount changed in its field. */
    #alCambiarApertura = (e: Event): void => {
      const detalle = (e as CustomEvent<DetalleImporte>).detail;
      this.#ecoApertura = true;
      this.setOpening(detalle?.value ?? 0);
    };

    /** The counted amount changed in its field. */
    #alCambiarConteo = (e: Event): void => {
      const detalle = (e as CustomEvent<DetalleImporte>).detail;
      this.#ecoConteo = true;
      this.setCounted(detalle?.value ?? 0);
    };

    /** Opens the shift (the button). */
    #abrir = (): void => {
      this.abrir();
    };

    /** Closes the shift (the close X button). */
    #cerrarX = (): void => {
      this.cerrarX();
    };

    /** Closes the shift (the close Z button). */
    #cerrarZ = (): void => {
      this.cerrarZ();
    };

    // ---- the data ---------------------------------------------------------

    /** Starts: it reads the session and the movements from the browser database. */
    async #arrancar(): Promise<void> {
      this.#cargando = true;
      this.estado('loading', true);
      const motor = await this.#abrirMotor();
      this.#motor = motor;
      if (!motor) {
        this.#cargando = false;
        this.estado('loading', false);
        this.solicitarRender();
        return;
      }
      const filas = await motor.listar(ENTIDAD_SESIONES.plural);
      const fila = filas.find((item) => String(item['id'] ?? '') === this.shift);
      if (fila) this.#aplicarFila(fila);
      const movimientos = await motor.listar(ENTIDAD_MOVIMIENTOS.plural);
      const delTurno = movimientos.filter((item) => String(item['turnoId'] ?? '') === this.shift);
      if (delTurno.length) this.movements = delTurno.map((fila) => this.#movimientoDesdeFila(fila));
      this.#cargando = false;
      this.estado('loading', false);
      this.solicitarRender();
    }

    /** Puts what the database says (the row of the session). */
    #aplicarFila(fila: Record<string, unknown>): void {
      const estado = normalizarEstado(String(fila['estado'] ?? ''));
      if (estado !== 'closed') this.status = estado;
      if (!this.hasAttribute('opening')) this.opening = numero(fila['efectivoInicial']);
      if (!this.hasAttribute('counted')) this.counted = numero(fila['efectivoContado']);
    }

    /**
     * A movement from the browser database (its columns are `tipo` and `importe`: the movement of the
     * database is the same movement of the turn, with the column names of the entity).
     */
    #movimientoDesdeFila(fila: Record<string, unknown>): CashMovement {
      return {
        id: String(fila['id'] ?? '').trim(),
        type: String(fila['tipo'] ?? '').trim().toLowerCase(),
        amount: numero(fila['importe']),
        note: String(fila['nota'] ?? '').trim(),
      };
    }

    /** Opens the DER engine (if the page does not bring it, the shift stays in memory). */
    async #abrirMotor(): Promise<Motor | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(ESPECIFICADOR_DER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTIDAD_SESIONES, ENTIDAD_MOVIMIENTOS] });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }

    /** Saves the session in the browser database. */
    async #guardar(): Promise<void> {
      const motor = this.#motor;
      if (!motor || !this.shift) return;
      const fila = {
        id: this.shift,
        turno: this.shift,
        caja: this.register,
        estado: this.status,
        efectivoInicial: this.opening,
        efectivoContado: this.counted,
        abiertoEn: this.isOpen ? new Date().toISOString() : '',
        cerradoEn: this.isClosed ? new Date().toISOString() : '',
      };
      try {
        const guardado = await motor.actualizar(ENTIDAD_SESIONES.plural, this.shift, fila);
        if (!guardado) await motor.insertar(ENTIDAD_SESIONES.plural, fila);
      } catch {
        /* the engine may be closed: the shift stays in memory */
      }
    }
  }

  define(IswcCashSession);
})();
