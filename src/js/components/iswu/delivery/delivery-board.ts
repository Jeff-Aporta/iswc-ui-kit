// @contexto INDICE.md · src/components/delivery/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type AcceptMode, type DeliveryBoardEventos, type DeliveryItem, type DeliveryOrder, type DeliveryState } from './schemas.ts';
import { elapsedSeconds, formatStopwatch, sentAt } from '../_shared/tiempo.js';
import {
  DEFAULT_ACCEPT_MODE,
  DELIVERY_STATES,
  itemsOfOrder,
  nextState,
  normalizeItems,
  normalizeOrders,
  ordersByState,
  stateName,
} from './utils/delivery.js';
import css from 'iswc:css';

/**
 * `<iswc-delivery-board>` — the delivery tray: one column per state (received, preparing, on the way,
 * delivered), with the channel of every order and the automatic acceptance of the ones that arrive.
 *
 * It is a Web Component vanilla with Shadow DOM, built on the reactive mould of the kit (`IswcReactive`):
 * states, focus and typed events.
 *
 * The orders and their items live in the browser database (DER engine, by CDN with the pinned SHA); they
 * are also read from the properties `orders` and `items`. The database wins when it has the data.
 *
 *   <iswc-delivery-board base="iswc-demo-delivery" accept-mode="auto"></iswc-delivery-board>
 *
 * Attributes
 *   base        the browser database the tray reads (empty = only the properties).
 *   orders      the orders, in JSON (the seed when the database is empty).
 *   items       the items of the orders, in JSON (the seed when the database is empty).
 *   accept-mode how the orders are accepted: `auto` (when they arrive) or `manual` (by hand).
 *   channel     the channel to show (empty = every channel).
 *
 * Properties
 *   orders      DeliveryOrder[] — the orders of the tray.
 *   items       DeliveryItem[] — the items of the orders.
 *   base        string — the browser database.
 *   acceptMode  AcceptMode — how the orders are accepted.
 *   channel     string — the channel that is shown.
 *
 * Slots
 *   empty      what is painted when there are no orders.
 *   column     what is painted under the header of each column.
 *
 * Events
 *   iswc-delivery-load      detail: { orders } — the tray was loaded.
 *   iswc-delivery-accepted  detail: { order, channel, auto } — an order was accepted.
 *   iswc-delivery-moved     detail: { order, from, to } — an order changed of state.
 *   iswc-delivery-delivered detail: { order, code } — an order was delivered.
 *
 * CSS parts: base, aviso, columns, column, column-head, column-title, count, cards, card, card-head,
 *            channel, client, timer, address, meta, note, items, item, item-quantity, item-name, item-note,
 *            actions, accept, dispatch, deliver, code, empty
 * Custom states: loading (it is reading the database), empty (there are no orders), auto (it accepts by itself)
 */
