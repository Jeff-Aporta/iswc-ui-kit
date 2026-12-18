// @contexto INDICE.md · src/components/kds/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type KdsBoardEvents, type Order, type OrderItem, type Station, type Ticket } from './schemas.ts';
import {
  ENTITY_ORDER_ITEMS,
  ENTITY_COMMANDS,
  ENTITY_STATIONS,
} from './utils/order.js';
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
import css from 'iswc:css';

/**
 * `<iswc-kds-board>` — la pantalla de la cocina: una columna por estación, con el cronómetro de cada comanda,
 * el aviso de retraso, el timbre del pedido nuevo y la marca de "listo".
 *
 * Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`):
 * estados, foco y eventos tipados.
 *
 * Las estaciones, las comandas y sus ítems viven en la base de datos del navegador (motor de DER, por CDN con
 * el SHA pinado); también se leen de las propiedades `stations`, `orders` e `items`. La base de datos manda
 * cuando tiene los datos.
 *
 *   <iswc-kds-board base="iswc-demo-kds" warning-minutes="8"></iswc-kds-board>
 *
 * Atributos
 *   base            la base de datos del navegador que lee el tablero (vacío = solo las propiedades).
 *   stations        las estaciones, en JSON (la semilla cuando la base de datos está vacía).
 *   orders          las comandas, en JSON (la semilla cuando la base de datos está vacía).
 *   items           los ítems de las comandas, en JSON (la semilla cuando la base de datos está vacía).
 *   warning-minutes los minutos a partir de los cuales una comanda está tarde (por defecto 10; la estación puede decir otra cosa).
 *   bell            si el timbre suena cuando llega un pedido nuevo (por defecto, sí).
 *   sound           si suena el timbre (por defecto, sí; el evento se emite igual).
 *
 * Propiedades
 *   stations        Station[] — las estaciones de las columnas.
 *   orders          Order[] — las comandas de la cocina.
 *   items           OrderItem[] — los ítems de las comandas.
 *   base            string — la base de datos del navegador.
 *   warningMinutes  number — los minutos del aviso de retraso.
 *   bell            boolean — si el timbre suena con un pedido nuevo.
 *   sound           boolean — si suena el timbre.
 *
 * Slots
 *   empty      lo que se pinta cuando no hay comandas.
 *   station    lo que se pinta bajo la cabecera de una columna.
 *
 * Eventos
 *   iswc-kds-load   detail: { orders, stations } — se cargó el tablero.
 *   iswc-kds-ready  detail: { order, station, items } — una comanda se marcó como lista.
 *   iswc-kds-bell   detail: { station, order } — sonó el timbre.
 *   iswc-kds-alert  detail: { order, station, minutes } — una comanda pasó el umbral de retraso.
 *
 * CSS parts: base, columns, column, column-head, column-title, count, bell, tickets, ticket, ticket-head,
 *            table, channel, guest, stopwatch, alert, items, item, item-quantity, item-name, item-note,
 *            actions, ready, empty
 * Custom states: loading (está leyendo la base de datos), empty (no hay comandas), delayed (una comanda está tarde)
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

  /** El motor de DER se pide por el alias del import map (`@der/navegador`): la página lo resuelve por CDN. */
  const SPECIFIER_DER = '@der/navegador';

  /** Lo mínimo del motor de DER que usa esta pieza (el motor de navegador). */
