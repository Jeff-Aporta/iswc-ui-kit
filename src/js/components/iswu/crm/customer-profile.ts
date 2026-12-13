// @contexto INDICE.md · src/js/components/iswu/crm/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import { formatoMoneda } from '../forms/utils/money.js';
import type { CustomerData, CustomerOrder, CustomerProfileEventos, CustomerRedemption } from './schemas/customer-profile.schemas.js';
import {
  accumulatedValue,
  customerOfRow,
  formatDate,
  normalizeCustomer,
  normalizeOrders,
  normalizeRedemptions,
  orderOfRow,
  ordersOf,
  redeemedValue,
  redemptionOfRow,
  redemptionsOf,
  sortByDateDesc,
} from './utils/customer-profile.js';
import css from 'iswc:css';

/**
 * `<iswc-customer-profile>` — the customer profile: its data, the history of its purchases, its redemptions and
 * the accumulated value.
 *
 * It is a Web Component vanilla with Shadow DOM, built on the reactive mould of the kit (`IswcReactive`): states,
 * focus and typed events.
 *
 * The data lives in the browser database (DER engine, by CDN with the pinned SHA); it is also read from the
 * properties `customerData`, `orders` and `redemptions`. The database wins when it has the data.
 *
 *   <iswc-customer-profile customer="C-1" base="iswc-demo-crm"></iswc-customer-profile>
 *
 * Attributes
 *   base        the browser database the profile reads (empty = only the properties).
 *   customer    the id of the customer that is shown (the first one of the database when it is empty).
 *   currency    the currency of the amounts (by default 'USD').
 *   decimals    the decimals of the amounts (by default 2).
 *
 * Properties
 *   customerData  CustomerData | null — the customer that is shown.
 *   orders        CustomerOrder[] — the purchases of the history.
 *   redemptions   CustomerRedemption[] — the redemptions.
 *   totalValue    number — the accumulated value (the orders that do not count do not add up).
 *   orderCount    number — the purchases of the history.
 *   redemptionCount number — the redemptions.
 *
 * Events
 *   iswc-customer-load   detail: { customer, orders, redemptions, totalValue } — the data was loaded.
 *   iswc-customer-order  detail: { id, date, total, currency } — a purchase of the history was picked.
 *
 * CSS parts: base, header, name, document, contact, facts, fact, fact-label, fact-value, totals, total, total-label,
 *            total-value, history, history-title, purchase, purchase-date, purchase-total, purchase-state,
 *            redemptions, redemption-title, redemption, redemption-coupon, redemption-value, empty
 * Custom states: loading (it is reading the database), empty (there is no customer to show)
 */
