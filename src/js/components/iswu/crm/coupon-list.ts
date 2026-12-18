// @contexto INDICE.md · src/js/components/iswu/crm/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type RedemptionRow, type CouponRow, type CouponFilter, type CouponListEvents } from './schemas.ts';
import { formatCurrency } from '../forms/utils/money.js';
import { ENTIDAD_CANJES, ENTIDAD_CUPONES } from './utils/coupons.js';
import {
  redemptionsOf,
  ofState,
  statesOf,
  filterCoupons,
  filterActive,
  todayOf,
  normalizeRedemptions,
  normalizeCoupons,
  normalizeFilter,
  sortByCode,
  usesOf,
  validityOf,
} from './utils/coupon-list.js';
import css from 'iswc:css';

/**
 * `<iswc-coupon-list>` — la lista de cupones: la vigencia, el estado, los usos y el historial de canje de cada uno.
 *
 * Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`):
 * estados, foco y eventos tipados.
 *
 * Los cupones y los canjes viven en la base de datos del navegador (motor de DER, por CDN con el SHA fijado) y
 * también llegan por las propiedades `coupons` y `redemptions`. La base manda cuando tiene datos.
 *
 *   <iswc-coupon-list base="iswc-demo-crm" currency="COP" decimals="0"></iswc-coupon-list>
 *
 * Attributes
 *   base        la base de datos del navegador de la que se leen los cupones (vacio = solo las propiedades).
 *   coupons     los cupones, en JSON (la semilla cuando la base esta vacia).
 *   redemptions los canjes, en JSON (la semilla cuando la base esta vacia).
 *   estado      el estado que se ve (vacio = todos).
 *   busqueda    lo que se busca en el codigo o en el nombre (vacio = todos).
 *   currency    la moneda de los importes (codigo ISO 4217).
 *   decimals    los decimales de los importes (0-6).
 *   selectable  si los cupones se pueden picar (true).
 *   filters     si se ve la barra de filtros (true).
 *   historial   si se ve el historial de canje de cada cupon (true).
 *   hoy         el dia de referencia del estado (YYYY-MM-DD; vacio = hoy).
 *
 * Properties
 *   cupones     CouponFila[] — los cupones que se ven (con los filtros aplicados).
 *   todos       CouponFila[] — todos los cupones (sin filtros).
 *   filtros     CouponFiltros — los filtros que hay puestos.
 *   estados     string[] — los estados que hay (los del filtro).
 *   vacio       boolean — si no hay ningun cupon que ver.
 *   totalCanjes number — los canjes de los cupones que se ven.
 *
 * Events
 *   iswc-coupon-list-load   detail: { total, visibles, canjes } — se cargaron los cupones.
 *   iswc-coupon-list-filter detail: { estado, busqueda, visibles } — se aplicaron los filtros.
 *   iswc-coupon-select      detail: { id, codigo, estado, usos, maxUsos } — se pico un cupon.
 *
 * CSS parts: base, cabecera, titulo, resumen, filtros, filtro, filtro-etiqueta, filtro-control, limpiar, lista,
 *            cupon, cupon-cabecera, codigo, codigo-boton, nombre, pastilla, datos, dato, dato-etiqueta, dato-valor,
 *            vigencia, usos, beneficio, canjes, canjes-titulo, canje-lista, canje, canje-fecha, canje-cliente,
 *            canje-valor, canje-estado, vacio
 * Custom states: loading (lee la base de datos), empty (no hay cupones que ver), filtered (hay filtros puestos)
 */