(() => {
  registrarTerminos('es', {
    received: 'Recibido',
    preparing: 'En preparación',
    onway: 'En camino',
    delivered: 'Entregado',
    accept: 'Aceptar',
    dispatch: 'Despachar',
    deliver: 'Entregar',
    channel: 'Canal',
    client: 'Cliente',
    zone: 'Zona',
    courier: 'Repartidor',
    address: 'Dirección',
    stopwatch: 'Cronómetro',
    deliveryCode: 'Código de entrega',
    noOrders: 'No hay pedidos',
    columns: 'Columnas de pedidos',
    orderNumber: (id: string) => `#${id}`,
    ordersOf: (count: number) => `${count} ${count === 1 ? 'pedido' : 'pedidos'}`,
    accepted: (id: string) => `Pedido ${id} aceptado`,
    autoAccepted: (id: string) => `Pedido ${id} aceptado automáticamente`,
    deliveredOf: (id: string) => `Pedido ${id} entregado`,
  });

  /** The DER engine is asked by the alias of the import map (`@der/navegador`): the page resolves it by CDN. */
  const ESPECIFICADOR_DER = '@der/navegador';

  /** The ways of accepting the orders (the property `acceptMode`). */
  const ACCEPT_MODES = ['auto', 'manual'] as const;

  /** The orders of the delivery (the same ones the testing page seeds). */
  const ENTIDAD_PEDIDOS = {
    plural: 'pedido_delivery',
    singular: 'pedido_delivery',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        canal: { type: 'string', length: 40 },
        cliente: { type: 'string', length: 60 },
        direccion: { type: 'string', length: 160 },
        zona: { type: 'string', length: 40 },
        repartidor: { type: 'string', length: 60 },
        estado: { type: 'string', length: 20 },
        nota: { type: 'string', length: 200 },
        total: { type: 'string', length: 40 },
        codigoEntrega: { type: 'string', length: 20 },
        pedidoEn: { type: 'string', length: 40 },
        aceptadoEn: { type: 'string', length: 40 },
        despachadoEn: { type: 'string', length: 40 },
        entregadoEn: { type: 'string', length: 40 },
      },
    },
  };

  /** The items of the orders (the same ones the testing page seeds). */
  const ENTIDAD_ITEMS = {
    plural: 'pedido_delivery_item',
    singular: 'pedido_delivery_item',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        pedidoId: { type: 'string', length: 40 },
        nombre: { type: 'string', length: 80 },
        cantidad: { type: 'int' },
        nota: { type: 'string', length: 160 },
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

  /** How many seconds between two readings of the database. */
  const SEGUNDOS_DE_LECTURA = 5;

  class IswcDeliveryBoard extends IswcReactive {
    static override tag = 'iswc-delivery-board';
    declare static events: DeliveryBoardEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** The orders of the tray (the seed when the database is empty). */
    @prop({ type: 'json', reflect: false }) accessor orders: Partial<DeliveryOrder>[] = [];

    /** The items of the orders (the seed when the database is empty). */
    @prop({ type: 'json', reflect: false }) accessor items: Partial<DeliveryItem>[] = [];

    /** The browser database the tray reads (empty = only the properties). */
    @prop({ vacio: true }) accessor base = 'iswc-delivery-board';

    /** How the orders are accepted: automatically when they arrive, or by hand. */
    @prop({ enum: ACCEPT_MODES }) accessor acceptMode: AcceptMode = DEFAULT_ACCEPT_MODE;

    /** The channel that is shown (empty = every channel). */
    @prop() accessor channel = '';

    /** The orders that are shown. */
    #orders: DeliveryOrder[] = [];

    /** The items that are shown. */
    #items: DeliveryItem[] = [];

    /** The instant of the last paint (the timers count from here). */
    #now = Date.now();

    /** If the piece is reading the database. */
    #loading = false;

    /** If the data comes from the database (then the properties do not change it). */
    #fromDatabase = false;

    /** The orders already seen (the ones that arrive later are the new ones). */
    #seen = new Set<string>();

    /** The engine of the browser database. */
    #motor: Motor | null = null;

    /** The timer of the tray (it reads the database and repaints the timers). */
    #timer: number | null = null;

    /** What the live region announces (the acceptance of an order). */
    #avisoTexto = '';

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
      this.estado('empty', this.#orders.length === 0);
      this.estado('auto', this.acceptMode === 'auto');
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

    /** The channel that is shown (it filters the columns). */
    @watch('channel')
    onChannelChanged(): void {
      this.solicitarRender();
    }

    // ---- public API ---------------------------------------------------------

    /** The orders that are shown (a copy: the one who reads it does not touch the model). */
    get ordersOfBoard(): DeliveryOrder[] {
      return this.#orders.map((order) => ({ ...order }));
    }

    /** The items of the orders (a copy). */
    get itemsOfBoard(): DeliveryItem[] {
      return this.#items.map((item) => ({ ...item }));
    }

    /** The orders of one state (the column). */
    ordersOfState(state: DeliveryState): DeliveryOrder[] {
      return this.#columns()[state].map((order) => ({ ...order }));
    }

    /** The items of one order. */
    itemsOf(orderId: string): DeliveryItem[] {
      return itemsOfOrder(this.#items, orderId).map((item) => ({ ...item }));
    }

    /** `true` when there are no orders. */
    get empty(): boolean {
      return this.#orders.length === 0;
    }

    /** Accepts an order (the button of the column does it). */
    async acceptOrder(orderId: string, auto = false): Promise<void> {
      const order = this.#orders.find((candidate) => candidate.id === orderId);
      if (!order) return;
      if (order.state !== 'received') return;
      const from = order.state;
      order.state = 'preparing';
      order.acceptedAt = new Date(this.#now).toISOString();
      await this.#saveOrder(order, { estado: stateName('preparing'), aceptadoEn: order.acceptedAt });
      this.#avisoTexto = auto ? this.t('autoAccepted', order.id) : this.t('accepted', order.id);
      this.solicitarRender();
      this.emit('iswc-delivery-accepted', { order: order.id, channel: order.channel ?? '', auto });
      this.emit('iswc-delivery-moved', { order: order.id, from, to: 'preparing' });
    }

    /** Sends an order on its way (the button of the column does it). */
    async dispatchOrder(orderId: string): Promise<void> {
      const order = this.#orders.find((candidate) => candidate.id === orderId);
      if (!order) return;
      if (order.state !== 'preparing') return;
      const from = order.state;
      order.state = 'onway';
      order.dispatchedAt = new Date(this.#now).toISOString();
      await this.#saveOrder(order, { estado: stateName('onway'), despachadoEn: order.dispatchedAt });
      this.solicitarRender();
      this.emit('iswc-delivery-moved', { order: order.id, from, to: 'onway' });
    }

    /** Closes an order as delivered (the button of the column does it). */
    async deliverOrder(orderId: string): Promise<void> {
      const order = this.#orders.find((candidate) => candidate.id === orderId);
      if (!order) return;
      if (order.state !== 'onway') return;
      const from = order.state;
      order.state = 'delivered';
      order.deliveredAt = new Date(this.#now).toISOString();
      await this.#saveOrder(order, { estado: stateName('delivered'), entregadoEn: order.deliveredAt });
      this.solicitarRender();
      this.emit('iswc-delivery-moved', { order: order.id, from, to: 'delivered' });
      this.emit('iswc-delivery-delivered', { order: order.id, code: order.deliveryCode ?? '' });
    }

    /** Moves an order to the next state (the state that follows in the tray). */
    async moveOrder(orderId: string): Promise<void> {
      const order = this.#orders.find((candidate) => candidate.id === orderId);
      if (!order) return;
      const siguiente = nextState(order.state ?? 'received');
      if (!siguiente) return;
      if (siguiente === 'preparing') await this.acceptOrder(orderId);
      else if (siguiente === 'onway') await this.dispatchOrder(orderId);
      else await this.deliverOrder(orderId);
    }

    // ---- view ---------------------------------------------------------------

    override render(): Resultado | null {
      const columnas = this.#columns();
      const total = DELIVERY_STATES.reduce((suma, estado) => suma + columnas[estado].length, 0);
      return html`
        <div class="base" part="base">
          <p class="aviso" part="aviso" role="status" aria-live="polite">${this.#aviso()}</p>
          <div class="columns" part="columns" tabindex="0" aria-label=${this.t('columns')}>
            ${repetir(DELIVERY_STATES, (estado: DeliveryState) => estado, (estado: DeliveryState) => this.#columnTemplate(estado, columnas[estado]))}
          </div>
          <div class="empty" part="empty" ?hidden=${total > 0}>
            <slot name="empty">${this.t('noOrders')}</slot>
          </div>
        </div>`;
    }

    // ---- private -------------------------------------------------------------

    /** The orders of each column (the channel filters). */
    #columns(): Record<DeliveryState, DeliveryOrder[]> {
      return ordersByState(this.#orders, this.channel);
    }

    /** The column of a state (its header, its count and its cards). */
    #columnTemplate(estado: DeliveryState, orders: DeliveryOrder[]): Resultado {
      return html`
        <section class=${`column ${estado}`} part="column" data-state=${estado} aria-label=${this.t(estado)}>
          <header class="column-head" part="column-head">
            <h2 class="column-title" part="column-title">${this.t(estado)}</h2>
            <span class="count" part="count" aria-label=${this.t('ordersOf', orders.length)}>${orders.length}</span>
          </header>
          <slot name="column"></slot>
          <ul class="cards" part="cards">
            ${repetir(orders, (order: DeliveryOrder) => order.id, (order: DeliveryOrder) => this.#cardTemplate(order))}
          </ul>
        </section>`;
    }

    /** The card of an order (its head, its data, its items and its action). */
    #cardTemplate(order: DeliveryOrder): Resultado {
      const items = itemsOfOrder(this.#items, order.id);
      const estado = order.state ?? 'received';
      return html`
        <li class=${`card ${estado}`} part="card" data-order=${order.id} data-state=${estado}>
          <article class="card-head" part="card-head" aria-label=${this.t('orderNumber', order.id)}>
            <span class="channel" part="channel" aria-label=${this.t('channel')}>${order.channel ?? ''}</span>
            <span class="client" part="client">${order.client ?? ''}</span>
            <span class="timer" part="timer" aria-label=${this.t('stopwatch')}>${this.#cronometro(order)}</span>
          </article>
          ${order.address ? html`<p class="address" part="address" aria-label=${this.t('address')}>${order.address}</p>` : ''}
          ${this.#metaTemplate(order)}
          ${order.note ? html`<p class="note" part="note">${order.note}</p>` : ''}
          <ul class="items" part="items">
            ${repetir(items, (item: DeliveryItem) => item.id, (item: DeliveryItem) => this.#itemTemplate(item))}
          </ul>
          ${estado === 'delivered' && order.deliveryCode ? html`<p class="code" part="code">${this.t('deliveryCode')}: ${order.deliveryCode}</p>` : ''}
          <div class="actions" part="actions">
            ${this.#actionTemplate(order)}
          </div>
        </li>`;
    }

    /** The data line of the card (the zone and the courier). */
    #metaTemplate(order: DeliveryOrder): Resultado | string {
      const partes: string[] = [];
      if (order.zone) partes.push(`${this.t('zone')}: ${order.zone}`);
      if (order.courier) partes.push(`${this.t('courier')}: ${order.courier}`);
      if (!partes.length) return '';
      return html`<p class="meta" part="meta">${partes.join(' · ')}</p>`;
    }

    /** The button of the card (the one of its state). */
    #actionTemplate(order: DeliveryOrder): Resultado | string {
      const estado = order.state ?? 'received';
      if (estado === 'received') {
        return html`<button class="accept" part="accept" type="button" @click=${(): void => void this.acceptOrder(order.id)}>${this.t('accept')}</button>`;
      }
      if (estado === 'preparing') {
        return html`<button class="dispatch" part="dispatch" type="button" @click=${(): void => void this.dispatchOrder(order.id)}>${this.t('dispatch')}</button>`;
      }
      if (estado === 'onway') {
        return html`<button class="deliver" part="deliver" type="button" @click=${(): void => void this.deliverOrder(order.id)}>${this.t('deliver')}</button>`;
      }
      return '';
    }

    /** An item of the order (the dish, how many and the note). */
    #itemTemplate(item: DeliveryItem): Resultado {
      return html`
        <li class="item" part="item">
          <span class="item-quantity" part="item-quantity">${item.quantity ?? 1}×</span>
          <span class="item-name" part="item-name">${item.name}</span>
          ${item.note ? html`<span class="item-note" part="item-note">${item.note}</span>` : ''}
        </li>`;
    }

    /** The timer of the card (the minutes and seconds since the order was placed). */
    #cronometro(order: DeliveryOrder): string {
      const sent = sentAt(order.orderedAt);
      if (!sent) return '';
      return formatStopwatch(elapsedSeconds(sent, this.#now));
    }

    /** The notice of the tray (what it announces: la aceptación de un pedido). */
    #aviso(): string {
      return this.#avisoTexto;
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

    /** Reads the orders and the items of the database. */
    async #read(): Promise<void> {
      const motor = this.#motor;
      if (!motor) {
        this.#applyProperties();
        return;
      }
      this.#loading = true;
      this.solicitarRender();
      const orders = await motor.listar(ENTIDAD_PEDIDOS.plural);
      const items = await motor.listar(ENTIDAD_ITEMS.plural);
      this.#orders = normalizeOrders(orders.map((row) => this.#orderOfRow(row)));
      this.#items = normalizeItems(items.map((row) => this.#itemOfRow(row)));
      this.#fromDatabase = this.#orders.length > 0;
      this.#loading = false;
      this.solicitarRender();
      for (const order of this.#orders) this.#seen.add(order.id);
      this.emit('iswc-delivery-load', { orders: this.#orders.length });
    }

    /** Looks for the orders that arrived after the last reading (and accepts them, if it does it by itself). */
    async #poll(): Promise<void> {
      const motor = this.#motor;
      if (!motor) return;
      try {
        const orders = normalizeOrders((await motor.listar(ENTIDAD_PEDIDOS.plural)).map((row) => this.#orderOfRow(row)));
        const items = normalizeItems((await motor.listar(ENTIDAD_ITEMS.plural)).map((row) => this.#itemOfRow(row)));
        this.#orders = orders;
        this.#items = items;
        this.solicitarRender();
        await this.#acceptNew();
      } catch {
        /* the database could not be read: the tray keeps what it has */
      }
    }

    /** Accepts the orders that just arrived (when the tray accepts them by itself). */
    async #acceptNew(): Promise<void> {
      if (this.acceptMode !== 'auto') return;
      const nuevas = this.#orders.filter((order) => !this.#seen.has(order.id));
      for (const order of this.#orders) this.#seen.add(order.id);
      for (const order of nuevas) {
        if ((order.state ?? 'received') !== 'received') continue;
        await this.acceptOrder(order.id, true);
      }
    }

    /** Keeps the data of the properties (the seed). */
    #applyProperties(): void {
      this.#orders = normalizeOrders(this.orders);
      this.#items = normalizeItems(this.items);
      this.#loading = false;
      this.solicitarRender();
      for (const order of this.#orders) this.#seen.add(order.id);
      this.emit('iswc-delivery-load', { orders: this.#orders.length });
    }

    /** Opens the DER engine (if the page does not bring it, the tray keeps the properties). */
    async #openEngine(): Promise<Motor | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(ESPECIFICADOR_DER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTIDAD_PEDIDOS, ENTIDAD_ITEMS] });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }

    /** An order of a row of the database. */
    #orderOfRow(row: Fila): Partial<DeliveryOrder> {
      return {
        id: String(row['id'] ?? ''),
        channel: String(row['canal'] ?? '') || undefined,
        client: String(row['cliente'] ?? '') || undefined,
        address: String(row['direccion'] ?? '') || undefined,
        zone: String(row['zona'] ?? '') || undefined,
        courier: String(row['repartidor'] ?? '') || undefined,
        state: String(row['estado'] ?? '') || undefined,
        note: String(row['nota'] ?? '') || undefined,
        total: Number(row['total'] ?? 0) || undefined,
        deliveryCode: String(row['codigoEntrega'] ?? '') || undefined,
        orderedAt: String(row['pedidoEn'] ?? '') || undefined,
        acceptedAt: String(row['aceptadoEn'] ?? '') || undefined,
        dispatchedAt: String(row['despachadoEn'] ?? '') || undefined,
        deliveredAt: String(row['entregadoEn'] ?? '') || undefined,
      };
    }

    /** An item of a row of the database. */
    #itemOfRow(row: Fila): Partial<DeliveryItem> {
      return {
        id: String(row['id'] ?? ''),
        orderId: String(row['pedidoId'] ?? ''),
        name: String(row['nombre'] ?? ''),
        quantity: Number(row['cantidad'] ?? 1),
        note: String(row['nota'] ?? '') || undefined,
      };
    }

    /** Saves the state of an order in the database (if there is a database). */
    async #saveOrder(order: DeliveryOrder, cambios: Record<string, unknown>): Promise<void> {
      const motor = this.#motor;
      if (!motor?.actualizar) return;
      try {
        await motor.actualizar(ENTIDAD_PEDIDOS.plural, order.id, cambios);
      } catch {
        /* the state stays in the component: the app can save it too */
      }
    }

    // ---- the timer ------------------------------------------------------------

    /** Starts the timer of the tray (it repaints the timers and reads the database every few seconds). */
    #startTimer(): void {
      if (this.#timer !== null) return;
      let ticks = 0;
      this.#timer = window.setInterval(() => {
        this.#now = Date.now();
        this.solicitarRender();
        ticks += 1;
        if (ticks % SEGUNDOS_DE_LECTURA === 0) void this.#poll();
      }, 1000);
    }

    /** Stops the timer of the tray. */
    #stopTimer(): void {
      if (this.#timer === null) return;
      window.clearInterval(this.#timer);
      this.#timer = null;
    }
  }

  define(IswcDeliveryBoard);
})();
