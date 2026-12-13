// @contexto INDICE.md · src/components/delivery/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import {
  COURIER_FILTERS,
  filterCouriers,
  minutesSince,
  normalizeCouriers,
  sortCouriers,
} from './utils/courier.js';
import type { Courier, CourierFilter, CourierListEventos, CourierState } from './schemas/courier-list.schemas.js';
import css from 'iswc:css';

/**
 * `<iswc-courier-list>` — the list of couriers: every one with its state (free, busy, resting or offline), the
 * load assigned to it and the last point it reached.
 *
 * It is a Web Component vanilla with Shadow DOM, built on the reactive mould of the kit (`IswcReactive`):
 * states, focus and typed events.
 *
 * The couriers live in the browser database (DER engine, by CDN with the pinned SHA); they are also read from the
 * property `couriers`. The database wins when it has the data.
 *
 *   <iswc-courier-list base="iswc-demo-courier"></iswc-courier-list>
 *
 * Attributes
 *   base     the browser database the list reads (empty = only the property).
 *   couriers the couriers, in JSON (the seed when the database is empty).
 *   filter   the state that is shown (`all` = every state).
 *
 * Properties
 *   couriers Courier[] — the couriers of the list.
 *   base     string — the browser database.
 *   filter   CourierFilter — the state that is shown.
 *
 * Slots
 *   empty    what is painted when there are no couriers.
 *
 * Events
 *   iswc-courier-load   detail: { couriers } — the list was loaded.
 *   iswc-courier-select detail: { courier, state } — a courier was picked.
 *
 * CSS parts: base, summary, summary-label, count, free, list, courier, head, name, badge, phone, zone, data,
 *            load, load-value, last-point, last-point-value, ago, deliveries, pick, empty
 * Custom states: loading (it is reading the database), empty (there are no couriers)
 */
