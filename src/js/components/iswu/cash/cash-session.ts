// @contexto INDICE.md · src/js/components/iswu/cash/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type CashMovement, type CashSessionCloseX, type CashSessionCloseZ, type CashSessionEvents, type CashSessionStatus, type CashSessionSummary } from './schemas.ts';
import { formatCurrency } from '../forms/utils/money.js';
import {
  thisOpen,
  thisClosed,
  OpenReason,
  CloseReason,
  normalizeState,
  normalizeMovements,
  numero,
  summaryShift,
} from './utils/cash-session.js';
import css from 'iswc:css';

/**
 * `<iswc-cash-session>` — el turno y la caja: abre el turno (con el efectivo inicial),
 * muestra los movimientos del turno y lo cierra con el cierre X y el cierre Z.
 *
 * Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`):
 * estados, foco y eventos tipados.
 *
 * La sesión vive en la base de datos del navegador (motor de DER, por CDN con el SHA pinado): la fila de la
 * sesión (`sesion_caja`) y los movimientos del turno (`movimiento_caja`). Sin base de datos, los movimientos
 * vienen de la propiedad `movements`.
 *
 *   <iswc-cash-session base="iswc-demo-cash" shift="T-1" register="C-1"></iswc-cash-session>
 *
 * Atributos
 *   base       la base de datos del navegador donde se lee y se guarda la sesión (vacío = solo memoria).
 *   shift      el identificador del turno (el turno).
 *   register   el identificador de la caja que se está cerrando.
 *   opening    el efectivo inicial (la cantidad con la que arranca el turno).
 *   counted    el efectivo contado (la cantidad del conteo de efectivo).
 *   movements  los movimientos del turno, en JSON (la semilla cuando la base de datos está vacía).
 *   currency   la moneda de los importes (por defecto 'USD').
 *   decimals   los decimales de los importes (por defecto 2).
 *   read-only  solo lectura: el turno no se puede abrir ni cerrar.
 *
 * Propiedades
 *   shift       string — el identificador del turno.
 *   register    string — el identificador de la caja.
 *   opening     number — el efectivo inicial.
 *   counted     number — el efectivo contado.
 *   movements   CashMovement[] — los movimientos del turno.
 *   status      CashSessionStatus — cómo está el turno: `closed`, `open`, `counting`, `closedX` o `closedZ`.
 *   summary     CashSessionSummary — los totales del turno (la apertura, las ventas, el efectivo esperado…).
 *   isOpen      boolean — si el turno está abierto.
 *   isClosed    boolean — si el turno ya está cerrado.
 *
 * Eventos
 *   iswc-cash-open            detail: { shift, register, opening, currency } — el turno se abrió.
 *   iswc-cash-opening-change  detail: { shift, register, opening, currency } — el efectivo inicial cambió.
 *   iswc-cash-close-x         detail: { shift, register, summary, currency } — el turno se cerró (X).
 *   iswc-cash-close-z         detail: { shift, summary, registers, currency } — el turno se cerró (Z).
 *   iswc-cash-blocked         detail: { shift, register, reason } — el turno no se pudo abrir ni cerrar.
 *
 * CSS parts: base, header, header-title, status, actions, action, opening, opening-field, movements, movement,
 *            movement-type, movement-amount, totals, total, total-label, total-value, count, count-field,
 *            difference, notice, empty, footer
 * Custom states: loading (está leyendo la base de datos), open (el turno está abierto), closed (el turno está cerrado),
 *                balanced (el conteo cuadra), difference (hay una diferencia), readonly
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

  /** El motor de DER se pide por el alias del import map (`@der/navegador`): la página lo resuelve por CDN. */
  const SPECIFIER_DER = '@der/navegador';

  /** La sesión del turno (la fila que dice cómo está el turno). */
  const ENTITY_SESSIONS = {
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
        openIn: { type: 'string', length: 40 },
        closedIn: { type: 'string', length: 40 },
      },
    },
  };

  /** Los movimientos del turno (lo que entra y sale de la caja). */
  const ENTITY_MOVEMENTS = {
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

  /** Lo mínimo del motor de DER que usa esta pieza (el motor de navegador). */
type Engine = { abrir(): Promise<void>; listar(plural: string): Promise<Record<string, unknown>[]>; insertar(plural: string, fila: Record<string, unknown>): Promise<Record<string, unknown>>; actualizar(plural: string, id: string, cambios: Record<string, unknown>): Promise<Record<string, unknown> | null>; };

  /** El detalle del campo de importe (`<iswc-money-input>`). */
  type DetailAmount = { value: number };

  class IswcCashSession extends IswcReactive {
    static override tag = 'iswc-cash-session';
    declare static events: CashSessionEvents;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
    /** Los campos del catálogo que usa (le pide al cargador que los traiga cuando se conecta). */
    static override deps = ['iswc-money-input'];

    /** La base de datos del navegador donde se lee y se guarda la sesión (vacío = solo memoria). */
    @prop({ vacio: true }) accessor base = 'iswc-cash-session';

    /** El identificador del turno (el turno). */
    @prop() accessor shift = '';

    /** El identificador de la caja que se está cerrando. */
    @prop() accessor register = '';

    /** El efectivo inicial (la cantidad con la que arranca el turno). */
    @prop({ type: 'num' }) accessor opening = 0;

    /** El efectivo contado (la cantidad del conteo de efectivo). */
    @prop({ type: 'num' }) accessor counted = 0;

    /** Los movimientos del turno (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor movements: CashMovement[] = [];

    /** La moneda de los importes. */
    @prop() accessor currency = 'USD';

    /** Los decimales de los importes. */
    @prop({ type: 'num' }) accessor decimals = 2;

    /** Solo lectura: el turno no se puede abrir ni cerrar. */
    @prop({ type: 'bool' }) accessor readOnly = false;

    /** Cómo está el turno. */
    @prop({ reflect: false }) accessor status: CashSessionStatus = 'closed';

    /** Está leyendo la base de datos del navegador. */
    #cargando = false;

    #motor: Engine | null = null;

    /** El último cambio vino del campo de importe de apertura (no se le devuelve). */
    #ecoOpening = false;

    /** El último cambio vino del campo de importe contado (no se le devuelve). */
    #ecoCount = false;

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

    // ---- API pública ------------------------------------------------------

    /** Si el turno está abierto. */
    get isOpen(): boolean {
      return thisOpen(this.status);
    }

    /** Si el turno ya está cerrado. */
    get isClosed(): boolean {
      return thisClosed(this.status);
    }

    /** Los totales del turno. */
    get summary(): CashSessionSummary {
      return summaryShift({
        opening: this.opening,
        movements: this.movements,
        counted: this.counted,
      });
    }

    /** Los movimientos del turno (limpios). */
    get turnMovements(): CashMovement[] {
      return normalizeMovements(this.movements);
    }

    /** Fija el efectivo inicial (antes de abrir el turno). */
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

    /** Fija el efectivo contado (el conteo de efectivo). */
    setCounted(valor: number): void {
      if (this.readOnly) return;
      const nuevo = Math.max(0, numero(valor));
      if (nuevo === this.counted) return;
      this.counted = nuevo;
      void this.#guardar();
    }

    /** Abre el turno (con el efectivo inicial). */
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
      const motivo = OpenReason(this.status, this.isOpen);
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

    /** Cierra el turno de esta caja (el cierre X). */
    cerrarX(): boolean {
      if (this.readOnly) {
        this.#bloquear('El turno es de solo lectura');
        return false;
      }
      const motivo = CloseReason(this.status, this.turnMovements.length > 0);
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

    /** Cierra el turno con la lectura de todas las cajas (el cierre Z). */
    cerrarZ(registries: { register: string; counted: number }[] = []): boolean {
      if (this.readOnly) {
        this.#bloquear('El turno es de solo lectura');
        return false;
      }
      const motivo = CloseReason(this.status, this.turnMovements.length > 0);
      if (motivo) {
        this.#bloquear(motivo);
        return false;
      }
      const lista = registries.length
        ? registries.map((r) => ({ register: String(r.register ?? ''), counted: numero(r.counted) }))
        : [{ register: this.register, counted: this.counted }];
      const totalContado = lista.reduce((suma, r) => suma + r.counted, 0);
      const resumen = summaryShift({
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

    // ---- vista ------------------------------------------------------------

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
            <span class="estado" part="status" data-estado=${estado}>${this.#textState(estado)}</span>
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
              @iswc-money-change=${this.#onChangeOpening}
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
                      <span class="movimiento-tipo" part="movement-type">${this.#textMovement(m.type)}</span>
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
              @iswc-money-change=${this.#onChangeCount}
            ></iswc-money-input>
            <p class="diferencia" part="difference" role="status" aria-live="polite">
              ${this.#textDifference(resumen.difference)}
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

    // ---- privados ---------------------------------------------------------

    /** Una línea de los totales. */
    #fila(clave: string, valor: number): Resultado {
      return html`
        <div class="total" part="total" data-clave=${clave}>
          <dt class="total-etiqueta" part="total-label">${this.t(clave)}</dt>
          <dd class="total-valor" part="total-value">${this.#importe(valor)}</dd>
        </div>`;
    }

    /** El importe con su moneda. */
    #importe(valor: number): string {
      return formatCurrency(valor, this.currency, this.locale, this.decimals);
    }

    /** El estado del turno, en palabras. */
    #textState(estado: CashSessionStatus): string {
      if (estado === 'open') return this.t('statusOpen');
      if (estado === 'counting') return this.t('statusCounting');
      if (estado === 'closedX') return this.t('statusClosedX');
      if (estado === 'closedZ') return this.t('statusClosedZ');
      return this.t('statusClosed');
    }

    /** El tipo de movimiento, en palabras. */
    #textMovement(tipo: string): string {
      if (tipo === 'sale') return this.t('movementSale');
      if (tipo === 'payment') return this.t('movementPayment');
      if (tipo === 'out') return this.t('movementOut');
      return this.t('movementIn');
    }

    /** La diferencia entre el conteo y lo esperado, en palabras. */
    #textDifference(diferencia: number): string {
      if (diferencia === 0) return this.t('differenceNone');
      const importe = this.#importe(Math.abs(diferencia));
      return diferencia < 0 ? `${this.t('differenceShort')} ${importe}` : `${this.t('differenceLong')} ${importe}`;
    }

    /** Avisa de que el turno no se puede abrir ni cerrar. */
    #bloquear(motivo: string): void {
      this.emit('iswc-cash-blocked', {
        shift: this.shift,
        register: this.register,
        reason: motivo,
      });
    }

    /**
     * Escribe en los campos del catálogo lo que dice el estado (cuando el cambio no vino de ellos).
     * Si el cambio vino del campo, el valor no se devuelve (para no pelear con quien escribe).
     */
    #sincronizarCampos(): void {
      const campos = this.shadowRoot?.querySelectorAll('iswc-money-input') ?? [];
      const apertura = campos[0] as (HTMLElement & { value?: number }) | undefined;
      const conteo = campos[1] as (HTMLElement & { value?: number }) | undefined;
      if (this.#ecoOpening) this.#ecoOpening = false;
      else if (apertura && typeof apertura.value === 'number' && apertura.value !== this.opening) apertura.value = this.opening;
      if (this.#ecoCount) this.#ecoCount = false;
      else if (conteo && typeof conteo.value === 'number' && conteo.value !== this.counted) conteo.value = this.counted;
    }

    /** El importe de apertura cambió en su campo. */
    #onChangeOpening = (e: Event): void => {
      const detalle = (e as CustomEvent<DetailAmount>).detail;
      this.#ecoOpening = true;
      this.setOpening(detalle?.value ?? 0);
    };

    /** El importe contado cambió en su campo. */
    #onChangeCount = (e: Event): void => {
      const detalle = (e as CustomEvent<DetailAmount>).detail;
      this.#ecoCount = true;
      this.setCounted(detalle?.value ?? 0);
    };

    /** Abre el turno (el botón). */
    #abrir = (): void => {
      this.abrir();
    };

    /** Cierra el turno (el botón del cierre X). */
    #cerrarX = (): void => {
      this.cerrarX();
    };

    /** Cierra el turno (el botón del cierre Z). */
    #cerrarZ = (): void => {
      this.cerrarZ();
    };

    // ---- los datos --------------------------------------------------------

    /** Arranca: lee la sesión y los movimientos de la base de datos del navegador. */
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
      const filas = await motor.listar(ENTITY_SESSIONS.plural);
      const fila = filas.find((item) => String(item['id'] ?? '') === this.shift);
      if (fila) this.#aplicarFila(fila);
      const movimientos = await motor.listar(ENTITY_MOVEMENTS.plural);
      const ofShift = movimientos.filter((item) => String(item['turnoId'] ?? '') === this.shift);
      if (ofShift.length) this.movements = ofShift.map((fila) => this.#movementFromRow(fila));
      this.#cargando = false;
      this.estado('loading', false);
      this.solicitarRender();
    }

    /** Pone lo que dice la base de datos (la fila de la sesión). */
    #aplicarFila(fila: Record<string, unknown>): void {
      const estado = normalizeState(String(fila['estado'] ?? ''));
      if (estado !== 'closed') this.status = estado;
      if (!this.hasAttribute('opening')) this.opening = numero(fila['efectivoInicial']);
      if (!this.hasAttribute('counted')) this.counted = numero(fila['efectivoContado']);
    }

    /**
     * Un movimiento de la base de datos del navegador (sus columnas son `tipo` e `importe`: el movimiento de la
     * base de datos es el mismo movimiento del turno, con los nombres de columna de la entidad).
     */
    #movementFromRow(fila: Record<string, unknown>): CashMovement {
      return {
        id: String(fila['id'] ?? '').trim(),
        type: String(fila['tipo'] ?? '').trim().toLowerCase(),
        amount: numero(fila['importe']),
        note: String(fila['nota'] ?? '').trim(),
      };
    }

    /** Abre el motor de DER (si la página no lo trae, el turno se queda en memoria). */
    async #abrirMotor(): Promise<Engine | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(SPECIFIER_DER)) as { crearMotorNavegador?: (opciones: unknown) => Engine };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTITY_SESSIONS, ENTITY_MOVEMENTS] });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }

    /** Guarda la sesión en la base de datos del navegador. */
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
        openIn: this.isOpen ? new Date().toISOString() : '',
        closedIn: this.isClosed ? new Date().toISOString() : '',
      };
      try {
        const guardado = await motor.actualizar(ENTITY_SESSIONS.plural, this.shift, fila);
        if (!guardado) await motor.insertar(ENTITY_SESSIONS.plural, fila);
      } catch {
        /* el motor puede estar cerrado: el turno se queda en memoria */
      }
    }
  }

  define(IswcCashSession);
})();