type Engine = { abrir(): Promise<void>; listar(plural: string): Promise<Record<string, unknown>[]>; actualizar?(plural: string, pk: string, datos: Record<string, unknown>): Promise<unknown>; };

  /** Una fila de la base de datos del navegador (una fila llega como un objeto plano). */
  type Row = Record<string, unknown>;

  class IswcKdsBoard extends IswcReactive {
    static override tag = 'iswc-kds-board';
    declare static events: KdsBoardEvents;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** Las estaciones de las columnas (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor stations: Partial<Station>[] = [];

    /** Las comandas de la cocina (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor orders: Partial<Order>[] = [];

    /** Los ítems de las comandas (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor items: Partial<OrderItem>[] = [];

    /** La base de datos del navegador que lee el tablero (vacío = solo las propiedades). */
    @prop({ vacio: true }) accessor base = 'iswc-kds-board';

    /** Los minutos a partir de los cuales una comanda está tarde (la estación puede decir otra cosa). */
    @prop({ type: 'num' }) accessor warningMinutes = DEFAULT_WARNING_MINUTES;

    /** Si el timbre suena cuando llega un pedido nuevo (el atributo, por presencia, solo lo enciende). */
    @prop({ type: 'bool', reflect: false }) accessor bell = true;

    /** Si suena el timbre (el evento se emite igual). */
    @prop({ type: 'bool', reflect: false }) accessor sound = true;

    /** Las estaciones que se muestran. */
    #stations: Station[] = [];

    /** Las comandas que se muestran. */
    #orders: Order[] = [];

    /** Los ítems que se muestran. */
    #items: OrderItem[] = [];

    /** El instante del último pintado (el cronómetro cuenta desde aquí). */
    #now = Date.now();

    /** Si la pieza está leyendo la base de datos. */
    #loading = false;

    /** Si los datos vienen de la base de datos (entonces las propiedades no los cambian). */
    #fromDatabase = false;

    /** Las comandas ya vistas (las que llegan después suenan el timbre). */
    #seen = new Set<string>();

    /** Las comandas que ya dispararon el aviso de retraso (el aviso se dispara una vez). */
    #alerted = new Set<string>();

    /** El motor de la base de datos del navegador. */
    #motor: Engine | null = null;

    /** El temporizador del cronómetro (un tic por segundo). */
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

    /** Las estaciones que llegan en la propiedad (manda la base de datos cuando tiene los datos). */
    @watch('stations')
    onStationsChanged(): void {
      if (this.#fromDatabase) return;
      this.#stations = normalizeStations(this.stations);
      this.solicitarRender();
    }

    /** Las comandas que llegan en la propiedad (manda la base de datos cuando tiene los datos). */
    @watch('orders')
    onOrdersChanged(): void {
      if (this.#fromDatabase) return;
      this.#orders = normalizeOrders(this.orders);
      this.solicitarRender();
    }

    /** Los ítems que llegan en la propiedad (manda la base de datos cuando tiene los datos). */
    @watch('items')
    onItemsChanged(): void {
      if (this.#fromDatabase) return;
      this.#items = normalizeItems(this.items);
      this.solicitarRender();
    }

    // ---- API pública ---------------------------------------------------------

    /** Las estaciones de las columnas (una copia: quien lo lee no toca el modelo). */
    get stationsOfBoard(): Station[] {
      return this.#stations.map((station) => ({ ...station }));
    }

    /** Las comandas de la cocina (una copia). */
    get ordersOfBoard(): Order[] {
      return this.#orders.map((order) => ({ ...order }));
    }

    /** Los ítems de las comandas (una copia). */
    get itemsOfBoard(): OrderItem[] {
      return this.#items.map((item) => ({ ...item }));
    }

    /** Los tickets del tablero (la comanda pendiente de cada estación). */
    get tickets(): Ticket[] {
      return this.#tickets();
    }

    /** Los tickets de una estación (la columna). */
    ticketsOf(stationId: string): Ticket[] {
      return ticketsOfStation(this.#tickets(), stationId);
    }

    /** `true` cuando no hay comandas pendientes. */
    get empty(): boolean {
      return this.#tickets().length === 0;
    }

    /** Las comandas que están tarde (el aviso de retraso). */
    get delayed(): Ticket[] {
      return this.#tickets().filter((ticket) => ticket.delayed);
    }

    /** Los minutos que han pasado desde que se envió la comanda (el retraso). */
    minutesOf(orderId: string): number {
      const order = this.#orders.find((candidate) => candidate.id === orderId);
      if (!order) return 0;
      return elapsedMinutes(sentAt(order.sentAt), this.#now);
    }

    /** Marca una comanda como lista (lo hace el botón del ticket). */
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

    /** Hace sonar el timbre de una estación (lo hace el botón de la columna). */
    callStation(stationId: string, orderId = ''): void {
      this.#ring();
      this.emit('iswc-kds-bell', { station: stationId, order: orderId });
    }

    // ---- vista ---------------------------------------------------------------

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

    // ---- privados -------------------------------------------------------------

    /** Los tickets del tablero (las comandas pendientes agrupadas por estación). */
    #tickets(): Ticket[] {
      return ticketsByStation(this.#orders, this.#items, this.#stations, this.#now, this.warningMinutes);
    }

    /** La columna de una estación (su cabecera, su timbre y sus tickets). */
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

    /** El ticket de una comanda (su cabecera, sus ítems y el botón de "listo"). */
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

    /** Un ítem de la comanda (el plato, la cantidad y la nota). */
    #itemTemplate(item: OrderItem): Resultado {
      return html`
        <li class="item" part="item">
          <span class="item-quantity" part="item-quantity">${item.quantity ?? 1}×</span>
          <span class="item-name" part="item-name">${item.name}</span>
          ${item.note ? html`<span class="item-note" part="item-note">${item.note}</span>` : ''}
        </li>`;
    }

    /** El aviso del tablero (el pedido nuevo y el retraso). */
    #aviso(tickets: Ticket[]): string {
      const tarde = tickets.find((ticket) => ticket.delayed);
      if (tarde) return `${this.t('delay')}: ${this.t('delayedBy', tarde.minutes)}`;
      return '';
    }

    // ---- los datos ------------------------------------------------------------

    /** Arranca: lee la base de datos y, si no hay nada allí, conserva las propiedades. */
    async #start(): Promise<void> {
      const motor = await this.#openEngine();
      this.#motor = motor;
      if (!motor) {
        this.#applyProperties();
        return;
      }
      await this.#read();
    }

    /** Lee las estaciones, las comandas y los ítems de la base de datos. */
    async #read(): Promise<void> {
      const motor = this.#motor;
      if (!motor) {
        this.#applyProperties();
        return;
      }
      this.#loading = true;
      this.solicitarRender();
      const stations = await motor.listar(ENTITY_STATIONS.plural);
      const orders = await motor.listar(ENTITY_COMMANDS.plural);
      const items = await motor.listar(ENTITY_ORDER_ITEMS.plural);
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

    /** Busca las comandas que llegaron después del último pintado (el timbre del pedido nuevo). */
    async #poll(): Promise<void> {
      const motor = this.#motor;
      if (!motor) return;
      try {
        const orders = normalizeOrders((await motor.listar(ENTITY_COMMANDS.plural)).map((row) => this.#orderOfRow(row)));
        const items = normalizeItems((await motor.listar(ENTITY_ORDER_ITEMS.plural)).map((row) => this.#itemOfRow(row)));
        this.#orders = orders;
        this.#items = items;
        this.solicitarRender();
        this.#announceNew(orders);
      } catch {
        /* no se pudo leer la base de datos: el tablero conserva lo que tiene */
      }
    }

    /** Conserva los datos de las propiedades (la semilla). */
    #applyProperties(): void {
      this.#stations = normalizeStations(this.stations);
      this.#orders = normalizeOrders(this.orders);
      this.#items = normalizeItems(this.items);
      this.#loading = false;
      this.solicitarRender();
      this.emit('iswc-kds-load', { orders: this.#orders.length, stations: this.#stations.length });
    }

    /** Abre el motor de DER (si la página no lo trae, el tablero conserva las propiedades). */
    async #openEngine(): Promise<Engine | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(SPECIFIER_DER)) as { crearMotorNavegador?: (opciones: unknown) => Engine };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTITY_STATIONS, ENTITY_COMMANDS, ENTITY_ORDER_ITEMS] });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }

    /** Una estación de una fila de la base de datos. */
    #stationOfRow(row: Row): Partial<Station> {
      return {
        id: String(row['id'] ?? ''),
        name: String(row['nombre'] ?? ''),
        order: Number(row['orden'] ?? 0),
        warningMinutes: Number(row['avisoMinutos'] ?? 0),
      };
    }

    /** Una comanda de una fila de la base de datos. */
    #orderOfRow(row: Row): Partial<Order> {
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

    /** Un ítem de una fila de la base de datos. */
    #itemOfRow(row: Row): Partial<OrderItem> {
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

    /** Guarda el estado de un ítem en la base de datos (si hay base de datos). */
    async #saveItem(item: OrderItem): Promise<void> {
      const motor = this.#motor;
      if (!motor?.actualizar) return;
      try {
        await motor.actualizar(ENTITY_ORDER_ITEMS.plural, item.id, { estado: 'listo' });
      } catch {
        /* el estado se queda en el componente: la app también puede guardarlo */
      }
    }

    /** Guarda el estado de una comanda en la base de datos (si hay base de datos). */
    async #saveOrder(order: Order): Promise<void> {
      const motor = this.#motor;
      if (!motor?.actualizar) return;
      try {
        await motor.actualizar(ENTITY_COMMANDS.plural, order.id, { estado: 'listo' });
      } catch {
        /* el estado se queda en el componente: la app también puede guardarlo */
      }
    }

    /** Hace sonar el timbre para las comandas que llegan después de la primera carga. */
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

    /** Las estaciones que tienen ítems de una comanda. */
    #stationsFor(orderId: string): Station[] {
      const ids = new Set(this.#items.filter((item) => item.orderId === orderId).map((item) => item.stationId));
      return this.#stations.filter((station) => ids.has(station.id));
    }

    /** Dispara el aviso de retraso de las comandas que pasaron el umbral (una vez cada una). */
    #checkAlerts(): void {
      for (const ticket of this.#tickets()) {
        if (!ticket.delayed) continue;
        const clave = `${ticket.station.id}:${ticket.order.id}`;
        if (this.#alerted.has(clave)) continue;
        this.#alerted.add(clave);
        this.emit('iswc-kds-alert', { order: ticket.order.id, station: ticket.station.id, minutes: ticket.minutes });
      }
    }

    /** Hace sonar el timbre (el sonido; el evento sale igual). */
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
        /* el navegador no permite el sonido: el evento se emite igual */
      }
    }

    // ---- el cronómetro -------------------------------------------------------

    /** Arranca el temporizador del cronómetro (un tic por segundo; cada cinco tics busca pedidos nuevos). */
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

    /** Para el temporizador del cronómetro. */
    #stopTimer(): void {
      if (this.#timer === null) return;
      window.clearInterval(this.#timer);
      this.#timer = null;
    }
  }

  define(IswcKdsBoard);
})();
