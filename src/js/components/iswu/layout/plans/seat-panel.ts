// @contexto INDICE.md · src/components/layout/README.md
import { emit, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type DinerPanel, type AccountDiner, type TablePanelState, type Waiter, type LineAccount, type TablePanel, type SeatPanelEvents } from '../schemas.ts';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { calculateTotals, LineAmount } from '../../cart/utils/cart.js';
import { formatCurrency } from '../../forms/utils/money.js';
import css from 'iswc:css';

/**
 * <iswc-seat-panel> — el panel de una mesa: la abre y la cierra, le asigna el garzón y lista los comensales con su
 * cuenta.
 *
 * La mesa, sus comensales y sus cuentas viven en la base de datos del navegador (motor de DER, por CDN con el SHA
 * pinado). La base manda sobre los atributos.
 *
 *   <iswc-seat-panel base="salon" mesa="m2"></iswc-seat-panel>
 *
 * Atributos <iswc-seat-panel>
 *   base       nombre de la base DER donde se lee y se guarda (por defecto 'iswc-seat-panel').
 *   mesa       el id de la mesa del panel (vacío = la mesa sin id).
 *   numero     el número de la mesa (vacío = no se dice; la base manda).
 *   sector     el sector de la mesa (vacío = no se dice; la base manda).
 *   garzones   los garzones que se pueden asignar (JSON; la base manda).
 *   comensales los comensales de la mesa (JSON; la base manda).
 *   cuentas    las líneas de la cuenta de cada comensal (JSON; la base manda).
 *   currency   la moneda de las cuentas (por defecto 'USD').
 *   decimals   los decimales de las cuentas (por defecto 2).
 *
 * Eventos
 *   iswc-seat-panel-open    detail: { mesa, garzon } — se abrió la mesa.
 *   iswc-seat-panel-close   detail: { mesa, total } — se cerró la mesa.
 *   iswc-seat-panel-garzon  detail: { mesa, garzon } — se asignó el garzón.
 *   iswc-seat-panel-change  detail: { mesa, estado, garzon, comensales, total } — cambió el panel.
 *
 * CSS Parts
 *   iswc-seat-panel: ::part(base) ::part(cabecera) ::part(mesa) ::part(acciones) ::part(abrir) ::part(cerrar)
 *                    ::part(garzones) ::part(garzon) ::part(comensales) ::part(comensal) ::part(nombre)
 *                    ::part(cuenta) ::part(total)
 */

registrarTerminos('es', {
  abrirMesa: 'Abrir mesa',
  cerrarMesa: 'Cerrar mesa',
  garzonesDe: 'Garzón de la mesa',
  sinGarzon: 'Sin garzón',
  comensalesDe: 'Comensales de la mesa',
  sinComensales: 'Todavía no hay comensales sentados en la mesa',
  cuentaDe: (nombre: string) => `Cuenta de ${nombre}`,
  totalOf: 'Total de la mesa',
  tableOpen: 'Mesa abierta',
  tableClosed: 'Mesa cerrada',
  waiterOf: (nombre: string) => `Garzón ${nombre}`,
  mesaDe: (numero: string) => `Mesa ${numero}`,
});

/** Los estados de la mesa en el panel. */
const States: readonly TablePanelState[] = ['libre', 'ocupada'];

/** El motor de DER se pide por el alias del import map (`@der/navegador`): la pagina lo resuelve por CDN. */
const SPECIFIER_DER = '@der/navegador';

/** La entidad de las mesas (la misma que siembra la pagina de prueba). */
const ENTITY_TABLES = {
  plural: 'mesas',
  singular: 'mesa',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      numero: { type: 'string', length: 20 },
      capacidad: { type: 'int' },
      sector: { type: 'string', length: 40 },
      estado: { type: 'string', length: 20 },
      garzon_id: { type: 'string', length: 40 },
    },
  },
};

/** La entidad de los comensales sentados en la mesa. */
const ENTITY_DINERS = {
  plural: 'comensales',
  singular: 'comensal',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      mesa_id: { type: 'string', length: 40 },
      nombre: { type: 'string', length: 60 },
    },
  },
};