(() => {
  registrarTerminos('es', {
    couponListTitle: 'Cupones',
    couponListState: 'Estado',
    couponListAll: 'Todos',
    couponListSearch: 'Codigo o nombre',
    couponListClear: 'Limpiar filtros',
    couponListValidity: 'Vigencia',
    couponListUses: 'Usos',
    couponListBenefit: 'Beneficio',
    couponListHistory: 'Historial de canje',
    couponListNoHistory: 'Sin canjes',
    couponListEmpty: 'No hay cupones',
    couponListEmptyFiltered: 'No hay cupones con estos filtros',
    couponListNoValidity: 'Sin vigencia',
    couponListUnlimited: 'sin limite',
    couponListSummary: (total: number, visibles: number) => (visibles === total ? `${total} cupones` : `${visibles} de ${total} cupones`),
    couponListUsesOf: (usos: number, max: number) => (max > 0 ? `${usos} de ${max}` : `${usos}`),
    couponListPercent: (valor: number) => `${valor}%`,
    couponListRedemptionsOf: (count: number) => (count === 1 ? '1 canje' : `${count} canjes`),
    couponListPick: (codigo: string) => `Ver el cupon ${codigo}`,
  });

  /** El motor de DER se pide por el alias del import map (`@der/navegador`): la pagina lo resuelve por CDN. */
  const DER_SPECIFIER = '@der/navegador';

  /** Lo minimo del motor de DER que usa esta pieza (el motor de navegador). */
type Engine = { abrir(): Promise<void>; listar(plural: string): Promise<Record<string, unknown>[]>; };

  /** Una fila de la base de datos del navegador (una fila viene como un objeto plano). */
  type Row = Record<string, unknown>;

  class IswcCouponList extends IswcReactive {
    static override tag = 'iswc-coupon-list';
    declare static events: CouponListEvents;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** La base de datos del navegador de la que se leen los cupones (vacio = solo las propiedades). */
    @prop({ vacio: true }) accessor base = 'iswc-coupon-list';

    /** Los cupones (la semilla cuando la base esta vacia). */
    @prop({ type: 'json', reflect: false }) accessor coupons: Partial<CouponRow>[] = [];

    /** Los canjes (la semilla cuando la base esta vacia). */
    @prop({ type: 'json', reflect: false }) accessor redemptions: Partial<RedemptionRow>[] = [];

    /** El estado que se ve (vacio = todos). */
    @prop({ attr: 'estado' }) accessor filtroEstado = '';

    /** Lo que se busca en el codigo o en el nombre (vacio = todos). */
    @prop() accessor busqueda = '';

    /** La moneda (codigo ISO 4217). */
    @prop() accessor currency = 'USD';

    /** Los decimales de los importes (0-6). */
    @prop({ type: 'num' }) accessor decimals = 2;

    /** Si los cupones se pueden picar. */
    @prop({ type: 'bool' }) accessor selectable = true;

    /** Si se ve la barra de filtros. */
    @prop({ type: 'bool' }) accessor filters = true;

    /** Si se ve el historial de canje de cada cupon. */
    @prop({ type: 'bool' }) accessor historial = true;

    /** El dia de referencia del estado (YYYY-MM-DD; vacio = hoy). */
    @prop() accessor hoy = '';

    /** Todos los cupones (sin filtros). */
    #filas: CouponRow[] = [];

    /** Los cupones que se ven (con los filtros aplicados). */
    #visibles: CouponRow[] = [];

    /** Los canjes (el historial de canje de los cupones). */
    #canjes: RedemptionRow[] = [];

    /** Si los datos vienen de la base de datos (entonces las propiedades no los cambian). */
    #fromDatabase = false;

    /** Si la pieza esta leyendo la base de datos. */
    #leyendo = false;

    /** El motor de la base de datos del navegador. */
    #motor: Engine | null = null;

    /** El id del nodo que tenia el foco antes de pintar (para devolverlo). */
    #focusId = '';

    override onConnected(): void {
      this.estado('loading', true);
      void this.#arrancar();
    }

    override onDisconnected(): void {
      this.#motor = null;
    }

    override actualizado(): void {
      this.estado('loading', this.#leyendo);
      this.estado('empty', this.vacio);
      this.estado('filtered', filterActive(this.#filterCurrent()));
      this.#returnFocus();
    }

    /** Los cupones de la propiedad cambian: se ven (si la base no los tiene). */
    @watch('coupons')
    onCouponsChanged(): void {
      if (this.#fromDatabase) return;
      this.#filas = sortByCode(normalizeCoupons(this.coupons as unknown as Row[]));
      this.#recalculate(false);
    }

    /** Los canjes de la propiedad cambian: se ven (si la base no los tiene). */
    @watch('redemptions')
    onRedemptionsChanged(): void {
      if (this.#fromDatabase) return;
      this.#canjes = normalizeRedemptions(this.redemptions as unknown as Row[]);
      this.#recalculate(false);
    }

    /** El filtro por estado cambia: se vuelve a pintar la lista. */
    @watch('filtroEstado')
    onFilterStateChanged(): void {
      this.#recalculate(true);
    }

    /** La busqueda cambia: se vuelve a pintar la lista. */
    @watch('busqueda')
    onSearchChanged(): void {
      this.#recalculate(true);
    }

    /** La moneda o los decimales cambian: los importes se vuelven a pintar. */
    @watch('currency')
    onCurrencyChanged(): void {
      this.solicitarRender();
    }

    @watch('decimals')
    onDecimalsChanged(): void {
      this.solicitarRender();
    }

    /** El dia de referencia cambia: los estados se vuelven a calcular. */
    @watch('hoy')
    onTodayChanged(): void {
      this.#recalculate(false);
    }

    // ---- API publica --------------------------------------------------------

    /** Los cupones que se ven (una copia: quien la lee no toca el modelo). */
    get cupones(): CouponRow[] {
      return this.#visibles.map((cupon) => ({ ...cupon }));
    }

    /** Todos los cupones (sin filtros; una copia). */
    get todos(): CouponRow[] {
      return this.#filas.map((cupon) => ({ ...cupon }));
    }

    /** Los filtros que hay puestos. */
    get filtros(): CouponFilter {
      return normalizeFilter(this.#filterCurrent());
    }

    /** Los estados que hay en la lista (los del filtro). */
    get estados(): string[] {
      return statesOf(this.#filas, this.#canjes, this.#ReferenceDay());
    }

    /** `true` cuando no hay ningun cupon que ver. */
    get vacio(): boolean {
      return this.#visibles.length === 0;
    }

    /** Los canjes de los cupones que se ven. */
    get totalRedemptions(): number {
      return this.#visibles.reduce((total, cupon) => total + redemptionsOf(cupon, this.#canjes).length, 0);
    }

    /** Vuelve a leer los cupones de la base de datos. */
    async reload(): Promise<void> {
      await this.#BaseRead();
    }

    /** Quita los filtros (el estado y la busqueda). */
    limpiar(): void {
      this.filtroEstado = '';
      this.busqueda = '';
      this.#recalculate(true);
    }

    /** Pica un cupon de la lista (avisa con `iswc-coupon-select`). */
    seleccionar(id: string): void {
      const cupon = this.#visibles.find((candidato) => candidato.id === id || candidato.codigo === id);
      if (!cupon) return;
      this.emit('iswc-coupon-select', {
        id: cupon.id,
        codigo: cupon.codigo,
        estado: ofState(cupon, this.#canjes, this.#ReferenceDay()),
        usos: usesOf(cupon, this.#canjes),
        maxUsos: cupon.maxUsos,
      });
    }

    // ---- vista --------------------------------------------------------------

    override render(): Resultado | null {
      this.#captureFocus();
      const visibles = this.#visibles;
      const filtros = this.#filterCurrent();
      const estados = this.estados;
      const activo = filterActive(filtros);
      return html`
        <article class="base" part="base">
          <header class="cabecera" part="cabecera">
            <h2 class="titulo" part="titulo">${this.t('couponListTitle')}</h2>
            <p class="resumen" part="resumen" role="status">${this.t('couponListSummary', this.#filas.length, visibles.length)}</p>
          </header>

          ${this.filters ? html`
            <div class="filtros" part="filtros">
              <label class="filtro" part="filtro" for="estado">
                <span class="filtro-etiqueta" part="filtro-etiqueta">${this.t('couponListState')}</span>
                <select class="filtro-control" part="filtro-control" id="estado" @change=${(e: Event): void => this.#changeState(e)}>
                  <option value="">${this.t('couponListAll')}</option>
                  ${repetir(estados, (estado: string) => estado, (estado: string) => html`<option value=${estado}>${estado}</option>`)}
                </select>
              </label>
              <label class="filtro" part="filtro" for="busqueda">
                <span class="filtro-etiqueta" part="filtro-etiqueta">${this.t('couponListSearch')}</span>
                <input class="filtro-control" part="filtro-control" id="busqueda" type="search" .value=${filtros.busqueda}
                  @input=${(e: Event): void => this.#changeSearch(e)} />
              </label>
              <button class="limpiar" part="limpiar" type="button" ?disabled=${!activo} @click=${(): void => this.limpiar()}>${this.t('couponListClear')}</button>
              <slot name="filters"></slot>
            </div>` : ''}

          <ul class="lista" part="lista" aria-busy=${this.#leyendo ? 'true' : 'false'}>
            ${repetir(visibles, (cupon: CouponRow) => cupon.id || cupon.codigo, (cupon: CouponRow) => this.#couponTemplate(cupon))}
          </ul>

          <p class="vacio" part="vacio" role="status" ?hidden=${!this.vacio}>
            <slot name="empty">${activo ? this.t('couponListEmptyFiltered') : this.t('couponListEmpty')}</slot>
          </p>
        </article>`;
    }

    // ---- privado ------------------------------------------------------------

    /** Un cupon de la lista (el codigo, el estado, la vigencia, los usos y el historial de canje). */
    #couponTemplate(cupon: CouponRow): Resultado {
      const hoy = this.#ReferenceDay();
      const estado = ofState(cupon, this.#canjes, hoy);
      const usos = usesOf(cupon, this.#canjes);
      const canjes = redemptionsOf(cupon, this.#canjes);
      const vigencia = validityOf(cupon);
      return html`
        <li class="cupon" part="cupon" data-id=${cupon.id} data-codigo=${cupon.codigo} data-estado=${estado}>
          <div class="cupon-cabecera" part="cupon-cabecera">
            ${this.selectable ? html`
              <button class="codigo-boton" part="codigo-boton" type="button" aria-label=${this.t('couponListPick', cupon.codigo)}
                @click=${(): void => this.seleccionar(cupon.id)}>${cupon.codigo || '—'}</button>` : html`
              <span class="codigo" part="codigo">${cupon.codigo || '—'}</span>`}
            ${cupon.nombre ? html`<span class="nombre" part="nombre">${cupon.nombre}</span>` : ''}
            <span class="pastilla" part="pastilla" data-estado=${estado}>${estado}</span>
          </div>
          <dl class="datos" part="datos">
            <div class="dato" part="dato">
              <dt class="dato-etiqueta" part="dato-etiqueta">${this.t('couponListValidity')}</dt>
              <dd class="dato-valor vigencia" part="vigencia">${this.#validityText(vigencia)}</dd>
            </div>
            <div class="dato" part="dato">
              <dt class="dato-etiqueta" part="dato-etiqueta">${this.t('couponListUses')}</dt>
              <dd class="dato-valor usos" part="usos" data-usos=${usos}>${this.t('couponListUsesOf', usos, cupon.maxUsos)}${cupon.maxUsos > 0 ? '' : ` ${this.t('couponListUnlimited')}`}</dd>
            </div>
            <div class="dato" part="dato">
              <dt class="dato-etiqueta" part="dato-etiqueta">${this.t('couponListBenefit')}</dt>
              <dd class="dato-valor beneficio" part="beneficio">${this.#beneficio(cupon)}</dd>
            </div>
          </dl>
          ${this.historial ? html`
            <details class="canjes" part="canjes">
              <summary class="canjes-titulo" part="canjes-titulo">${this.t('couponListHistory')} · ${this.t('couponListRedemptionsOf', canjes.length)}</summary>
              ${canjes.length ? html`
                <ul class="canje-lista" part="canje-lista">
                  ${repetir(canjes, (canje: RedemptionRow) => canje.id, (canje: RedemptionRow) => html`
                    <li class="canje" part="canje" data-id=${canje.id} data-estado=${canje.estado}>
                      <span class="canje-fecha" part="canje-fecha">${canje.fecha || '—'}</span>
                      <span class="canje-cliente" part="canje-cliente">${canje.clienteId || '—'}</span>
                      <span class="canje-valor" part="canje-valor">${this.#importe(canje.valor)}</span>
                      <span class="canje-estado" part="canje-estado">${canje.estado || '—'}</span>
                    </li>`)}
                </ul>` : html`<p class="canjes-vacias" part="canjes-vacias">${this.t('couponListNoHistory')}</p>`}
            </details>` : ''}
        </li>`;
    }

    /** El dia de referencia del estado (el que dice la propiedad; si no, hoy). */
    #ReferenceDay(): string {
      return todayOf(this.hoy);
    }

    /** La vigencia de un cupon (los dos dias, o el aviso de que no tiene). */
    #validityText(vigencia: { desde: string; hasta: string }): string {
      if (!vigencia.desde && !vigencia.hasta) return this.t('couponListNoValidity');
      if (vigencia.desde && vigencia.hasta) return `${vigencia.desde} → ${vigencia.hasta}`;
      if (vigencia.desde) return `${vigencia.desde} →`;
      return `→ ${vigencia.hasta}`;
    }

    /** El beneficio del cupon (el porcentaje o el importe). */
    #beneficio(cupon: CouponRow): string {
      if (cupon.tipoDescuento.toLowerCase().startsWith('porc')) return this.t('couponListPercent', cupon.valor);
      if (cupon.tipoDescuento) return this.#importe(cupon.valor);
      return '—';
    }

    /** El importe con su moneda. */
    #importe(valor: number): string {
      return formatCurrency(valor, this.currency, this.locale, this.decimals);
    }

    /** Los filtros que hay puestos (los de las propiedades). */
    #filterCurrent(): CouponFilter {
      return { estado: this.filtroEstado, busqueda: this.busqueda };
    }

    /** El estado que se ve. */
    #changeState(evento: Event): void {
      this.filtroEstado = (evento.target as HTMLSelectElement).value;
    }

    /** Lo que se busca. */
    #changeSearch(evento: Event): void {
      this.busqueda = (evento.target as HTMLInputElement).value;
    }

    /** Vuelve a pintar la lista con los filtros puestos. */
    #recalculate(notify: boolean): void {
      const filtros = this.#filterCurrent();
      this.#visibles = filterCoupons(this.#filas, this.#canjes, filtros, this.#ReferenceDay());
      this.solicitarRender();
      if (!notify) return;
      this.emit('iswc-coupon-list-filter', {
        estado: filtros.estado,
        busqueda: filtros.busqueda,
        visibles: this.#visibles.length,
      });
    }

    /** El nodo que tenia el foco antes de pintar (para devolverlo despues). */
    #captureFocus(): void {
      const activo = this.shadowRoot?.activeElement as HTMLElement | null;
      this.#focusId = activo?.id ?? '';
    }

    /** Devuelve el foco al nodo que lo tenia (el buscador se repinta en cada pulsacion). */
    #returnFocus(): void {
      if (!this.#focusId) return;
      const nodo = this.shadowRoot?.getElementById(this.#focusId) as HTMLInputElement | null;
      if (!nodo) return;
      if (this.shadowRoot?.activeElement === nodo) return;
      nodo.focus();
      if (typeof nodo.setSelectionRange === 'function') {
        nodo.setSelectionRange(nodo.value.length, nodo.value.length);
      }
    }

    // ---- los datos ----------------------------------------------------------

    /** Arranca: lee la base de datos y, si no hay, se queda con las propiedades. */
    async #arrancar(): Promise<void> {
      const motor = await this.#abrirMotor();
      this.#motor = motor;
      if (!motor) {
        this.#useProperty();
        return;
      }
      await this.#BaseRead();
    }

    /** Los cupones de la base de datos del navegador (y sus canjes). */
    async #BaseRead(): Promise<void> {
      const motor = this.#motor;
      if (!motor) {
        this.#useProperty();
        return;
      }
      this.#leyendo = true;
      this.solicitarRender();
      try {
        const [cupones, canjes] = await Promise.all([
          motor.listar(ENTIDAD_CUPONES.plural),
          motor.listar(ENTIDAD_CANJES.plural),
        ]);
        if (cupones.length) {
          this.#filas = sortByCode(normalizeCoupons(cupones));
          this.#canjes = normalizeRedemptions(canjes);
          this.#fromDatabase = true;
        }
      } catch {
        /* la base no se pudo leer: se queda con las propiedades */
      }
      this.#leyendo = false;
      this.#recalculate(false);
      this.emit('iswc-coupon-list-load', {
        total: this.#filas.length,
        visibles: this.#visibles.length,
        canjes: this.#canjes.length,
      });
    }

    /** Se queda con lo que llega en las propiedades (la semilla). */
    #useProperty(): void {
      this.#filas = sortByCode(normalizeCoupons(this.coupons as unknown as Row[]));
      this.#canjes = normalizeRedemptions(this.redemptions as unknown as Row[]);
      this.#leyendo = false;
      this.#recalculate(false);
      this.emit('iswc-coupon-list-load', {
        total: this.#filas.length,
        visibles: this.#visibles.length,
        canjes: this.#canjes.length,
      });
    }

    /** Abre el motor de DER (si la pagina no lo trae, se queda con las propiedades). */
    async #abrirMotor(): Promise<Engine | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(DER_SPECIFIER)) as { crearMotorNavegador?: (opciones: unknown) => Engine };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTIDAD_CUPONES, ENTIDAD_CANJES] });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }
  }

  define(IswcCouponList);
})();
