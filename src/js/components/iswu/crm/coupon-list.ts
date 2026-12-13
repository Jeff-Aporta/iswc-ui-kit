// @contexto INDICE.md · src/js/components/iswu/crm/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import { formatoMoneda } from '../forms/utils/money.js';
import { ENTIDAD_CANJES, ENTIDAD_CUPONES } from './utils/cupones.js';
import {
  canjesDe,
  estadoDe,
  estadosDe,
  filtrarCupones,
  filtrosActivos,
  hoyDe,
  normalizarCanjes,
  normalizarCupones,
  normalizarFiltros,
  ordenarPorCodigo,
  usosDe,
  vigenciaDe,
} from './utils/coupon-list.js';
import type { CanjeFila, CouponFila, CouponFiltros, CouponListEventos } from './schemas/coupon-list.schemas.js';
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
  type Motor = {
    abrir(): Promise<void>;
    listar(plural: string): Promise<Record<string, unknown>[]>;
  };

  /** Una fila de la base de datos del navegador (una fila viene como un objeto plano). */
  type Fila = Record<string, unknown>;

  class IswcCouponList extends IswcReactive {
    static override tag = 'iswc-coupon-list';
    declare static events: CouponListEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** La base de datos del navegador de la que se leen los cupones (vacio = solo las propiedades). */
    @prop({ vacio: true }) accessor base = 'iswc-coupon-list';

    /** Los cupones (la semilla cuando la base esta vacia). */
    @prop({ type: 'json', reflect: false }) accessor coupons: Partial<CouponFila>[] = [];

    /** Los canjes (la semilla cuando la base esta vacia). */
    @prop({ type: 'json', reflect: false }) accessor redemptions: Partial<CanjeFila>[] = [];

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
    #filas: CouponFila[] = [];

    /** Los cupones que se ven (con los filtros aplicados). */
    #visibles: CouponFila[] = [];

    /** Los canjes (el historial de canje de los cupones). */
    #canjes: CanjeFila[] = [];

    /** Si los datos vienen de la base de datos (entonces las propiedades no los cambian). */
    #fromDatabase = false;

    /** Si la pieza esta leyendo la base de datos. */
    #leyendo = false;

    /** El motor de la base de datos del navegador. */
    #motor: Motor | null = null;

    /** El id del nodo que tenia el foco antes de pintar (para devolverlo). */
    #focoId = '';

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
      this.estado('filtered', filtrosActivos(this.#filtrosActuales()));
      this.#devolverFoco();
    }

    /** Los cupones de la propiedad cambian: se ven (si la base no los tiene). */
    @watch('coupons')
    onCouponsChanged(): void {
      if (this.#fromDatabase) return;
      this.#filas = ordenarPorCodigo(normalizarCupones(this.coupons as unknown as Fila[]));
      this.#recalcular(false);
    }

    /** Los canjes de la propiedad cambian: se ven (si la base no los tiene). */
    @watch('redemptions')
    onRedemptionsChanged(): void {
      if (this.#fromDatabase) return;
      this.#canjes = normalizarCanjes(this.redemptions as unknown as Fila[]);
      this.#recalcular(false);
    }

    /** El filtro por estado cambia: se vuelve a pintar la lista. */
    @watch('filtroEstado')
    onFiltroEstadoChanged(): void {
      this.#recalcular(true);
    }

    /** La busqueda cambia: se vuelve a pintar la lista. */
    @watch('busqueda')
    onBusquedaChanged(): void {
      this.#recalcular(true);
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
    onHoyChanged(): void {
      this.#recalcular(false);
    }

    // ---- API publica --------------------------------------------------------

    /** Los cupones que se ven (una copia: quien la lee no toca el modelo). */
    get cupones(): CouponFila[] {
      return this.#visibles.map((cupon) => ({ ...cupon }));
    }

    /** Todos los cupones (sin filtros; una copia). */
    get todos(): CouponFila[] {
      return this.#filas.map((cupon) => ({ ...cupon }));
    }

    /** Los filtros que hay puestos. */
    get filtros(): CouponFiltros {
      return normalizarFiltros(this.#filtrosActuales());
    }

    /** Los estados que hay en la lista (los del filtro). */
    get estados(): string[] {
      return estadosDe(this.#filas, this.#canjes, this.#diaDeReferencia());
    }

    /** `true` cuando no hay ningun cupon que ver. */
    get vacio(): boolean {
      return this.#visibles.length === 0;
    }

    /** Los canjes de los cupones que se ven. */
    get totalCanjes(): number {
      return this.#visibles.reduce((total, cupon) => total + canjesDe(cupon, this.#canjes).length, 0);
    }

    /** Vuelve a leer los cupones de la base de datos. */
    async reload(): Promise<void> {
      await this.#leerDeBase();
    }

    /** Quita los filtros (el estado y la busqueda). */
    limpiar(): void {
      this.filtroEstado = '';
      this.busqueda = '';
      this.#recalcular(true);
    }

    /** Pica un cupon de la lista (avisa con `iswc-coupon-select`). */
    seleccionar(id: string): void {
      const cupon = this.#visibles.find((candidato) => candidato.id === id || candidato.codigo === id);
      if (!cupon) return;
      this.emit('iswc-coupon-select', {
        id: cupon.id,
        codigo: cupon.codigo,
        estado: estadoDe(cupon, this.#canjes, this.#diaDeReferencia()),
        usos: usosDe(cupon, this.#canjes),
        maxUsos: cupon.maxUsos,
      });
    }

    // ---- vista --------------------------------------------------------------

    override render(): Resultado | null {
      this.#capturarFoco();
      const visibles = this.#visibles;
      const filtros = this.#filtrosActuales();
      const estados = this.estados;
      const activo = filtrosActivos(filtros);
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
                <select class="filtro-control" part="filtro-control" id="estado" @change=${(e: Event): void => this.#cambiarEstado(e)}>
                  <option value="">${this.t('couponListAll')}</option>
                  ${repetir(estados, (estado: string) => estado, (estado: string) => html`<option value=${estado}>${estado}</option>`)}
                </select>
              </label>
              <label class="filtro" part="filtro" for="busqueda">
                <span class="filtro-etiqueta" part="filtro-etiqueta">${this.t('couponListSearch')}</span>
                <input class="filtro-control" part="filtro-control" id="busqueda" type="search" .value=${filtros.busqueda}
                  @input=${(e: Event): void => this.#cambiarBusqueda(e)} />
              </label>
              <button class="limpiar" part="limpiar" type="button" ?disabled=${!activo} @click=${(): void => this.limpiar()}>${this.t('couponListClear')}</button>
              <slot name="filters"></slot>
            </div>` : ''}

          <ul class="lista" part="lista" aria-busy=${this.#leyendo ? 'true' : 'false'}>
            ${repetir(visibles, (cupon: CouponFila) => cupon.id || cupon.codigo, (cupon: CouponFila) => this.#cuponTemplate(cupon))}
          </ul>

          <p class="vacio" part="vacio" role="status" ?hidden=${!this.vacio}>
            <slot name="empty">${activo ? this.t('couponListEmptyFiltered') : this.t('couponListEmpty')}</slot>
          </p>
        </article>`;
    }

    // ---- privado ------------------------------------------------------------

    /** Un cupon de la lista (el codigo, el estado, la vigencia, los usos y el historial de canje). */
    #cuponTemplate(cupon: CouponFila): Resultado {
      const hoy = this.#diaDeReferencia();
      const estado = estadoDe(cupon, this.#canjes, hoy);
      const usos = usosDe(cupon, this.#canjes);
      const canjes = canjesDe(cupon, this.#canjes);
      const vigencia = vigenciaDe(cupon);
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
              <dd class="dato-valor vigencia" part="vigencia">${this.#vigenciaTexto(vigencia)}</dd>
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
                  ${repetir(canjes, (canje: CanjeFila) => canje.id, (canje: CanjeFila) => html`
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
    #diaDeReferencia(): string {
      return hoyDe(this.hoy);
    }

    /** La vigencia de un cupon (los dos dias, o el aviso de que no tiene). */
    #vigenciaTexto(vigencia: { desde: string; hasta: string }): string {
      if (!vigencia.desde && !vigencia.hasta) return this.t('couponListNoValidity');
      if (vigencia.desde && vigencia.hasta) return `${vigencia.desde} → ${vigencia.hasta}`;
      if (vigencia.desde) return `${vigencia.desde} →`;
      return `→ ${vigencia.hasta}`;
    }

    /** El beneficio del cupon (el porcentaje o el importe). */
    #beneficio(cupon: CouponFila): string {
      if (cupon.tipoDescuento.toLowerCase().startsWith('porc')) return this.t('couponListPercent', cupon.valor);
      if (cupon.tipoDescuento) return this.#importe(cupon.valor);
      return '—';
    }

    /** El importe con su moneda. */
    #importe(valor: number): string {
      return formatoMoneda(valor, this.currency, this.locale, this.decimals);
    }

    /** Los filtros que hay puestos (los de las propiedades). */
    #filtrosActuales(): CouponFiltros {
      return { estado: this.filtroEstado, busqueda: this.busqueda };
    }

    /** El estado que se ve. */
    #cambiarEstado(evento: Event): void {
      this.filtroEstado = (evento.target as HTMLSelectElement).value;
    }

    /** Lo que se busca. */
    #cambiarBusqueda(evento: Event): void {
      this.busqueda = (evento.target as HTMLInputElement).value;
    }

    /** Vuelve a pintar la lista con los filtros puestos. */
    #recalcular(avisar: boolean): void {
      const filtros = this.#filtrosActuales();
      this.#visibles = filtrarCupones(this.#filas, this.#canjes, filtros, this.#diaDeReferencia());
      this.solicitarRender();
      if (!avisar) return;
      this.emit('iswc-coupon-list-filter', {
        estado: filtros.estado,
        busqueda: filtros.busqueda,
        visibles: this.#visibles.length,
      });
    }

    /** El nodo que tenia el foco antes de pintar (para devolverlo despues). */
    #capturarFoco(): void {
      const activo = this.shadowRoot?.activeElement as HTMLElement | null;
      this.#focoId = activo?.id ?? '';
    }

    /** Devuelve el foco al nodo que lo tenia (el buscador se repinta en cada pulsacion). */
    #devolverFoco(): void {
      if (!this.#focoId) return;
      const nodo = this.shadowRoot?.getElementById(this.#focoId) as HTMLInputElement | null;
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
        this.#usarPropiedad();
        return;
      }
      await this.#leerDeBase();
    }

    /** Los cupones de la base de datos del navegador (y sus canjes). */
    async #leerDeBase(): Promise<void> {
      const motor = this.#motor;
      if (!motor) {
        this.#usarPropiedad();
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
          this.#filas = ordenarPorCodigo(normalizarCupones(cupones));
          this.#canjes = normalizarCanjes(canjes);
          this.#fromDatabase = true;
        }
      } catch {
        /* la base no se pudo leer: se queda con las propiedades */
      }
      this.#leyendo = false;
      this.#recalcular(false);
      this.emit('iswc-coupon-list-load', {
        total: this.#filas.length,
        visibles: this.#visibles.length,
        canjes: this.#canjes.length,
      });
    }

    /** Se queda con lo que llega en las propiedades (la semilla). */
    #usarPropiedad(): void {
      this.#filas = ordenarPorCodigo(normalizarCupones(this.coupons as unknown as Fila[]));
      this.#canjes = normalizarCanjes(this.redemptions as unknown as Fila[]);
      this.#leyendo = false;
      this.#recalcular(false);
      this.emit('iswc-coupon-list-load', {
        total: this.#filas.length,
        visibles: this.#visibles.length,
        canjes: this.#canjes.length,
      });
    }

    /** Abre el motor de DER (si la pagina no lo trae, se queda con las propiedades). */
    async #abrirMotor(): Promise<Motor | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(DER_SPECIFIER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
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
