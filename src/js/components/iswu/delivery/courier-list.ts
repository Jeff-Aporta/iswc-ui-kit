// @contexto INDICE.md · src/components/delivery/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type Courier, type CourierFilter, type CourierListEvents, type CourierState } from './schemas.ts';
import {
  COURIER_FILTERS,
  filterCouriers,
  minutesSince,
  normalizeCouriers,
  sortCouriers,
} from './utils/courier.js';
import css from 'iswc:css';

/**
 * `<iswc-courier-list>` — la lista de repartidores: cada uno con su estado (libre, ocupado, en descanso o fuera de
 * línea), la carga que tiene asignada y el último punto al que llegó.
 *
 * Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`):
 * estados, foco y eventos tipados.
 *
 * Los repartidores viven en la base de datos del navegador (motor DER, por CDN con el SHA fijado); también se leen
 * de la propiedad `couriers`. Gana la base de datos cuando tiene los datos.
 *
 *   <iswc-courier-list base="iswc-demo-courier"></iswc-courier-list>
 *
 * Atributos
 *   base     la base de datos del navegador que lee la lista (vacío = solo la propiedad).
 *   couriers los repartidores, en JSON (la semilla cuando la base de datos está vacía).
 *   filter   el estado que se muestra (`all` = todos los estados).
 *
 * Propiedades
 *   couriers Courier[] — los repartidores de la lista.
 *   base     string — la base de datos del navegador.
 *   filter   CourierFilter — el estado que se muestra.
 *
 * Slots
 *   empty    lo que se pinta cuando no hay repartidores.
 *
 * Eventos
 *   iswc-courier-load   detail: { couriers } — la lista se cargó.
 *   iswc-courier-select detail: { courier, state } — se eligió un repartidor.
 *
 * CSS parts: base, summary, summary-label, count, free, list, courier, head, name, badge, phone, zone, data,
 *            load, load-value, last-point, last-point-value, ago, deliveries, pick, empty
 * Custom states: loading (está leyendo la base de datos), empty (no hay repartidores)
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

  /** Al motor de DER se le pide por el alias del import map (`@der/navegador`): la página lo resuelve por CDN. */
  const SPECIFIER_DER = '@der/navegador';

  /** Los repartidores de la entrega (los mismos que siembra la página de prueba). */
  const ENTITY_COURIERS = {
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

  /** El mínimo del motor de DER que usa esta pieza (el motor del navegador). */
type Engine = { abrir(): Promise<void>; listar(plural: string): Promise<Record<string, unknown>[]>; };

  /** Una fila de la base de datos del navegador (una fila llega como objeto plano). */
  type Row = Record<string, unknown>;

  /** Cuántos ticks pasan entre dos lecturas de la base de datos (tres ticks son treinta segundos). */
  const TICKS_BETWEEN_READS = 3;

  /** Cuántos milisegundos pasan entre dos pintados (los minutos del último punto cambian). */
  const MS_BETWEEN_PAINTED = 10000;

  class IswcCourierList extends IswcReactive {
    static override tag = 'iswc-courier-list';
    declare static events: CourierListEvents;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** Los repartidores de la lista (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor couriers: Partial<Courier>[] = [];

    /** La base de datos del navegador que lee la lista (vacío = solo la propiedad). */
    @prop({ vacio: true }) accessor base = 'iswc-courier-list';

    /** El estado que se muestra (`all` = todos los estados). */
    @prop({ enum: COURIER_FILTERS }) accessor filter: CourierFilter = 'all';

    /** Los repartidores que se muestran (el modelo). */
    #couriers: Courier[] = [];

    /** El instante del último pintado (los minutos del último punto cuentan desde aquí). */
    #now = Date.now();

    /** Si la pieza está leyendo la base de datos. */
    #loading = false;

    /** Si los datos vienen de la base de datos (entonces la propiedad no los cambia). */
    #fromDatabase = false;

    /** El motor de la base de datos del navegador. */
    #motor: Engine | null = null;

    /** El temporizador de la lista (lee la base de datos y repinta los minutos). */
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

    /** Los repartidores que llegan por la propiedad (la base de datos gana cuando tiene los datos). */
    @watch('couriers')
    onCouriersChanged(): void {
      if (this.#fromDatabase) return;
      this.#couriers = normalizeCouriers(this.couriers);
      this.solicitarRender();
    }

    /** El estado que se muestra (filtra la lista). */
    @watch('filter')
    onFilterChanged(): void {
      this.solicitarRender();
    }

    // ---- API pública -------------------------------------------------------

    /** Los repartidores que se muestran (una copia: quien la lee no toca el modelo). */
    get couriersOfList(): Courier[] {
      return this.#visible().map((courier) => ({ ...courier }));
    }

    /** Los repartidores de la lista antes del filtro (una copia). */
    get allCouriers(): Courier[] {
      return this.#couriers.map((courier) => ({ ...courier }));
    }

    /** Cuántos repartidores están libres. */
    get freeCount(): number {
      return this.#couriers.filter((courier) => (courier.state ?? 'available') === 'available').length;
    }

    /** `true` cuando no hay ningún repartidor que ver. */
    get empty(): boolean {
      return this.#visible().length === 0;
    }

    /** Elige un repartidor (lo hace el botón de la fila). */
    selectCourier(courierId: string): void {
      const courier = this.#couriers.find((candidate) => candidate.id === courierId);
      if (!courier) return;
      this.emit('iswc-courier-select', { courier: courier.id, state: courier.state ?? 'available' });
    }

    // ---- vista ---------------------------------------------------------------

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

    // ---- privados -------------------------------------------------------------

    /** Los repartidores que se muestran (el filtro y el orden de la lista). */
    #visible(): Courier[] {
      return sortCouriers(filterCouriers(this.#couriers, this.filter));
    }

    /** La fila de un repartidor (su nombre, su estado, su carga y su último punto). */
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

    // ---- los datos ------------------------------------------------------------

    /** Arranca: lee la base de datos y, si no hay nada allí, se queda con la propiedad. */
    async #start(): Promise<void> {
      const motor = await this.#openEngine();
      this.#motor = motor;
      if (!motor) {
        this.#applyProperties();
        return;
      }
      await this.#read();
    }

    /** Lee los repartidores de la base de datos. */
    async #read(): Promise<void> {
      const motor = this.#motor;
      if (!motor) {
        this.#applyProperties();
        return;
      }
      this.#loading = true;
      this.solicitarRender();
      const filas = await motor.listar(ENTITY_COURIERS.plural);
      this.#couriers = normalizeCouriers(filas.map((row) => this.#courierOfRow(row)));
      this.#fromDatabase = this.#couriers.length > 0;
      this.#loading = false;
      this.solicitarRender();
      this.emit('iswc-courier-load', { couriers: this.#couriers.length });
    }

    /** Mira otra vez la base de datos (el último punto de los repartidores se mueve). */
    async #poll(): Promise<void> {
      const motor = this.#motor;
      if (!motor) return;
      try {
        const filas = await motor.listar(ENTITY_COURIERS.plural);
        this.#couriers = normalizeCouriers(filas.map((row) => this.#courierOfRow(row)));
        this.solicitarRender();
      } catch {
        /* la base de datos no se pudo leer: la lista se queda con lo que hay */
      }
    }

    /** Se queda con los datos de la propiedad (la semilla). */
    #applyProperties(): void {
      this.#couriers = normalizeCouriers(this.couriers);
      this.#loading = false;
      this.solicitarRender();
      this.emit('iswc-courier-load', { couriers: this.#couriers.length });
    }

    /** Abre el motor de DER (si la página no lo trae, la lista se queda con la propiedad). */
    async #openEngine(): Promise<Engine | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(SPECIFIER_DER)) as { crearMotorNavegador?: (opciones: unknown) => Engine };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTITY_COURIERS] });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }

    /** Un repartidor de una fila de la base de datos. */
    #courierOfRow(row: Row): Partial<Courier> {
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

    // ---- el temporizador --------------------------------------------------------

    /** Arranca el temporizador de la lista (repinta los minutos y lee la base de datos cada pocos segundos). */
    #startTimer(): void {
      if (this.#timer !== null) return;
      let ticks = 0;
      this.#timer = window.setInterval(() => {
        this.#now = Date.now();
        this.solicitarRender();
        ticks += 1;
        if (ticks % TICKS_BETWEEN_READS === 0) void this.#poll();
      }, MS_BETWEEN_PAINTED);
    }

    /** Para el temporizador de la lista. */
    #stopTimer(): void {
      if (this.#timer === null) return;
      window.clearInterval(this.#timer);
      this.#timer = null;
    }
  }

  define(IswcCourierList);
})();