(() => {
  registrarTerminos('es', {
    profileTitle: 'Ficha del cliente',
    document: 'Documento',
    phone: 'Teléfono',
    email: 'Correo',
    group: 'Grupo',
    since: 'Cliente desde',
    totalValue: 'Valor acumulado',
    purchases: 'Compras',
    redemptions: 'Canjes',
    historyTitle: 'Historial de compra',
    redemptionsTitle: 'Canjes',
    noPurchases: 'Sin compras',
    noRedemptions: 'Sin canjes',
    noCustomer: 'No hay cliente que mostrar',
    purchasesOf: (count: number) => `${count} ${count === 1 ? 'compra' : 'compras'}`,
    redemptionsOf: (count: number) => `${count} ${count === 1 ? 'canje' : 'canjes'}`,
    pickPurchase: (id: string) => `Ver la compra ${id}`,
    purchaseOf: (date: string, total: string) => `Compra del ${date} por ${total}`,
    redeemedOn: (date: string) => `Canjeado el ${date}`,
    orderCancelled: 'Anulada',
    redemptionCancelled: 'Anulado',
  });

  /** The DER engine is asked by the alias of the import map (`@der/navegador`): the page resolves it by CDN. */
  const DER_SPECIFIER = '@der/navegador';

  /** The customers (the same entity the testing page seeds). */
  const ENTIDAD_CLIENTES = {
    plural: 'cliente',
    singular: 'cliente',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        nombre: { type: 'string', length: 80 },
        documento: { type: 'string', length: 40 },
        telefono: { type: 'string', length: 30 },
        correo: { type: 'string', length: 80 },
        grupo: { type: 'string', length: 60 },
        desde: { type: 'string', length: 40 },
      },
    },
  };

  /** The purchases of the customers (the same entity the testing page seeds). */
  const ENTIDAD_ORDENES = {
    plural: 'orden',
    singular: 'orden',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        clienteId: { type: 'string', length: 40 },
        fecha: { type: 'string', length: 40 },
        total: { type: 'float' },
        estado: { type: 'string', length: 20 },
      },
    },
  };

  /** The redemptions of the customers (the same entity the testing page seeds). */
  const ENTIDAD_CANJES = {
    plural: 'canje',
    singular: 'canje',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        clienteId: { type: 'string', length: 40 },
        cupon: { type: 'string', length: 60 },
        fecha: { type: 'string', length: 40 },
        valor: { type: 'float' },
        estado: { type: 'string', length: 20 },
      },
    },
  };

  /** The entities the piece reads (the same ones the testing page declares). */
  const ENTIDADES = [ENTIDAD_CLIENTES, ENTIDAD_ORDENES, ENTIDAD_CANJES];

  /** The minimum of the DER engine that this piece uses (the browser engine). */
  type Motor = {
    abrir(): Promise<void>;
    listar(plural: string): Promise<Record<string, unknown>[]>;
  };

  /** A row of the browser database (a row comes as a plain object). */
  type Fila = Record<string, unknown>;

  class IswcCustomerProfile extends IswcReactive {
    static override tag = 'iswc-customer-profile';
    declare static events: CustomerProfileEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** The browser database the profile reads (empty = only the properties). */
    @prop({ vacio: true }) accessor base = 'iswc-customer-profile';

    /** The id of the customer that is shown (the first one of the database when it is empty). */
    @prop() accessor customer = '';

    /** The currency of the amounts. */
    @prop() accessor currency = 'USD';

    /** The decimals of the amounts. */
    @prop({ type: 'num' }) accessor decimals = 2;

    /** The customer that is shown (the seed when the database is empty). */
    @prop({ type: 'json', reflect: false }) accessor customerData: CustomerData | null = null;

    /** The purchases of the history (the seed when the database is empty). */
    @prop({ type: 'json', reflect: false }) accessor orders: Partial<CustomerOrder>[] = [];

    /** The redemptions (the seed when the database is empty). */
    @prop({ type: 'json', reflect: false }) accessor redemptions: Partial<CustomerRedemption>[] = [];

    /** The customer that is shown (the model). */
    #customer: CustomerData | null = null;

    /** The purchases of the history (the model). */
    #orders: CustomerOrder[] = [];

    /** The redemptions (the model). */
    #redemptions: CustomerRedemption[] = [];

    /** If the data comes from the database (then the properties do not change it). */
    #fromDatabase = false;

    /** If the piece is reading the database. */
    #loading = false;

    /** The engine of the browser database. */
    #motor: Motor | null = null;

    override onConnected(): void {
      this.estado('loading', true);
      void this.#start();
    }

    override onDisconnected(): void {
      this.#motor = null;
    }

    override actualizado(): void {
      this.estado('loading', this.#loading);
      this.estado('empty', !this.#customer);
    }

    /** The customer that arrives in the property: the database wins when it has the data. */
    @watch('customerData')
    onCustomerDataChanged(): void {
      if (this.#fromDatabase) return;
      this.#applyProperties();
    }

    /** The purchases that arrive in the property: the database wins when it has the data. */
    @watch('orders')
    onOrdersChanged(): void {
      if (this.#fromDatabase) return;
      this.#applyProperties();
    }

    /** The redemptions that arrive in the property: the database wins when it has the data. */
    @watch('redemptions')
    onRedemptionsChanged(): void {
      if (this.#fromDatabase) return;
      this.#applyProperties();
    }

    /** The customer that is shown changes: the history is picked again. */
    @watch('customer')
    onCustomerChanged(): void {
      if (this.#fromDatabase) return;
      this.#applyProperties();
    }

    // ---- public API --------------------------------------------------------

    /** The customer that is shown (a copy: the one who reads it does not touch the model). */
    get profile(): CustomerData | null {
      return this.#customer ? { ...this.#customer } : null;
    }

    /** The purchases of the history (a copy, from the newest to the oldest). */
    get history(): CustomerOrder[] {
      return this.#history().map((orden) => ({ ...orden }));
    }

    /** The redemptions (a copy, from the newest to the oldest). */
    get redemptionsList(): CustomerRedemption[] {
      return sortByDateDesc(this.#redemptions).map((canje) => ({ ...canje }));
    }

    /** The accumulated value (the orders that do not count do not add up). */
    get totalValue(): number {
      return accumulatedValue(this.#history());
    }

    /** The value of the redemptions that count. */
    get redeemedTotal(): number {
      return redeemedValue(this.#redemptions);
    }

    /** How many purchases the history has. */
    get orderCount(): number {
      return this.#history().length;
    }

    /** How many redemptions there are. */
    get redemptionCount(): number {
      return this.#redemptions.length;
    }

    /** Picks a purchase of the history (the button of the row does it). */
    pickOrder(id: string): void {
      const orden = this.#history().find((candidate) => candidate.id === id);
      if (!orden) return;
      this.emit('iswc-customer-order', {
        id: orden.id,
        date: orden.date,
        total: orden.total,
        currency: this.currency,
      });
    }

    // ---- view ---------------------------------------------------------------

    override render(): Resultado | null {
      const cliente = this.#customer;
      const historial = this.#history();
      const canjes = this.redemptionsList;
      return html`
        <div class="base" part="base">
          <header class="header" part="header">
            <h3 class="name" part="name">${cliente?.name || this.t('noCustomer')}</h3>
            ${cliente?.document ? html`<span class="document" part="document">${cliente.document}</span>` : ''}
          </header>
          <dl class="contact" part="contact">
            ${cliente?.phone ? html`<div class="fact" part="fact">
              <dt class="fact-label" part="fact-label">${this.t('phone')}</dt>
              <dd class="fact-value" part="fact-value">${cliente.phone}</dd>
            </div>` : ''}
            ${cliente?.email ? html`<div class="fact" part="fact">
              <dt class="fact-label" part="fact-label">${this.t('email')}</dt>
              <dd class="fact-value" part="fact-value">${cliente.email}</dd>
            </div>` : ''}
            ${cliente?.group ? html`<div class="fact" part="fact">
              <dt class="fact-label" part="fact-label">${this.t('group')}</dt>
              <dd class="fact-value" part="fact-value">${cliente.group}</dd>
            </div>` : ''}
            ${cliente?.since ? html`<div class="fact" part="fact">
              <dt class="fact-label" part="fact-label">${this.t('since')}</dt>
              <dd class="fact-value" part="fact-value">${formatDate(cliente.since, this.locale)}</dd>
            </div>` : ''}
          </dl>
          <dl class="totals" part="totals">
            <div class="total" part="total">
              <dt class="total-label" part="total-label">${this.t('totalValue')}</dt>
              <dd class="total-value" part="total-value">${this.#money(this.totalValue)}</dd>
            </div>
            <div class="total" part="total">
              <dt class="total-label" part="total-label">${this.t('purchases')}</dt>
              <dd class="total-value" part="total-value">${this.t('purchasesOf', this.orderCount)}</dd>
            </div>
            <div class="total" part="total">
              <dt class="total-label" part="total-label">${this.t('redemptions')}</dt>
              <dd class="total-value" part="total-value">${this.t('redemptionsOf', this.redemptionCount)}</dd>
            </div>
          </dl>
          <section class="history" part="history" aria-label=${this.t('historyTitle')}>
            <h4 class="history-title" part="history-title">${this.t('historyTitle')}</h4>
            <ul class="purchases" part="purchases">
              ${repetir(historial, (orden: CustomerOrder) => orden.id, (orden: CustomerOrder) => this.#orderTemplate(orden))}
            </ul>
            <p class="empty" part="empty" ?hidden=${historial.length > 0}>${this.t('noPurchases')}</p>
          </section>
          <section class="redemptions" part="redemptions" aria-label=${this.t('redemptionsTitle')}>
            <h4 class="redemption-title" part="redemption-title">${this.t('redemptionsTitle')}</h4>
            <ul class="redemption-list" part="redemption-list">
              ${repetir(canjes, (canje: CustomerRedemption) => canje.id, (canje: CustomerRedemption) => this.#redemptionTemplate(canje))}
            </ul>
            <p class="empty" part="empty" ?hidden=${canjes.length > 0}>${this.t('noRedemptions')}</p>
          </section>
        </div>`;
    }

    // ---- private ------------------------------------------------------------

    /** A purchase of the history (its date, its total and its state). */
    #orderTemplate(orden: CustomerOrder): Resultado {
      const fecha = formatDate(orden.date, this.locale);
      const total = this.#money(orden.total);
      const anulada = orden.state.toLowerCase().startsWith('anulad') || orden.state.toLowerCase().startsWith('cancel');
      return html`
        <li class="purchase" part="purchase" data-id=${orden.id} data-state=${orden.state}>
          <button
            class="purchase-button"
            type="button"
            aria-label=${this.t('purchaseOf', fecha, total)}
            @click=${(): void => this.pickOrder(orden.id)}
          >
            <span class="purchase-date" part="purchase-date">${fecha}</span>
            <span class="purchase-total" part="purchase-total">${total}</span>
          </button>
          ${anulada ? html`<span class="purchase-state" part="purchase-state">${this.t('orderCancelled')}</span>` : ''}
        </li>`;
    }

    /** A redemption (its coupon, its date and its value). */
    #redemptionTemplate(canje: CustomerRedemption): Resultado {
      const anulado = canje.state.toLowerCase().startsWith('anulad') || canje.state.toLowerCase().startsWith('cancel');
      return html`
        <li class="redemption" part="redemption" data-id=${canje.id} data-state=${canje.state}>
          <span class="redemption-coupon" part="redemption-coupon">${canje.coupon}</span>
          <span class="redemption-date" part="redemption-date">${this.t('redeemedOn', formatDate(canje.date, this.locale))}</span>
          <span class="redemption-value" part="redemption-value">${this.#money(canje.value)}</span>
          ${anulado ? html`<span class="purchase-state" part="purchase-state">${this.t('redemptionCancelled')}</span>` : ''}
        </li>`;
    }

    /** The amount with its currency. */
    #money(value: number): string {
      return formatoMoneda(value, this.currency, this.locale, this.decimals);
    }

    /** The purchases of the history of the customer that is shown (from the newest to the oldest). */
    #history(): CustomerOrder[] {
      if (!this.#customer) return [];
      return sortByDateDesc(ordersOf(this.#orders, this.#customer.id));
    }

    // ---- the data ------------------------------------------------------------

    /** Starts: reads the database and, if there is nothing there, keeps the properties. */
    async #start(): Promise<void> {
      const motor = await this.#openMotor();
      this.#motor = motor;
      if (!motor) {
        this.#applyProperties();
        return;
      }
      await this.#read();
    }

    /** Reads the database: the customer, its purchases and its redemptions. */
    async #read(): Promise<void> {
      const motor = this.#motor;
      if (!motor) {
        this.#applyProperties();
        return;
      }
      this.#loading = true;
      this.solicitarRender();
      try {
        const [clientes, ordenes, canjes] = await Promise.all([
          motor.listar(ENTIDAD_CLIENTES.plural),
          motor.listar(ENTIDAD_ORDENES.plural),
          motor.listar(ENTIDAD_CANJES.plural),
        ]);
        if (clientes.length) {
          this.#customer = this.#pickCustomer(clientes);
          this.#orders = ordenes.map((fila) => orderOfRow(fila));
          this.#redemptions = canjes.map((fila) => redemptionOfRow(fila));
          this.#fromDatabase = true;
        }
      } catch {
        /* the database could not be read: the piece keeps the properties */
      }
      this.#loading = false;
      this.solicitarRender();
      this.#announce();
    }

    /** Keeps the data of the properties (the seed). */
    #applyProperties(): void {
      const cliente = normalizeCustomer(this.customerData);
      this.#customer = cliente;
      this.#orders = normalizeOrders(this.orders);
      this.#redemptions = normalizeRedemptions(this.redemptions);
      this.#loading = false;
      this.solicitarRender();
      this.#announce();
    }

    /** The customer of the database: the one that is asked for, or the first one. */
    #pickCustomer(clientes: Fila[]): CustomerData | null {
      const candidatos = clientes.map((fila) => customerOfRow(fila));
      if (!candidatos.length) return null;
      const pedido = this.customer.trim();
      if (!pedido) return candidatos[0] ?? null;
      return candidatos.find((candidato) => candidato.id === pedido) ?? null;
    }

    /** Announces the loaded data. */
    #announce(): void {
      this.emit('iswc-customer-load', {
        customer: this.#customer?.id ?? '',
        orders: this.orderCount,
        redemptions: this.redemptionCount,
        totalValue: this.totalValue,
      });
    }

    /** Opens the DER engine (if the page does not bring it, the piece keeps the properties). */
    async #openMotor(): Promise<Motor | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(DER_SPECIFIER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: ENTIDADES });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }
  }

  define(IswcCustomerProfile);
})();
