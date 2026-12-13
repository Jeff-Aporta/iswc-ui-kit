// @contexto INDICE.md · src/components/kds/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import {
  DEFAULT_WARNING_MINUTES,
  elapsedMinutes,
  formatStopwatch,
  normalizeItems,
  normalizeOrders,
  normalizeStations,
  sentAt,
  ticketsByStation,
  ticketsOfStation,
} from './utils/kds.js';
import type { KdsBoardEventos, Order, OrderItem, Station, Ticket } from './schemas/kds-board.schemas.js';
import css from 'iswc:css';

/**
 * `<iswc-kds-board>` — the kitchen display: one column per station, with the stopwatch of every order,
 * the delay alert, the bell of the new order and the marking of "ready".
 *
 * It is a Web Component vanilla with Shadow DOM, built on the reactive mould of the kit (`IswcReactive`):
 * states, focus and typed events.
 *
 * The stations, the orders and their items live in the browser database (DER engine, by CDN with the
 * pinned SHA); they are also read from the properties `stations`, `orders` and `items`. The database wins
 * when it has the data.
 *
 *   <iswc-kds-board base="iswc-demo-kds" warning-minutes="8"></iswc-kds-board>
 *
 * Attributes
 *   base            the browser database the board reads (empty = only the properties).
 *   stations        the stations, in JSON (the seed when the database is empty).
 *   orders          the orders, in JSON (the seed when the database is empty).
 *   items           the items of the orders, in JSON (the seed when the database is empty).
 *   warning-minutes the minutes after which an order is late (by default 10; the station can say otherwise).
 *   bell            if the bell rings when a new order arrives (by default, yes).
 *   sound           if the bell sounds (by default, yes; the event is emitted anyway).
 *
 * Properties
 *   stations        Station[] — the stations of the columns.
 *   orders          Order[] — the orders of the kitchen.
 *   items           OrderItem[] — the items of the orders.
 *   base            string — the browser database.
 *   warningMinutes  number — the minutes of the delay alert.
 *   bell            boolean — if the bell rings with a new order.
 *   sound           boolean — if the bell sounds.
 *
 * Slots
 *   empty      what is painted when there are no orders.
 *   station    what is painted under the header of a column.
 *
 * Events
 *   iswc-kds-load   detail: { orders, stations } — the board was loaded.
 *   iswc-kds-ready  detail: { order, station, items } — an order was marked as ready.
 *   iswc-kds-bell   detail: { station, order } — the bell rang.
 *   iswc-kds-alert  detail: { order, station, minutes } — an order passed the delay threshold.
 *
 * CSS parts: base, columns, column, column-head, column-title, count, bell, tickets, ticket, ticket-head,
 *            table, channel, guest, stopwatch, alert, items, item, item-quantity, item-name, item-note,
 *            actions, ready, empty
 * Custom states: loading (it is reading the database), empty (there are no orders), delayed (an order is late)
 */