/** La entidad de las líneas de la cuenta (una por comensal). */
const ENTITY_ACCOUNTS = {
  plural: 'cuentas',
  singular: 'cuenta',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      mesa_id: { type: 'string', length: 40 },
      comensal_id: { type: 'string', length: 40 },
      nombre: { type: 'string', length: 80 },
      precio: { type: 'num' },
      cantidad: { type: 'int' },
      descuento: { type: 'num' },
    },
  },
};

/** La entidad de los garzones (a quién se le puede asignar la mesa). */
const ENTITY_WAITERS = {
  plural: 'garzones',
  singular: 'garzon',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      nombre: { type: 'string', length: 60 },
    },
  },
};

/** Lo mínimo del motor de DER que usa esta pieza (el motor de navegador). */
type Engine = { abrir(): Promise<void>; listar(plural: string): Promise<Record<string, unknown>[]>; insertar(plural: string, fila: Record<string, unknown>): Promise<Record<string, unknown>>; actualizar(plural: string, id: string, cambios: Record<string, unknown>): Promise<Record<string, unknown> | null>; };

class IswcSeatPanel extends IswcReactive {
  static override tag = 'iswc-seat-panel';
  declare static events: SeatPanelEvents;
  static override css = css;
  static override deps = ['iswc-table-chip'];

  /** La base de datos (el namespace del motor de DER). */
  @prop() accessor base = 'iswc-seat-panel';

  /** El id de la mesa del panel (vacío = la mesa sin id). */
  @prop({ vacio: true }) accessor mesa = '';

  /** El número de la mesa (vacío = no se dice; la base manda). */
  @prop({ vacio: true }) accessor numero = '';

  /** El sector de la mesa (vacío = no se dice; la base manda). */
  @prop({ vacio: true }) accessor sector = '';

  /** Los garzones que se pueden asignar a la mesa (la semilla; la base manda). */
  @prop({ type: 'json', attr: false }) accessor garzones: Waiter[] = [];

  /** Los comensales sentados en la mesa (la semilla; la base manda). */
  @prop({ type: 'json', attr: false }) accessor comensales: DinerPanel[] = [];

  /** Las líneas de la cuenta de cada comensal (la semilla; la base manda). */
  @prop({ type: 'json', attr: false }) accessor cuentas: LineAccount[] = [];

  /** La moneda de las cuentas. */
  @prop() accessor currency = 'USD';

  /** Los decimales de las cuentas. */
  @prop({ type: 'num' }) accessor decimals = 2;

  /** La mesa que se ve. */
  #mesa: TablePanel = { id: '', numero: '', capacidad: 0, sector: '', estado: 'libre', waiterId: '' };

  /** Los comensales que se ven. */
  #comensales: DinerPanel[] = [];

  /** Las líneas de la cuenta que se ven. */
  #cuentas: LineAccount[] = [];

  /** La lista de garzones que se ve. */
  #garzones: Waiter[] = [];

  /** Si los datos vienen de la base de datos (entonces la base manda sobre las semillas). */
  #desdeBase = false;

  #motor: Engine | null = null;

  override onConnected(): void {
    void this.#arrancar();
  }

  override onDisconnected(): void {
    this.#motor = null;
  }

