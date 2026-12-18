// @contexto INDICE.md · src/components/delivery/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type AcceptMode, type DeliveryBoardEvents, type DeliveryItem, type DeliveryOrder, type DeliveryState } from './schemas.ts';
import { elapsedSeconds, formatStopwatch, sentAt } from '../_shared/time.js';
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
 * `<iswc-delivery-board>` — la bandeja del reparto: una columna por estado (received, preparing, on the way,
 * delivered), con el canal de cada pedido y la aceptación automática de los que llegan.
 *
 * Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`):
 * estados, foco y eventos tipados.
 *
 * Los pedidos y sus ítems viven en la base de datos del navegador (motor de DER, por CDN con el SHA
 * pinado); también se leen de las propiedades `orders` e `items`. La base de datos manda cuando tiene los
 * datos.
 *
 *   <iswc-delivery-board base="iswc-demo-delivery" accept-mode="auto"></iswc-delivery-board>
 *
 * Atributos
 *   base        la base de datos del navegador que lee la bandeja (vacío = solo las propiedades).
 *   orders      los pedidos, en JSON (la semilla cuando la base de datos está vacía).
 *   items       los ítems de los pedidos, en JSON (la semilla cuando la base de datos está vacía).
 *   accept-mode cómo se aceptan los pedidos: `auto` (cuando llegan) o `manual` (a mano).
 *   channel     el canal que se muestra (vacío = todos los canales).
 *
 * Propiedades
 *   orders      DeliveryOrder[] — los pedidos de la bandeja.
 *   items       DeliveryItem[] — los ítems de los pedidos.
 *   base        string — la base de datos del navegador.
 *   acceptMode  AcceptMode — cómo se aceptan los pedidos.
 *   channel     string — el canal que se muestra.
 *
 * Slots
 *   empty      lo que se pinta cuando no hay pedidos.
 *   column     lo que se pinta bajo la cabecera de cada columna.
 *
 * Eventos
 *   iswc-delivery-load      detail: { orders } — se cargó la bandeja.
 *   iswc-delivery-accepted  detail: { order, channel, auto } — se aceptó un pedido.
 *   iswc-delivery-moved     detail: { order, from, to } — un pedido cambió de estado.
 *   iswc-delivery-delivered detail: { order, code } — un pedido se entregó.
 *
 * CSS parts: base, aviso, columns, column, column-head, column-title, count, cards, card, card-head,
 *            channel, client, timer, address, meta, note, items, item, item-quantity, item-name, item-note,
 *            actions, accept, dispatch, deliver, code, empty
 * Custom states: loading (está leyendo la base de datos), empty (no hay pedidos), auto (acepta por sí mismo)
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

  /** El motor de DER se pide por el alias del import map (`@der/navegador`): la página lo resuelve por CDN. */
  const SPECIFIER_DER = '@der/navegador';

  /** Las formas de aceptar los pedidos (la propiedad `acceptMode`). */
  const ACCEPT_MODES = ['auto', 'manual'] as const;

  /** Los pedidos del reparto (los mismos que siembra la página de pruebas). */
  const ENTITY_REQUESTS = {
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

  /** Los ítems de los pedidos (los mismos que siembra la página de pruebas). */
  const ENTITY_ITEMS = {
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

  /** Lo mínimo del motor de DER que usa esta pieza (el motor de navegador). */
type Engine = { abrir(): Promise<void>; listar(plural: string): Promise<Record<string, unknown>[]>; actualizar?(plural: string, pk: string, datos: Record<string, unknown>): Promise<unknown>; };

  /** Una fila de la base de datos del navegador (una fila llega como un objeto plano). */
  type Row = Record<string, unknown>;

  /** Cuántos segundos entre dos lecturas de la base de datos. */
  const SECONDS_OF_READ = 5;

  class IswcDeliveryBoard extends IswcReactive {
    static override tag = 'iswc-delivery-board';
    declare static events: DeliveryBoardEvents;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** Los pedidos de la bandeja (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor orders: Partial<DeliveryOrder>[] = [];

    /** Los ítems de los pedidos (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor items: Partial<DeliveryItem>[] = [];

    /** La base de datos del navegador que lee la bandeja (vacío = solo las propiedades). */
    @prop({ vacio: true }) accessor base = 'iswc-delivery-board';

    /** Cómo se aceptan los pedidos: automáticamente cuando llegan, o a mano. */
    @prop({ enum: ACCEPT_MODES }) accessor acceptMode: AcceptMode = DEFAULT_ACCEPT_MODE;

    /** El canal que se muestra (vacío = todos los canales). */
    @prop() accessor channel = '';

    /** Los pedidos que se muestran. */
    #orders: DeliveryOrder[] = [];

    /** Los ítems que se muestran. */
    #items: DeliveryItem[] = [];

    /** El instante del último pintado (los temporizadores cuentan desde aquí). */
    #now = Date.now();

    /** Si la pieza está leyendo la base de datos. */
    #loading = false;

    /** Si los datos vienen de la base de datos (entonces las propiedades no los cambian). */
    #fromDatabase = false;

    /** Los pedidos ya vistos (los que llegan después son los nuevos). */
    #seen = new Set<string>();

    /** El motor de la base de datos del navegador. */
    #motor: Engine | null = null;

    /** El temporizador de la bandeja (lee la base de datos y repinta los temporizadores). */
    #timer: number | null = null;

    /** Lo que anuncia la región en vivo (la aceptación de un pedido). */
    #noticeText = '';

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

    /** Los pedidos que llegan en la propiedad (manda la base de datos cuando tiene los datos). */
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

    /** El canal que se muestra (filtra las columnas). */
    @watch('channel')
    onChannelChanged(): void {
      this.solicitarRender();
    }

    // ---- API pública ---------------------------------------------------------

    /** Los pedidos que se muestran (una copia: quien lo lee no toca el modelo). */
    get ordersOfBoard(): DeliveryOrder[] {
      return this.#orders.map((order) => ({ ...order }));
    }

    /** Los ítems de los pedidos (una copia). */
    get itemsOfBoard(): DeliveryItem[] {
      return this.#items.map((item) => ({ ...item }));
    }

    /** Los pedidos de un estado (la columna). */
    ordersOfState(state: DeliveryState): DeliveryOrder[] {
      return this.#columns()[state].map((order) => ({ ...order }));
    }

    /** Los ítems de un pedido. */
    itemsOf(orderId: string): DeliveryItem[] {
      return itemsOfOrder(this.#items, orderId).map((item) => ({ ...item }));
    }

    /** `true` cuando no hay pedidos. */
    get empty(): boolean {
      return this.#orders.length === 0;
    }

    /** Acepta un pedido (lo hace el botón de la columna). */
    async acceptOrder(orderId: string, auto = false): Promise<void> {
      const order = this.#orders.find((candidate) => candidate.id === orderId);
      if (!order) return;
      if (order.state !== 'received') return;
      const from = order.state;
      order.state = 'preparing';
      order.acceptedAt = new Date(this.#now).toISOString();
      await this.#saveOrder(order, { estado: stateName('preparing'), aceptadoEn: order.acceptedAt });
      this.#noticeText = auto ? this.t('autoAccepted', order.id) : this.t('accepted', order.id);
      this.solicitarRender();
      this.emit('iswc-delivery-accepted', { order: order.id, channel: order.channel ?? '', auto });
      this.emit('iswc-delivery-moved', { order: order.id, from, to: 'preparing' });
    }

    /** Envía un pedido a su camino (lo hace el botón de la columna). */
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

    /** Cierra un pedido como entregado (lo hace el botón de la columna). */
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

    /** Mueve un pedido al estado siguiente (el estado que sigue en la bandeja). */
    async moveOrder(orderId: string): Promise<void> {
      const order = this.#orders.find((candidate) => candidate.id === orderId);
      if (!order) return;
      const siguiente = nextState(order.state ?? 'received');
      if (!siguiente) return;
      if (siguiente === 'preparing') await this.acceptOrder(orderId);
      else if (siguiente === 'onway') await this.dispatchOrder(orderId);
      else await this.deliverOrder(orderId);
    }

    // ---- vista ---------------------------------------------------------------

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

    // ---- privados -------------------------------------------------------------

    /** Los pedidos de cada columna (el canal filtra). */
    #columns(): Record<DeliveryState, DeliveryOrder[]> {
      return ordersByState(this.#orders, this.channel);
    }

    /** La columna de un estado (su cabecera, su contador y sus tarjetas). */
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

    /** La tarjeta de un pedido (su cabecera, sus datos, sus ítems y su acción). */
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

    /** La línea de datos de la tarjeta (la zona y el repartidor). */
    #metaTemplate(order: DeliveryOrder): Resultado | string {
      const partes: string[] = [];
      if (order.zone) partes.push(`${this.t('zone')}: ${order.zone}`);
      if (order.courier) partes.push(`${this.t('courier')}: ${order.courier}`);
      if (!partes.length) return '';
      return html`<p class="meta" part="meta">${partes.join(' · ')}</p>`;
    }

    /** El botón de la tarjeta (el de su estado). */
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

    /** Un ítem del pedido (el plato, la cantidad y la nota). */
    #itemTemplate(item: DeliveryItem): Resultado {
      return html`
        <li class="item" part="item">
          <span class="item-quantity" part="item-quantity">${item.quantity ?? 1}×</span>
          <span class="item-name" part="item-name">${item.name}</span>
          ${item.note ? html`<span class="item-note" part="item-note">${item.note}</span>` : ''}
        </li>`;
    }

    /** El temporizador de la tarjeta (los minutos y segundos desde que se hizo el pedido). */
    #cronometro(order: DeliveryOrder): string {
      const sent = sentAt(order.orderedAt);
      if (!sent) return '';
      return formatStopwatch(elapsedSeconds(sent, this.#now));
    }

    /** El aviso de la bandeja (lo que anuncia: la aceptación de un pedido). */
    #aviso(): string {
      return this.#noticeText;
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

    /** Lee los pedidos y los ítems de la base de datos. */
    async #read(): Promise<void> {
      const motor = this.#motor;
      if (!motor) {
        this.#applyProperties();
        return;
      }
      this.#loading = true;
      this.solicitarRender();
      const orders = await motor.listar(ENTITY_REQUESTS.plural);
      const items = await motor.listar(ENTITY_ITEMS.plural);
      this.#orders = normalizeOrders(orders.map((row) => this.#orderOfRow(row)));
      this.#items = normalizeItems(items.map((row) => this.#itemOfRow(row)));
      this.#fromDatabase = this.#orders.length > 0;
      this.#loading = false;
      this.solicitarRender();
      for (const order of this.#orders) this.#seen.add(order.id);
      this.emit('iswc-delivery-load', { orders: this.#orders.length });
    }

    /** Busca los pedidos que llegaron después de la última lectura (y los acepta, si lo hace por sí mismo). */
    async #poll(): Promise<void> {
      const motor = this.#motor;
      if (!motor) return;
      try {
        const orders = normalizeOrders((await motor.listar(ENTITY_REQUESTS.plural)).map((row) => this.#orderOfRow(row)));
        const items = normalizeItems((await motor.listar(ENTITY_ITEMS.plural)).map((row) => this.#itemOfRow(row)));
        this.#orders = orders;
        this.#items = items;
        this.solicitarRender();
        await this.#acceptNew();
      } catch {
        /* no se pudo leer la base de datos: la bandeja conserva lo que tiene */
      }
    }

    /** Acepta los pedidos que acaban de llegar (cuando la bandeja los acepta por sí misma). */
    async #acceptNew(): Promise<void> {
      if (this.acceptMode !== 'auto') return;
      const nuevas = this.#orders.filter((order) => !this.#seen.has(order.id));
      for (const order of this.#orders) this.#seen.add(order.id);
      for (const order of nuevas) {
        if ((order.state ?? 'received') !== 'received') continue;
        await this.acceptOrder(order.id, true);
      }
    }

    /** Conserva los datos de las propiedades (la semilla). */
    #applyProperties(): void {
      this.#orders = normalizeOrders(this.orders);
      this.#items = normalizeItems(this.items);
      this.#loading = false;
      this.solicitarRender();
      for (const order of this.#orders) this.#seen.add(order.id);
      this.emit('iswc-delivery-load', { orders: this.#orders.length });
    }

    /** Abre el motor de DER (si la página no lo trae, la bandeja conserva las propiedades). */
    async #openEngine(): Promise<Engine | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(SPECIFIER_DER)) as { crearMotorNavegador?: (opciones: unknown) => Engine };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTITY_REQUESTS, ENTITY_ITEMS] });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }

    /** Un pedido de una fila de la base de datos. */
    #orderOfRow(row: Row): Partial<DeliveryOrder> {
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

    /** Un ítem de una fila de la base de datos. */
    #itemOfRow(row: Row): Partial<DeliveryItem> {
      return {
        id: String(row['id'] ?? ''),
        orderId: String(row['pedidoId'] ?? ''),
        name: String(row['nombre'] ?? ''),
        quantity: Number(row['cantidad'] ?? 1),
        note: String(row['nota'] ?? '') || undefined,
      };
    }

    /** Guarda el estado de un pedido en la base de datos (si hay base de datos). */
    async #saveOrder(order: DeliveryOrder, cambios: Record<string, unknown>): Promise<void> {
      const motor = this.#motor;
      if (!motor?.actualizar) return;
      try {
        await motor.actualizar(ENTITY_REQUESTS.plural, order.id, cambios);
      } catch {
        /* el estado se queda en el componente: la app también puede guardarlo */
      }
    }

    // ---- el temporizador ------------------------------------------------------------

    /** Arranca el temporizador de la bandeja (repinta los temporizadores y lee la base de datos cada pocos segundos). */
    #startTimer(): void {
      if (this.#timer !== null) return;
      let ticks = 0;
      this.#timer = window.setInterval(() => {
        this.#now = Date.now();
        this.solicitarRender();
        ticks += 1;
        if (ticks % SECONDS_OF_READ === 0) void this.#poll();
      }, 1000);
    }

    /** Para el temporizador de la bandeja. */
    #stopTimer(): void {
      if (this.#timer === null) return;
      window.clearInterval(this.#timer);
      this.#timer = null;
    }
  }

  define(IswcDeliveryBoard);
})();