(() => {
  registrarTerminos('es', {
    station: 'Estación',
    order: 'Comanda',
    table: 'Mesa',
    channel: 'Canal',
    guest: 'Comensal',
    stopwatch: 'Cronómetro',
    delay: 'Retraso',
    delayedBy: (minutes: number) => `retraso de ${minutes} min`,
    newOrder: 'Pedido nuevo',
    bell: 'Timbre',
    callStation: 'Llamar a la estación',
    markReady: 'Marcar como listo',
    ready: 'Listo',
    high: 'Prioridad',
    noOrders: 'No hay comandas',
    orderNumber: (id: string) => `#${id}`,
    itemsOf: (count: number) => `${count} ${count === 1 ? 'ítem' : 'ítems'}`,
    pendingOf: (count: number) => `${count} ${count === 1 ? 'comanda' : 'comandas'}`,
  });

  /** The DER engine is asked by the alias of the import map (`@der/navegador`): the page resolves it by CDN. */
  const ESPECIFICADOR_DER = '@der/navegador';

  /** The stations of the kitchen (the same ones the testing page seeds). */
  const ENTIDAD_ESTACIONES = {
    plural: 'estaciones',
    singular: 'estacion',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        nombre: { type: 'string', length: 60 },
        orden: { type: 'int' },
        avisoMinutos: { type: 'int' },
      },
    },
  };

  /** The orders of the kitchen (the same ones the testing page seeds). */
  const ENTIDAD_COMANDAS = {
    plural: 'comandas',
    singular: 'comanda',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        mesa: { type: 'string', length: 40 },
        canal: { type: 'string', length: 40 },
        comensal: { type: 'string', length: 60 },
        nota: { type: 'string', length: 200 },
        estado: { type: 'string', length: 20 },
        prioridad: { type: 'string', length: 20 },
        enviadoEn: { type: 'string', length: 40 },
      },
    },
  };

  /** The items of the orders (the same ones the testing page seeds). */
  const ENTIDAD_ITEMS = {
    plural: 'comanda_items',
    singular: 'comanda_item',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        comandaId: { type: 'string', length: 40 },
        nombre: { type: 'string', length: 80 },
        cantidad: { type: 'int' },
        nota: { type: 'string', length: 160 },
        estacionId: { type: 'string', length: 40 },
        estado: { type: 'string', length: 20 },
      },
    },
  };

  /** The minimum of the DER engine that this piece uses (the browser engine). */
  type Motor = {
    abrir(): Promise<void>;
    listar(plural: string): Promise<Record<string, unknown>[]>;
    actualizar?(plural: string, pk: string, datos: Record<string, unknown>): Promise<unknown>;
  };

  /** A row of the browser database (a row comes as a plain object). */
  type Fila = Record<string, unknown>;

  class IswcKdsBoard extends IswcReactive {
    static override tag = 'iswc-kds-board';
    declare static events: KdsBoardEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** The stations of the columns (the seed when the database is empty). */
    @prop({ type: 'json', reflect: false }) accessor stations: Partial<Station>[] = [];

    /** The orders of the kitchen (the seed when the database is empty). */
    @prop({ type: 'json', reflect: false }) accessor orders: Partial<Order>[] = [];

    /** The items of the orders (the seed when the database is empty). */
    @prop({ type: 'json', reflect: false }) accessor items: Partial<OrderItem>[] = [];

    /** The browser database the board reads (empty = only the properties). */
    @prop({ vacio: true }) accessor base = 'iswc-kds-board';

    /** The minutes after which an order is late (the station can say otherwise). */
    @prop({ type: 'num' }) accessor warningMinutes = DEFAULT_WARNING_MINUTES;

    /** If the bell rings when a new order arrives (the attribute, by presence, only turns it on). */
    @prop({ type: 'bool', reflect: false }) accessor bell = true;

    /** If the bell sounds (the event is emitted anyway). */
    @prop({ type: 'bool', reflect: false }) accessor sound = true;

    /** The stations that are shown. */
    #stations: Station[] = [];

    /** The orders that are shown. */
    #orders: Order[] = [];

    /** The items that are shown. */
    #items: OrderItem[] = [];

    /** The instant of the last paint (the stopwatch counts from here). */
    #now = Date.now();

    /** If the piece is reading the database. */
    #loading = false;

    /** If the data comes from the database (then the properties do not change it). */
    #fromDatabase = false;

    /** The orders already seen (the ones that arrive later ring the bell). */
    #seen = new Set<string>();

    /** The orders that already raised the delay alert (the alert is raised once). */
    #alerted = new Set<string>();

    /** The engine of the browser database. */
    #motor: Motor | null = null;

    /** The timer of the stopwatch (one tick per second). */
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
      this.estado('empty', this.#tickets().length === 0);
      this.estado('delayed', this.#tickets().some((ticket) => ticket.delayed));
    }

    /** The stations that arrive in the property (the database wins when it has the data). */
    @watch('stations')
    onStationsChanged(): void {
      if (this.#fromDatabase) return;
      this.#stations = normalizeStations(this.stations);
      this.solicitarRender();
    }

    /** The orders that arrive in the property (the database wins when it has the data). */
    @watch('orders')
    onOrdersChanged(): void {
      if (this.#fromDatabase) return;
      this.#orders = normalizeOrders(this.orders);
      this.solicitarRender();
    }

    /** The items that arrive in the property (the database wins when it has the data). */
    @watch('items')
    onItemsChanged(): void {
      if (this.#fromDatabase) return;
      this.#items = normalizeItems(this.items);
      this.solicitarRender();
    }

    // ---- public API ---------------------------------------------------------

    /** The stations of the columns (a copy: the one who reads it does not touch the model). */
    get stationsOfBoard(): Station[] {
      return this.#stations.map((station) => ({ ...station }));
    }

    /** The orders of the kitchen (a copy). */
    get ordersOfBoard(): Order[] {
      return this.#orders.map((order) => ({ ...order }));
    }

    /** The items of the orders (a copy). */
    get itemsOfBoard(): OrderItem[] {
      return this.#items.map((item) => ({ ...item }));
    }

    /** The tickets of the board (the pending order of each station). */
    get tickets(): Ticket[] {
      return this.#tickets();
    }

    /** The tickets of one station (the column). */
    ticketsOf(stationId: string): Ticket[] {
      return ticketsOfStation(this.#tickets(), stationId);
    }

    /** `true` when there are no pending orders. */
    get empty(): boolean {
      return this.#tickets().length === 0;
    }

    /** The orders that are late (the delay alert). */
    get delayed(): Ticket[] {
      return this.#tickets().filter((ticket) => ticket.delayed);
    }

    /** The minutes that have passed since the order was sent (the delay). */
    minutesOf(orderId: string): number {
      const order = this.#orders.find((candidate) => candidate.id === orderId);
      if (!order) return 0;
      return elapsedMinutes(sentAt(order.sentAt), this.#now);
    }

    /** Marks an order as ready (the button of the ticket does it). */
    async markReady(orderId: string, stationId: string): Promise<void> {
      const order = this.#orders.find((candidate) => candidate.id === orderId);
      if (!order) return;
      const items = this.#items.filter((item) => item.orderId === orderId && item.stationId === stationId && item.state !== 'ready');
      if (!items.length) return;
      for (const item of items) {
        item.state = 'ready';
        await this.#saveItem(item);
      }
      const pending = this.#items.filter((item) => item.orderId === orderId && item.state !== 'ready');
      if (!pending.length) {
        order.state = 'ready';
        await this.#saveOrder(order);
      }
      this.solicitarRender();
      this.emit('iswc-kds-ready', { order: orderId, station: stationId, items: items.length });
    }

    /** Rings the bell of a station (the button of the column does it). */
    callStation(stationId: string, orderId = ''): void {
      this.#ring();
      this.emit('iswc-kds-bell', { station: stationId, order: orderId });
    }

    // ---- view ---------------------------------------------------------------

    override render(): Resultado | null {
      const tickets = this.#tickets();
      return html`
        <div class="base" part="base">
          <p class="aviso" part="aviso" role="status" aria-live="polite">${this.#aviso(tickets)}</p>
          <div class="columns" part="columns">
            ${repetir(this.#stations, (station: Station) => station.id, (station: Station) => this.#columnTemplate(station, tickets))}
          </div>
          <div class="empty" part="empty" ?hidden=${tickets.length > 0}>
            <slot name="empty">${this.t('noOrders')}</slot>
          </div>
        </div>`;
    }

    // ---- private -------------------------------------------------------------

    /** The tickets of the board (the pending orders grouped by station). */
    #tickets(): Ticket[] {
      return ticketsByStation(this.#orders, this.#items, this.#stations, this.#now, this.warningMinutes);
    }

    /** The column of a station (its header, its bell and its tickets). */
    #columnTemplate(station: Station, tickets: Ticket[]): Resultado {
      const propios = ticketsOfStation(tickets, station.id);
      return html`
        <section class="column" part="column" aria-label=${station.name}>
          <header class="column-head" part="column-head">
            <h2 class="column-title" part="column-title">${station.name}</h2>
            <span class="count" part="count" aria-label=${this.t('pendingOf', propios.length)}>${propios.length}</span>
            <button class="bell" part="bell" type="button" aria-label=${this.t('callStation')} @click=${(): void => this.callStation(station.id)}>${this.t('bell')}</button>
          </header>
          <slot name="station"></slot>
          <ul class="tickets" part="tickets">
            ${repetir(propios, (ticket: Ticket) => `${ticket.station.id}:${ticket.order.id}`, (ticket: Ticket) => this.#ticketTemplate(ticket))}
          </ul>
        </section>`;
    }

    /** The ticket of an order (its head, its items and the button of "ready"). */
    #ticketTemplate(ticket: Ticket): Resultado {
      const order = ticket.order;
      return html`
        <li class=${`ticket ${ticket.delayed ? 'delayed' : ''}`} part="ticket" data-order=${order.id}>
          <article class="ticket-head" part="ticket-head" aria-label=${this.t('orderNumber', order.id)}>
            <span class="table" part="table">${order.table ?? ''}</span>
            <span class="channel" part="channel">${order.channel ?? ''}</span>
            <span class="guest" part="guest">${order.guest ?? ''}</span>
            <span class="stopwatch" part="stopwatch" aria-label=${this.t('stopwatch')}>${formatStopwatch(ticket.seconds)}</span>
            ${ticket.high ? html`<span class="high" part="high">${this.t('high')}</span>` : ''}
          </article>
          ${ticket.delayed ? html`<p class="alert" part="alert">${this.t('delayedBy', ticket.minutes)}</p>` : ''}
          <ul class="items" part="items">
            ${repetir(ticket.items, (item: OrderItem) => item.id, (item: OrderItem) => this.#itemTemplate(item))}
          </ul>
          <div class="actions" part="actions">
            <button class="ready" part="ready" type="button" @click=${(): void => void this.markReady(order.id, ticket.station.id)}>${this.t('markReady')}</button>
          </div>
        </li>`;
    }

    /** An item of the order (the dish, how many and the note). */
    #itemTemplate(item: OrderItem): Resultado {
      return html`
        <li class="item" part="item">
          <span class="item-quantity" part="item-quantity">${item.quantity ?? 1}×</span>
          <span class="item-name" part="item-name">${item.name}</span>
          ${item.note ? html`<span class="item-note" part="item-note">${item.note}</span>` : ''}
        </li>`;
    }

    /** The notice of the board (the new order and the delay). */
    #aviso(tickets: Ticket[]): string {
      const tarde = tickets.find((ticket) => ticket.delayed);
      if (tarde) return `${this.t('delay')}: ${this.t('delayedBy', tarde.minutes)}`;
      return '';
    }

    // ---- the data ------------------------------------------------------------

    /** Starts: reads the database and, if there is nothing there, keeps the properties. */
    async #start(): Promise<void> {
      const motor = await this.#openEngine();
      this.#motor = motor;
      if (!motor) {
        this.#applyProperties();
        return;
      }
      await this.#read();
    }

    /** Reads the stations, the orders and the items of the database. */
    async #read(): Promise<void> {
      const motor = this.#motor;
      if (!motor) {
        this.#applyProperties();
        return;
      }
      this.#loading = true;
      this.solicitarRender();
      const stations = await motor.listar(ENTIDAD_ESTACIONES.plural);
      const orders = await motor.listar(ENTIDAD_COMANDAS.plural);
      const items = await motor.listar(ENTIDAD_ITEMS.plural);
      this.#stations = normalizeStations(stations.map((row) => this.#stationOfRow(row)));
      this.#orders = normalizeOrders(orders.map((row) => this.#orderOfRow(row)));
      this.#items = normalizeItems(items.map((row) => this.#itemOfRow(row)));
      this.#fromDatabase = this.#stations.length > 0 || this.#orders.length > 0;
      this.#loading = false;
      this.solicitarRender();
      this.#checkAlerts();
      this.#announceNew(this.#orders);
      this.emit('iswc-kds-load', { orders: this.#orders.length, stations: this.#stations.length });
    }

    /** Looks for the orders that arrived after the last paint (the bell of the new order). */
    async #poll(): Promise<void> {
      const motor = this.#motor;
      if (!motor) return;
      try {
        const orders = normalizeOrders((await motor.listar(ENTIDAD_COMANDAS.plural)).map((row) => this.#orderOfRow(row)));
        const items = normalizeItems((await motor.listar(ENTIDAD_ITEMS.plural)).map((row) => this.#itemOfRow(row)));
        this.#orders = orders;
        this.#items = items;
        this.solicitarRender();
        this.#announceNew(orders);
      } catch {
        /* the database could not be read: the board keeps what it has */
      }
    }

    /** Keeps the data of the properties (the seed). */
    #applyProperties(): void {
      this.#stations = normalizeStations(this.stations);
      this.#orders = normalizeOrders(this.orders);
      this.#items = normalizeItems(this.items);
      this.#loading = false;
      this.solicitarRender();
      this.emit('iswc-kds-load', { orders: this.#orders.length, stations: this.#stations.length });
    }

    /** Opens the DER engine (if the page does not bring it, the board keeps the properties). */
    async #openEngine(): Promise<Motor | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(ESPECIFICADOR_DER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTIDAD_ESTACIONES, ENTIDAD_COMANDAS, ENTIDAD_ITEMS] });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }

    /** A station of a row of the database. */
    #stationOfRow(row: Fila): Partial<Station> {
      return {
        id: String(row['id'] ?? ''),
        name: String(row['nombre'] ?? ''),
        order: Number(row['orden'] ?? 0),
        warningMinutes: Number(row['avisoMinutos'] ?? 0),
      };
    }

    /** An order of a row of the database. */
    #orderOfRow(row: Fila): Partial<Order> {
      return {
        id: String(row['id'] ?? ''),
        table: String(row['mesa'] ?? '') || undefined,
        channel: String(row['canal'] ?? '') || undefined,
        guest: String(row['comensal'] ?? '') || undefined,
        note: String(row['nota'] ?? '') || undefined,
        state: String(row['estado'] ?? '') === 'listo' ? 'ready' : 'pending',
        priority: String(row['prioridad'] ?? '') === 'alta' ? 'high' : 'normal',
        sentAt: String(row['enviadoEn'] ?? '') || undefined,
      };
    }

    /** An item of a row of the database. */
    #itemOfRow(row: Fila): Partial<OrderItem> {
      return {
        id: String(row['id'] ?? ''),
        orderId: String(row['comandaId'] ?? ''),
        name: String(row['nombre'] ?? ''),
        stationId: String(row['estacionId'] ?? ''),
        quantity: Number(row['cantidad'] ?? 1),
        note: String(row['nota'] ?? '') || undefined,
        state: String(row['estado'] ?? '') === 'listo' ? 'ready' : 'pending',
      };
    }

    /** Saves the state of an item in the database (if there is a database). */
    async #saveItem(item: OrderItem): Promise<void> {
      const motor = this.#motor;
      if (!motor?.actualizar) return;
      try {
        await motor.actualizar(ENTIDAD_ITEMS.plural, item.id, { estado: 'listo' });
      } catch {
        /* the state stays in the component: the app can save it too */
      }
    }

    /** Saves the state of an order in the database (if there is a database). */
    async #saveOrder(order: Order): Promise<void> {
      const motor = this.#motor;
      if (!motor?.actualizar) return;
      try {
        await motor.actualizar(ENTIDAD_COMANDAS.plural, order.id, { estado: 'listo' });
      } catch {
        /* the state stays in the component: the app can save it too */
      }
    }

    /** Rings the bell for the orders that arrive after the first load. */
    #announceNew(orders: Order[]): void {
      const nuevas = orders.filter((order) => !this.#seen.has(order.id));
      if (!this.#seen.size) {
        for (const order of orders) this.#seen.add(order.id);
        return;
      }
      for (const order of nuevas) {
        this.#seen.add(order.id);
        if (!this.bell) continue;
        const estaciones = this.#stationsFor(order.id);
        for (const station of estaciones) {
          this.#ring();
          this.emit('iswc-kds-bell', { station: station.id, order: order.id });
        }
      }
    }

    /** The stations that have items of an order. */
    #stationsFor(orderId: string): Station[] {
      const ids = new Set(this.#items.filter((item) => item.orderId === orderId).map((item) => item.stationId));
      return this.#stations.filter((station) => ids.has(station.id));
    }

    /** Raises the delay alert of the orders that passed the threshold (once each). */
    #checkAlerts(): void {
      for (const ticket of this.#tickets()) {
        if (!ticket.delayed) continue;
        const clave = `${ticket.station.id}:${ticket.order.id}`;
        if (this.#alerted.has(clave)) continue;
        this.#alerted.add(clave);
        this.emit('iswc-kds-alert', { order: ticket.order.id, station: ticket.station.id, minutes: ticket.minutes });
      }
    }

    /** Rings the bell (the sound; the event goes out in any case). */
    #ring(): void {
      if (!this.sound) return;
      try {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return;
        const context = new Ctor();
        const times = [0, 0.22, 0.44];
        for (const offset of times) {
          const oscillator = context.createOscillator();
          const gain = context.createGain();
          oscillator.frequency.value = 880;
          gain.gain.value = 0.0001;
          oscillator.connect(gain);
          gain.connect(context.destination);
          oscillator.start(context.currentTime + offset);
          gain.gain.exponentialRampToValueAtTime(0.2, context.currentTime + offset + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + offset + 0.18);
          oscillator.stop(context.currentTime + offset + 0.2);
        }
        window.setTimeout(() => {
          void context.close?.();
        }, 1200);
      } catch {
        /* the browser does not allow the sound: the event is still emitted */
      }
    }

    // ---- the stopwatch -------------------------------------------------------

    /** Starts the timer of the stopwatch (one tick per second; every five ticks it looks for new orders). */
    #startTimer(): void {
      if (this.#timer !== null) return;
      let ticks = 0;
      this.#timer = window.setInterval(() => {
        this.#now = Date.now();
        this.#checkAlerts();
        this.solicitarRender();
        ticks += 1;
        if (ticks % 5 === 0) void this.#poll();
      }, 1000);
    }

    /** Stops the timer of the stopwatch. */
    #stopTimer(): void {
      if (this.#timer === null) return;
      window.clearInterval(this.#timer);
      this.#timer = null;
    }
  }

  define(IswcKdsBoard);
})();