  override actualizado(): void {
    this.estado('abierta', this.#mesa.estado === 'ocupada');
    this.estado('cerrada', this.#mesa.estado === 'libre');
    this.estado('vacia', this.#comensales.length === 0);
  }

  /** La mesa que se ve (la de la base si la hay, si no la de los atributos). */
  get tableCurrent(): TablePanel {
    return { ...this.#mesa };
  }

  /** Los comensales que se ven. */
  get PanelDiners(): DinerPanel[] {
    return this.#comensales.map((c) => ({ ...c }));
  }

  /** La cuenta de cada comensal (con lo que suman sus líneas). */
  get PanelAccounts(): AccountDiner[] {
    return this.#comensales.map((comensal) => {
      const suyas = this.#cuentas.filter((c) => c.dinerId === comensal.id);
      const importe = suyas.reduce((suma, linea) => suma + LineAmount(this.#cartLine(linea)), 0);
      return { id: comensal.id, nombre: comensal.nombre, lineas: suyas.length, importe };
    });
  }

  /** Lo que hay que cobrar en la mesa (todas las cuentas juntas). */
  get totalTable(): number {
    const totales = calculateTotals(this.#cuentas.map((c) => this.#cartLine(c)));
    return totales.total;
  }

  /** Los garzones que se ven. */
  get PanelWaiters(): Waiter[] {
    return this.#garzones.map((g) => ({ ...g }));
  }

  // ---- las semillas ----

  /** Los garzones de la semilla (si la base no los trae). */
  @watch('garzones') onChangeWaiters(): void {
    if (this.#desdeBase) return;
    this.#garzones = this.#normalizeWaiters(this.garzones);
    this.solicitarRender();
  }

  /** Los comensales de la semilla (si la base no los trae). */
  @watch('comensales') onChangeDiners(): void {
    if (this.#desdeBase) return;
    this.#comensales = this.#normalizeDiners(this.comensales);
    this.solicitarRender();
  }

  /** Las cuentas de la semilla (si la base no las trae). */
  @watch('cuentas') onChangeAccounts(): void {
    if (this.#desdeBase) return;
    this.#cuentas = this.#normalizeAccounts(this.cuentas);
    this.solicitarRender();
  }

  // ---- el pintado ----

  override render(): Resultado | null {
    const abierta = this.#mesa.estado === 'ocupada';
    const cuentas = this.PanelAccounts;
    const total = this.totalTable;
    return html`
      <section class="base" part="base" aria-label=${this.t('mesaDe', this.#mesa.numero || '—')}>
        <header class="cabecera" part="cabecera">
          <iswc-table-chip
            part="mesa"
            base=${this.base}
            numero=${this.#mesa.numero}
            capacidad=${String(this.#mesa.capacidad)}
            comensales=${String(this.#comensales.length)}
            sector=${this.#mesa.sector}
            estado=${abierta ? 'ocupada' : 'libre'}
          ></iswc-table-chip>
          <div class="acciones" part="acciones">
            <button
              class="abrir"
              part="abrir"
              type="button"
              ?hidden=${abierta}
              @click=${() => this.#abrir()}
            >${this.t('abrirMesa')}</button>
            <button
              class="cerrar"
              part="cerrar"
              type="button"
              ?hidden=${!abierta}
              @click=${() => this.#cerrar()}
            >${this.t('cerrarMesa')}</button>
          </div>
        </header>

        <div class="garzones" part="garzones" role="group" aria-label=${this.t('garzonesDe')}>
          ${repetir(this.#garzones, (g) => g.id, (g) => html`
            <button
              class="garzon"
              part="garzon"
              type="button"
              data-id=${g.id}
              aria-pressed=${this.#mesa.waiterId === g.id ? 'true' : 'false'}
              @click=${() => this.#asignar(g)}
            >${g.nombre}</button>`)}
          <span class="sin-garzon" ?hidden=${this.#mesa.waiterId !== ''}>${this.t('sinGarzon')}</span>
        </div>

        <ul class="comensales" part="comensales" aria-label=${this.t('comensalesDe')}>
          ${repetir(cuentas, (c) => c.id, (c) => html`
            <li class="comensal" part="comensal" data-id=${c.id}>
              <span class="nombre" part="nombre">${c.nombre}</span>
              <span class="cuenta" part="cuenta" aria-label=${this.t('cuentaDe', c.nombre)}>${this.#importe(c.importe)}</span>
            </li>`)}
        </ul>
        <p class="vacio" ?hidden=${cuentas.length > 0}>${this.t('sinComensales')}</p>

        <p class="total" part="total" role="status" aria-live="polite">
          <span class="total-etiqueta">${this.t('totalOf')}</span>
          <span class="total-importe">${this.#importe(total)}</span>
        </p>
      </section>
    `;
  }

  // ---- los datos ----

  /** Arranca: lee la mesa, sus comensales, sus cuentas y los garzones de la base de datos del navegador. */
  async #arrancar(): Promise<void> {
    this.#mesa = this.#AttributesTable();
    this.#comensales = this.#normalizeDiners(this.comensales);
    this.#cuentas = this.#normalizeAccounts(this.cuentas);
    this.#garzones = this.#normalizeWaiters(this.garzones);
    const motor = await this.#abrirMotor();
    this.#motor = motor;
    if (!motor) {
      this.solicitarRender();
      return;
    }
    const mesas = await motor.listar(ENTITY_TABLES.plural);
    const fila = mesas.find((f) => String(f['id'] ?? '') === this.mesa);
    if (fila) this.#mesa = this.#RowTable(fila);
    const comensales = await motor.listar(ENTITY_DINERS.plural);
    const cuentas = await motor.listar(ENTITY_ACCOUNTS.plural);
    const garzones = await motor.listar(ENTITY_WAITERS.plural);
    this.#comensales = this.#normalizeDiners(
      comensales.filter((f) => String(f['mesa_id'] ?? '') === this.mesa).map((f) => ({ id: String(f['id'] ?? ''), nombre: String(f['nombre'] ?? '') })),
    );
    this.#cuentas = this.#normalizeAccounts(
      cuentas.filter((f) => String(f['mesa_id'] ?? '') === this.mesa).map((f) => this.#RowAccount(f)),
    );
    this.#garzones = this.#normalizeWaiters(garzones.map((f) => ({ id: String(f['id'] ?? ''), nombre: String(f['nombre'] ?? '') })));
    this.#desdeBase = true;
    this.solicitarRender();
  }

  async #abrirMotor(): Promise<Engine | null> {
    try {
      const mod = (await import(SPECIFIER_DER)) as { crearMotorNavegador?: (opciones: unknown) => Engine };
      if (typeof mod.crearMotorNavegador !== 'function') return null;
      const motor = mod.crearMotorNavegador({
        base: this.base,
        entidades: [ENTITY_TABLES, ENTITY_DINERS, ENTITY_ACCOUNTS, ENTITY_WAITERS],
      });
      await motor.abrir();
      return motor;
    } catch {
      return null;
    }
  }

  /** La mesa que piden los atributos. */
  #AttributesTable(): TablePanel {
    return {
      id: this.mesa,
      numero: this.numero,
      capacidad: 0,
      sector: this.sector,
      estado: 'libre',
      waiterId: '',
    };
  }

  /** Una mesa tal como está en la base de datos. */
  #RowTable(fila: Record<string, unknown>): TablePanel {
    const estado = String(fila['estado'] ?? 'libre');
    return {
      id: String(fila['id'] ?? ''),
      numero: String(fila['numero'] ?? ''),
      capacidad: Math.max(0, Number(fila['capacidad'] ?? 0)),
      sector: String(fila['sector'] ?? ''),
      estado: (States as readonly string[]).includes(estado) ? (estado as TablePanelState) : 'libre',
      waiterId: String(fila['garzon_id'] ?? ''),
    };
  }

  /** Una línea de la cuenta tal como está en la base de datos. */
  #RowAccount(fila: Record<string, unknown>): LineAccount {
    return {
      id: String(fila['id'] ?? ''),
      dinerId: String(fila['comensal_id'] ?? ''),
      nombre: String(fila['nombre'] ?? ''),
      precio: Math.max(0, Number(fila['precio'] ?? 0)),
      cantidad: Math.max(1, Math.trunc(Number(fila['cantidad'] ?? 1))),
      descuento: Math.max(0, Number(fila['descuento'] ?? 0)),
    };
  }

  /** Los comensales que llegan, con sus valores por defecto. */
  #normalizeDiners(comensales: DinerPanel[]): DinerPanel[] {
    return (comensales ?? []).map((comensal, indice) => ({
      id: String(comensal?.id ?? `comensal-${indice + 1}`),
      nombre: String(comensal?.nombre ?? ''),
    }));
  }

  /** Las cuentas que llegan, con sus valores por defecto. */
  #normalizeAccounts(cuentas: LineAccount[]): LineAccount[] {
    return (cuentas ?? []).map((cuenta, indice) => ({
      id: String(cuenta?.id ?? `cuenta-${indice + 1}`),
      dinerId: String(cuenta?.dinerId ?? ''),
      nombre: String(cuenta?.nombre ?? ''),
      precio: Math.max(0, Number(cuenta?.precio ?? 0)),
      cantidad: Math.max(1, Math.trunc(Number(cuenta?.cantidad ?? 1))),
      descuento: Math.max(0, Number(cuenta?.descuento ?? 0)),
    }));
  }

  /** Los garzones que llegan, con sus valores por defecto. */
  #normalizeWaiters(garzones: Waiter[]): Waiter[] {
    return (garzones ?? []).map((garzon, indice) => ({
      id: String(garzon?.id ?? `garzon-${indice + 1}`),
      nombre: String(garzon?.nombre ?? ''),
    }));
  }

  /** Una línea de la cuenta en la forma de una línea del carrito (para sumar con sus reglas). */
  #cartLine(linea: LineAccount): { id: string; nombre: string; precio: number; cantidad: number; descuento?: number } {
    return {
      id: linea.id,
      nombre: linea.nombre || linea.dinerId,
      precio: linea.precio,
      cantidad: linea.cantidad,
      descuento: linea.descuento,
    };
  }

  // ---- la interacción ----

  /** Abre la mesa (y avisa). */
  #abrir = async (): Promise<void> => {
    this.#mesa = { ...this.#mesa, estado: 'ocupada' };
    this.solicitarRender();
    await this.#saveTable();
    emit(this, 'iswc-seat-panel-open', { mesa: this.#mesa.id, garzon: this.#mesa.waiterId });
    this.#notifyChange();
  };

  /** Cierra la mesa (y avisa de lo que había que cobrar). */
  #cerrar = async (): Promise<void> => {
    const total = this.totalTable;
    this.#mesa = { ...this.#mesa, estado: 'libre' };
    this.solicitarRender();
    await this.#saveTable();
    emit(this, 'iswc-seat-panel-close', { mesa: this.#mesa.id, total });
    this.#notifyChange();
  };

  /** Asigna el garzón de la mesa (y avisa). */
  #asignar = async (garzon: Waiter): Promise<void> => {
    this.#mesa = { ...this.#mesa, waiterId: garzon.id };
    this.solicitarRender();
    await this.#saveTable();
    emit(this, 'iswc-seat-panel-garzon', { mesa: this.#mesa.id, garzon: garzon.id });
    this.#notifyChange();
  };

  /** Avisa de que el panel cambió. */
  #notifyChange(): void {
    emit(this, 'iswc-seat-panel-change', {
      mesa: this.#mesa.id,
      estado: this.#mesa.estado,
      garzon: this.#mesa.waiterId,
      comensales: this.#comensales.length,
      total: this.totalTable,
    });
  }

  /** Guarda la mesa (el estado y el garzón). */
  async #saveTable(): Promise<void> {
    if (!this.#motor || !this.#mesa.id) return;
    const fila = {
      id: this.#mesa.id,
      numero: this.#mesa.numero,
      capacidad: this.#mesa.capacidad,
      sector: this.#mesa.sector,
      estado: this.#mesa.estado,
      garzon_id: this.#mesa.waiterId,
    };
    try {
      const guardado = await this.#motor.actualizar(ENTITY_TABLES.plural, this.#mesa.id, fila);
      if (!guardado) await this.#motor.insertar(ENTITY_TABLES.plural, fila);
    } catch {
      /* el motor puede estar cerrado: el estado sigue en memoria */
    }
  }

  /** El importe con su moneda. */
  #importe(valor: number): string {
    return formatCurrency(valor, this.currency, this.locale, this.decimals);
  }
}

define(IswcSeatPanel, 'IswcSeatPanel');
