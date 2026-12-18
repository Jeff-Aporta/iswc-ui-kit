// @contexto INDICE.md · src/js/components/iswu/crm/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type CustomerData, type CustomerOrder, type CustomerProfileEvents, type CustomerRedemption } from './schemas.ts';
import { formatCurrency } from '../forms/utils/money.js';
import { ENTIDAD_CANJES } from './utils/coupons.js';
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
 * `<iswc-customer-profile>` — la ficha del cliente: sus datos, el historial de sus compras, sus canjes y
 * el valor acumulado.
 *
 * Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`):
 * estados, foco y eventos tipados.
 *
 * Los datos viven en la base de datos del navegador (motor de DER, por CDN con el SHA fijado); también se leen
 * de las propiedades `customerData`, `orders` y `redemptions`. La base de datos manda cuando tiene los datos.
 *
 *   <iswc-customer-profile customer="C-1" base="iswc-demo-crm"></iswc-customer-profile>
 *
 * Atributos
 *   base        la base de datos del navegador que lee la ficha (vacío = solo las propiedades).
 *   customer    el id del cliente que se muestra (el primero de la base de datos cuando está vacío).
 *   currency    la moneda de los importes (por defecto 'USD').
 *   decimals    los decimales de los importes (por defecto 2).
 *
 * Propiedades
 *   customerData  CustomerData | null — el cliente que se muestra.
 *   orders        CustomerOrder[] — las compras del historial.
 *   redemptions   CustomerRedemption[] — los canjes.
 *   totalValue    number — el valor acumulado (las órdenes que no cuentan no suman).
 *   orderCount    number — las compras del historial.
 *   redemptionCount number — los canjes.
 *
 * Eventos
 *   iswc-customer-load   detail: { customer, orders, redemptions, totalValue } — los datos se han cargado.
 *   iswc-customer-order  detail: { id, date, total, currency } — se ha elegido una compra del historial.
 *
 * CSS parts: base, header, name, document, contact, facts, fact, fact-label, fact-value, totals, total, total-label,
 *            total-value, history, history-title, purchase, purchase-date, purchase-total, purchase-state,
 *            redemptions, redemption-title, redemption, redemption-coupon, redemption-value, empty
 * Custom states: loading (está leyendo la base de datos), empty (no hay cliente que mostrar)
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

  /** El motor de DER se pide por el alias del import map (`@der/navegador`): la página lo resuelve por CDN. */
  const DER_SPECIFIER = '@der/navegador';

  /** Los clientes (la misma entidad que la página de prueba siembra). */
  const ENTITY_CLIENTS = {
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

  /** Las compras de los clientes (la misma entidad que la página de prueba siembra). */
  const ENTITY_ORDERS = {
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

  /** Las entidades que lee la pieza (las mismas que declara la página de prueba). */
  const Entities = [ENTITY_CLIENTS, ENTITY_ORDERS, ENTIDAD_CANJES];

  /** El mínimo del motor de DER que usa esta pieza (el motor del navegador). */
type Engine = { abrir(): Promise<void>; listar(plural: string): Promise<Record<string, unknown>[]>; };

  /** Una fila de la base de datos del navegador (una fila llega como un objeto plano). */
  type Row = Record<string, unknown>;

  class IswcCustomerProfile extends IswcReactive {
    static override tag = 'iswc-customer-profile';
    declare static events: CustomerProfileEvents;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** La base de datos del navegador que lee la ficha (vacío = solo las propiedades). */
    @prop({ vacio: true }) accessor base = 'iswc-customer-profile';

    /** El id del cliente que se muestra (el primero de la base de datos cuando está vacío). */
    @prop() accessor customer = '';

    /** La moneda de los importes. */
    @prop() accessor currency = 'USD';

    /** Los decimales de los importes. */
    @prop({ type: 'num' }) accessor decimals = 2;

    /** El cliente que se muestra (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor customerData: CustomerData | null = null;

    /** Las compras del historial (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor orders: Partial<CustomerOrder>[] = [];

    /** Los canjes (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor redemptions: Partial<CustomerRedemption>[] = [];

    /** El cliente que se muestra (el modelo). */
    #customer: CustomerData | null = null;

    /** Las compras del historial (el modelo). */
    #orders: CustomerOrder[] = [];

    /** Los canjes (el modelo). */
    #redemptions: CustomerRedemption[] = [];

    /** Si los datos vienen de la base de datos (entonces las propiedades no los cambian). */
    #fromDatabase = false;

    /** Si la pieza está leyendo la base de datos. */
    #loading = false;

    /** El motor de la base de datos del navegador. */
    #motor: Engine | null = null;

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

    /** El cliente que llega por la propiedad: la base de datos manda cuando tiene los datos. */
    @watch('customerData')
    onCustomerDataChanged(): void {
      if (this.#fromDatabase) return;
      this.#applyProperties();
    }

    /** Las compras que llegan por la propiedad: la base de datos manda cuando tiene los datos. */
    @watch('orders')
    onOrdersChanged(): void {
      if (this.#fromDatabase) return;
      this.#applyProperties();
    }

    /** Los canjes que llegan por la propiedad: la base de datos manda cuando tiene los datos. */
    @watch('redemptions')
    onRedemptionsChanged(): void {
      if (this.#fromDatabase) return;
      this.#applyProperties();
    }

    /** Cambia el cliente que se muestra: el historial se vuelve a elegir. */
    @watch('customer')
    onCustomerChanged(): void {
      if (this.#fromDatabase) return;
      this.#applyProperties();
    }

    // ---- API pública -------------------------------------------------------

    /** El cliente que se muestra (una copia: quien lo lee no toca el modelo). */
    get profile(): CustomerData | null {
      return this.#customer ? { ...this.#customer } : null;
    }

    /** Las compras del historial (una copia, de la más nueva a la más antigua). */
    get history(): CustomerOrder[] {
      return this.#history().map((orden) => ({ ...orden }));
    }

    /** Los canjes (una copia, del más nuevo al más antiguo). */
    get redemptionsList(): CustomerRedemption[] {
      return sortByDateDesc(this.#redemptions).map((canje) => ({ ...canje }));
    }

    /** El valor acumulado (las órdenes que no cuentan no suman). */
    get totalValue(): number {
      return accumulatedValue(this.#history());
    }

    /** El valor de los canjes que cuentan. */
    get redeemedTotal(): number {
      return redeemedValue(this.#redemptions);
    }

    /** Cuántas compras tiene el historial. */
    get orderCount(): number {
      return this.#history().length;
    }

    /** Cuántos canjes hay. */
    get redemptionCount(): number {
      return this.#redemptions.length;
    }

    /** Elige una compra del historial (lo hace el botón de la fila). */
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

    // ---- vista --------------------------------------------------------------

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

    // ---- privado ------------------------------------------------------------

    /** Una compra del historial (su fecha, su total y su estado). */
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

    /** Un canje (su cupón, su fecha y su valor). */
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

    /** El importe con su moneda. */
    #money(value: number): string {
      return formatCurrency(value, this.currency, this.locale, this.decimals);
    }

    /** Las compras del historial del cliente que se muestra (de la más nueva a la más antigua). */
    #history(): CustomerOrder[] {
      if (!this.#customer) return [];
      return sortByDateDesc(ordersOf(this.#orders, this.#customer.id));
    }

    // ---- los datos -----------------------------------------------------------

    /** Arranca: lee la base de datos y, si no hay nada allí, se queda con las propiedades. */
    async #start(): Promise<void> {
      const motor = await this.#openMotor();
      this.#motor = motor;
      if (!motor) {
        this.#applyProperties();
        return;
      }
      await this.#read();
    }

    /** Lee la base de datos: el cliente, sus compras y sus canjes. */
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
          motor.listar(ENTITY_CLIENTS.plural),
          motor.listar(ENTITY_ORDERS.plural),
          motor.listar(ENTIDAD_CANJES.plural),
        ]);
        if (clientes.length) {
          this.#customer = this.#pickCustomer(clientes);
          this.#orders = ordenes.map((fila) => orderOfRow(fila));
          this.#redemptions = canjes.map((fila) => redemptionOfRow(fila));
          this.#fromDatabase = true;
        }
      } catch {
        /* no se pudo leer la base de datos: la pieza se queda con las propiedades */
      }
      this.#loading = false;
      this.solicitarRender();
      this.#announce();
    }

    /** Conserva los datos de las propiedades (la semilla). */
    #applyProperties(): void {
      const cliente = normalizeCustomer(this.customerData);
      this.#customer = cliente;
      this.#orders = normalizeOrders(this.orders);
      this.#redemptions = normalizeRedemptions(this.redemptions);
      this.#loading = false;
      this.solicitarRender();
      this.#announce();
    }

    /** El cliente de la base de datos: el que se pide, o el primero. */
    #pickCustomer(clientes: Row[]): CustomerData | null {
      const candidatos = clientes.map((fila) => customerOfRow(fila));
      if (!candidatos.length) return null;
      const pedido = this.customer.trim();
      if (!pedido) return candidatos[0] ?? null;
      return candidatos.find((candidato) => candidato.id === pedido) ?? null;
    }

    /** Anuncia los datos cargados. */
    #announce(): void {
      this.emit('iswc-customer-load', {
        customer: this.#customer?.id ?? '',
        orders: this.orderCount,
        redemptions: this.redemptionCount,
        totalValue: this.totalValue,
      });
    }

    /** Abre el motor de DER (si la página no lo trae, la pieza se queda con las propiedades). */
    async #openMotor(): Promise<Engine | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(DER_SPECIFIER)) as { crearMotorNavegador?: (opciones: unknown) => Engine };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: Entities });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }
  }

  define(IswcCustomerProfile);
})();