(() => {
  registrarTerminos('es', {
    available: 'Libre',
    busy: 'Ocupado',
    resting: 'En descanso',
    offline: 'Fuera de línea',
    state: 'Estado',
    load: 'Carga asignada',
    lastPoint: 'Último punto',
    deliveries: 'Entregas',
    zone: 'Zona',
    phone: 'Teléfono',
    couriersTitle: 'Repartidores',
    select: 'Seleccionar',
    selectCourier: (name: string) => `Seleccionar a ${name}`,
    ordersOf: (count: number) => `${count} ${count === 1 ? 'pedido' : 'pedidos'}`,
    freeOf: (count: number) => `${count} ${count === 1 ? 'libre' : 'libres'}`,
    minutesAgo: (count: number) => (count >= 60 ? `hace ${Math.floor(count / 60)} h` : `hace ${count} min`),
    noCouriers: 'No hay repartidores',
    noCouriersInState: 'No hay repartidores en este estado',
  });

  /** The DER engine is asked by the alias of the import map (`@der/navegador`): the page resolves it by CDN. */
  const ESPECIFICADOR_DER = '@der/navegador';

  /** The couriers of the delivery (the same ones the testing page seeds). */
  const ENTIDAD_REPARTIDORES = {
    plural: 'repartidor',
    singular: 'repartidor',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        nombre: { type: 'string', length: 60 },
        estado: { type: 'string', length: 20 },
        telefono: { type: 'string', length: 30 },
        zona: { type: 'string', length: 40 },
        carga: { type: 'int' },
        ultimoPunto: { type: 'string', length: 160 },
        ultimoPuntoEn: { type: 'string', length: 40 },
        entregas: { type: 'int' },
        nota: { type: 'string', length: 200 },
      },
    },
  };

  /** The minimum of the DER engine that this piece uses (the browser engine). */
  type Motor = {
    abrir(): Promise<void>;
    listar(plural: string): Promise<Record<string, unknown>[]>;
  };

  /** A row of the browser database (a row comes as a plain object). */
  type Fila = Record<string, unknown>;

  /** How many ticks between two readings of the database (three ticks are thirty seconds). */
  const TICKS_ENTRE_LECTURAS = 3;

  /** How many milliseconds between two paintings (the minutes of the last point change). */
  const MS_ENTRE_PINTADOS = 10000;

  class IswcCourierList extends IswcReactive {
    static override tag = 'iswc-courier-list';
    declare static events: CourierListEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** The couriers of the list (the seed when the database is empty). */
    @prop({ type: 'json', reflect: false }) accessor couriers: Partial<Courier>[] = [];

    /** The browser database the list reads (empty = only the property). */
    @prop({ vacio: true }) accessor base = 'iswc-courier-list';

    /** The state that is shown (`all` = every state). */
    @prop({ enum: COURIER_FILTERS }) accessor filter: CourierFilter = 'all';

    /** The couriers that are shown (the model). */
    #couriers: Courier[] = [];

    /** The instant of the last paint (the minutes of the last point count from here). */
    #now = Date.now();

    /** If the piece is reading the database. */
    #loading = false;

    /** If the data comes from the database (then the property does not change it). */
    #fromDatabase = false;

    /** The engine of the browser database. */
    #motor: Motor | null = null;

    /** The timer of the list (it reads the database and repaints the minutes). */
    #timer: number | null = null;

    override onConnected(): void {
      this.estado('loading', true);
      this.#startTimer();
      void this.#start();
    }

    override onDisconnected(): void {
      this.#stopTimer();
      this.#motor = null;
    }

    override actualizado(): void {
      this.estado('loading', this.#loading);
      this.estado('empty', this.#visible().length === 0);
    }

    /** The couriers that arrive in the property (the database wins when it has the data). */
    @watch('couriers')
    onCouriersChanged(): void {
      if (this.#fromDatabase) return;
      this.#couriers = normalizeCouriers(this.couriers);
      this.solicitarRender();
    }

    /** The state that is shown (it filters the list). */
    @watch('filter')
    onFilterChanged(): void {
      this.solicitarRender();
    }

    // ---- public API ---------------------------------------------------------

    /** The couriers that are shown (a copy: the one who reads it does not touch the model). */
    get couriersOfList(): Courier[] {
      return this.#visible().map((courier) => ({ ...courier }));
    }

    /** The couriers of the list before the filter (a copy). */
    get allCouriers(): Courier[] {
      return this.#couriers.map((courier) => ({ ...courier }));
    }

    /** How many couriers are free. */
    get freeCount(): number {
      return this.#couriers.filter((courier) => (courier.state ?? 'available') === 'available').length;
    }

    /** `true` when there is no courier to see. */
    get empty(): boolean {
      return this.#visible().length === 0;
    }

    /** Picks a courier (the button of the row does it). */
    selectCourier(courierId: string): void {
      const courier = this.#couriers.find((candidate) => candidate.id === courierId);
      if (!courier) return;
      this.emit('iswc-courier-select', { courier: courier.id, state: courier.state ?? 'available' });
    }

    // ---- view ---------------------------------------------------------------

    override render(): Resultado | null {
      const visibles = this.#visible();
      const libres = this.freeCount;
      return html`
        <div class="base" part="base">
          <div class="summary" part="summary">
            <span class="summary-label" part="summary-label">${this.t('couriersTitle')}</span>
            <span class="count" part="count" aria-label=${this.t('couriersTitle')}>${this.#couriers.length}</span>
            <span class="free" part="free">${this.t('freeOf', libres)}</span>
          </div>
          <ul class="list" part="list">
            ${repetir(visibles, (courier: Courier) => courier.id, (courier: Courier) => this.#courierTemplate(courier))}
          </ul>
          <div class="empty" part="empty" ?hidden=${visibles.length > 0}>
            <slot name="empty">${this.#couriers.length ? this.t('noCouriersInState') : this.t('noCouriers')}</slot>
          </div>
        </div>`;
    }

    // ---- private -------------------------------------------------------------

    /** The couriers that are shown (the filter and the order of the list). */
    #visible(): Courier[] {
      return sortCouriers(filterCouriers(this.#couriers, this.filter));
    }

    /** The row of a courier (its name, its state, its load and its last point). */
    #courierTemplate(courier: Courier): Resultado {
      const estado = courier.state ?? 'available';
      const minutos = minutesSince(courier.lastPointAt, this.#now);
      return html`
        <li class="courier" part="courier" data-courier=${courier.id} data-state=${estado}>
          <div class="head" part="head">
            <span class="name" part="name">${courier.name}</span>
            <span class="badge" part="badge" data-state=${estado} aria-label=${this.t('state')}>${this.t(estado)}</span>
          </div>
          <div class="meta" part="meta">
            ${courier.phone ? html`<span class="phone" part="phone" aria-label=${this.t('phone')}>${courier.phone}</span>` : ''}
            ${courier.zone ? html`<span class="zone" part="zone" aria-label=${this.t('zone')}>${courier.zone}</span>` : ''}
          </div>
          <dl class="data" part="data">
            <div class="load" part="load">
              <dt>${this.t('load')}</dt>
              <dd class="load-value" part="load-value">${courier.load ?? 0} ${this.t('ordersOf', courier.load ?? 0)}</dd>
            </div>
            <div class="last-point" part="last-point">
              <dt>${this.t('lastPoint')}</dt>
              <dd class="last-point-value" part="last-point-value">
                ${courier.lastPoint ?? '—'}
                ${minutos ? html`<span class="ago" part="ago">${this.t('minutesAgo', minutos)}</span>` : ''}
              </dd>
            </div>
            <div class="deliveries" part="deliveries">
              <dt>${this.t('deliveries')}</dt>
              <dd>${courier.deliveries ?? 0}</dd>
            </div>
          </dl>
          <button class="pick" part="pick" type="button" aria-label=${this.t('selectCourier', courier.name)} @click=${(): void => this.selectCourier(courier.id)}>
            ${this.t('select')}
          </button>
        </li>`;
    }

    // ---- the data ------------------------------------------------------------

    /** Starts: reads the database and, if there is nothing there, keeps the property. */
    async #start(): Promise<void> {
      const motor = await this.#openEngine();
      this.#motor = motor;
      if (!motor) {
        this.#applyProperties();
        return;
      }
      await this.#read();
    }

    /** Reads the couriers of the database. */
    async #read(): Promise<void> {
      const motor = this.#motor;
      if (!motor) {
        this.#applyProperties();
        return;
      }
      this.#loading = true;
      this.solicitarRender();
      const filas = await motor.listar(ENTIDAD_REPARTIDORES.plural);
      this.#couriers = normalizeCouriers(filas.map((row) => this.#courierOfRow(row)));
      this.#fromDatabase = this.#couriers.length > 0;
      this.#loading = false;
      this.solicitarRender();
      this.emit('iswc-courier-load', { couriers: this.#couriers.length });
    }

    /** Looks again at the database (the last point of the couriers moves). */
    async #poll(): Promise<void> {
      const motor = this.#motor;
      if (!motor) return;
      try {
        const filas = await motor.listar(ENTIDAD_REPARTIDORES.plural);
        this.#couriers = normalizeCouriers(filas.map((row) => this.#courierOfRow(row)));
        this.solicitarRender();
      } catch {
        /* the database could not be read: the list keeps what it has */
      }
    }

    /** Keeps the data of the property (the seed). */
    #applyProperties(): void {
      this.#couriers = normalizeCouriers(this.couriers);
      this.#loading = false;
      this.solicitarRender();
      this.emit('iswc-courier-load', { couriers: this.#couriers.length });
    }

    /** Opens the DER engine (if the page does not bring it, the list keeps the property). */
    async #openEngine(): Promise<Motor | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(ESPECIFICADOR_DER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTIDAD_REPARTIDORES] });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }

    /** A courier of a row of the database. */
    #courierOfRow(row: Fila): Partial<Courier> {
      return {
        id: String(row['id'] ?? ''),
        name: String(row['nombre'] ?? ''),
        state: String(row['estado'] ?? ''),
        phone: String(row['telefono'] ?? ''),
        zone: String(row['zona'] ?? ''),
        load: Number(row['carga'] ?? 0),
        lastPoint: String(row['ultimoPunto'] ?? ''),
        lastPointAt: String(row['ultimoPuntoEn'] ?? ''),
        deliveries: Number(row['entregas'] ?? 0),
        note: String(row['nota'] ?? ''),
      };
    }

    // ---- the timer ------------------------------------------------------------

    /** Starts the timer of the list (it repaints the minutes and reads the database every few seconds). */
    #startTimer(): void {
      if (this.#timer !== null) return;
      let ticks = 0;
      this.#timer = window.setInterval(() => {
        this.#now = Date.now();
        this.solicitarRender();
        ticks += 1;
        if (ticks % TICKS_ENTRE_LECTURAS === 0) void this.#poll();
      }, MS_ENTRE_PINTADOS);
    }

    /** Stops the timer of the list. */
    #stopTimer(): void {
      if (this.#timer === null) return;
      window.clearInterval(this.#timer);
      this.#timer = null;
    }
  }

  define(IswcCourierList);
})();
