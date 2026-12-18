// @contexto INDICE.md · src/components/integraciones/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type IntegrationCatalogEvents } from './schemas.ts';
import '../layout/surfaces/card.js';
import {
  categoriesPresent,
  CategoryLabel,
  StateLabel,
  CountryLabel,
  statesPresent,
  filterEmpty,
  filterIntegrations,
  normalizeIntegrations,
  presentCountries,
  withoutFilter,
} from './utils/integration-catalog.js';
import type { FilterIntegrations, Integration } from './utils/integration-catalog.js';
import { readIntegrations } from './utils/integraciones-der.js';
import css from 'iswc:css';

/**
 * `<iswc-integration-catalog>` — el catálogo de integraciones: la lista filtrable por país, por categoría y por
 * estado, con la ficha de cada integración (la tarjeta del proveedor: su estado, su descripción y sus datos).
 *
 * Es un Web Component vanilla con Shadow DOM, sobre el molde reactivo del kit (`IswcReactive`): estados, foco y
 * eventos tipados. La ficha se pinta con `<iswc-card>` (la tarjeta del kit).
 *
 * Los datos viven en la base de datos del navegador (el motor de DER, por CDN con el SHA pinado); también se leen
 * de la propiedad `integraciones`. La base de datos manda cuando tiene datos.
 *
 *   <iswc-integration-catalog base="iswc-demo-integraciones"></iswc-integration-catalog>
 *
 * Atributos
 *   base          la base de datos del navegador de la que se leen las integraciones (vacío = solo la propiedad).
 *   integraciones las integraciones (la semilla cuando la base de datos está vacía).
 *   pais          el filtro por país (vacío = todos).
 *   categoria     el filtro por categoría (vacío = todas).
 *   estado        el filtro por estado (vacío = todos).
 *
 * Propiedades
 *   integracionesVisibles Integracion[] — las integraciones que pasan el filtro.
 *   total              number — cuántas integraciones hay (antes del filtro).
 *   filtros            FiltroIntegraciones — los filtros que hay puestos.
 *   seleccion          Integracion | null — la ficha elegida.
 *
 * Slots
 *   cabecera   lo que se pinta en la cabecera (la app).
 *   vacio      lo que se pinta cuando no hay integraciones que mostrar.
 *
 * Eventos
 *   iswc-integration-filter detail: { pais, categoria, estado } — cambió uno de los filtros.
 *   iswc-integration-select detail: { integracion } — se eligió una integración (su ficha).
 *   iswc-integration-load   detail: { total } — las integraciones se cargaron.
 *
 * CSS parts: base, cabecera, titulo, conteo, filtros, filtro, filtro-etiqueta, filtro-control, limpiar, lista,
 *            ficha, tarjeta, proveedor, estado, descripcion, datos, dato, dato-etiqueta, dato-valor, vacio
 * Custom states: loading (está leyendo la base de datos), empty (no hay integraciones que mostrar),
 *                filtered (hay algún filtro puesto)
 */
(() => {
  registrarTerminos('es', {
    catalogoTitle: 'Catálogo de integraciones',
    pais: 'País',
    categoria: 'Categoría',
    estado: 'Estado',
    todos: 'Todos',
    limpiarFiltros: 'Quitar los filtros',
    sinIntegraciones: 'No hay integraciones',
    sinResultado: 'Ninguna integración pasa el filtro',
    sinPais: 'Sin país',
    sinCategoria: 'Sin categoría',
    sinVersion: 'Sin versión',
    resumen: (visibles: number, total: number) => `${visibles} de ${total} integraciones`,
    abrirIntegracion: (proveedor: string, pais: string) => `Abrir la ficha de ${proveedor} (${pais})`,
    version: 'Versión',
    documentacion: 'Documentación',
  });

  class IswcIntegrationCatalog extends IswcReactive {
    static override tag = 'iswc-integration-catalog';
    declare static events: IntegrationCatalogEvents;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** La base de datos del navegador de la que se leen las integraciones (vacío = solo la propiedad). */
    @prop({ vacio: true }) accessor base = 'iswc-integraciones';

    /** Las integraciones (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor integraciones: Partial<Integration>[] = [];

    /** El filtro por país (vacío = todos). */
    @prop() accessor pais = '';

    /** El filtro por categoría (vacío = todas). */
    @prop() accessor categoria = '';

    /** El filtro por estado (vacío = todos). */
    @prop({ attr: 'estado' }) accessor estadoIntegracion = '';

    /** Las integraciones que hay (el modelo). */
    #lista: Integration[] = [];

    /** El id de la ficha elegida. */
    #seleccion = '';

    /** Si los datos vienen de la base de datos (entonces la propiedad no los cambia). */
    #desdeBase = false;

    /** Si la pieza está leyendo la base de datos. */
    #cargando = false;

    override onConnected(): void {
      this.#cargando = true;
      this.estado('loading', true);
      void this.#leer();
    }

    override actualizado(): void {
      this.estado('loading', this.#cargando);
      this.estado('empty', this.integrationsVisible.length === 0);
      this.estado('filtered', !withoutFilter(this.filtros));
    }

    /** Las integraciones de la semilla cambian: se repinta el catálogo. */
    @watch('integraciones')
    onIntegrationsChanged(): void {
      if (this.#desdeBase) return;
      this.#applySeed();
    }

    /** El filtro por país cambia: se repinta el catálogo. */
    @watch('pais')
    onCountryChanged(): void {
      this.solicitarRender();
      this.#notifiesFilter();
    }

    /** El filtro por categoría cambia: se repinta el catálogo. */
    @watch('categoria')
    onCategoryChanged(): void {
      this.solicitarRender();
      this.#notifiesFilter();
    }

    /** El filtro por estado cambia: se repinta el catálogo. */
    @watch('estadoIntegracion')
    onStateChanged(): void {
      this.solicitarRender();
      this.#notifiesFilter();
    }

    // ---- API publica --------------------------------------------------------

    /** Las integraciones que pasan el filtro (país, categoría y estado). */
    get integrationsVisible(): Integration[] {
      return filterIntegrations(this.#lista, this.filtros);
    }

    /** Cuántas integraciones hay (antes del filtro). */
    get total(): number {
      return this.#lista.length;
    }

    /** Los filtros que hay puestos. */
    get filtros(): FilterIntegrations {
      return { pais: this.pais.trim(), categoria: this.categoria.trim(), estado: this.estadoIntegracion.trim() };
    }

    /** La ficha elegida (la integración seleccionada). */
    get seleccion(): Integration | null {
      if (!this.#seleccion) return null;
      return this.#lista.find((integracion) => integracion.id === this.#seleccion) ?? null;
    }

    /** Quita los filtros (se ve todo). */
    limpiarFiltros(): void {
      this.pais = '';
      this.categoria = '';
      this.estadoIntegracion = '';
      this.solicitarRender();
      this.#notifiesFilter();
    }

    /** Elige una integración (su ficha) y avisa. */
    seleccionar(id: string): void {
      const integracion = this.#lista.find((candidata) => candidata.id === id);
      if (!integracion) return;
      this.#seleccion = id;
      this.solicitarRender();
      this.emit('iswc-integration-select', { integracion });
    }

    // ---- vista --------------------------------------------------------------

    override render(): Resultado | null {
      const visibles = this.integrationsVisible;
      const hasFilter = !withoutFilter(this.filtros);
      return html`
        <div class="base" part="base">
          <header class="cabecera" part="cabecera">
            <h3 class="titulo" part="titulo">${this.t('catalogoTitle')}</h3>
            <span class="conteo" part="conteo" aria-live="polite">${this.t('resumen', visibles.length, this.total)}</span>
            <slot name="cabecera"></slot>
          </header>
          <div class="filtros" part="filtros">
            ${this.#filtro('pais', this.t('pais'), presentCountries(this.#lista), CountryLabel)}
            ${this.#filtro('categoria', this.t('categoria'), categoriesPresent(this.#lista), CategoryLabel)}
            ${this.#filtro('estado', this.t('estado'), statesPresent(this.#lista), StateLabel)}
            <button
              class="limpiar"
              part="limpiar"
              type="button"
              ?disabled=${!hasFilter}
              @click=${(): void => this.limpiarFiltros()}
            >${this.t('limpiarFiltros')}</button>
          </div>
          <ul class="lista" part="lista">
            ${repetir(visibles, (integracion: Integration, indice: number) => integracion.id || `i${indice}`, (integracion: Integration) => this.#ficha(integracion))}
          </ul>
          <p class="vacio" part="vacio" ?hidden=${visibles.length > 0}>
            ${hasFilter ? this.t('sinResultado') : this.t('sinIntegraciones')}
            <slot name="vacio"></slot>
          </p>
        </div>`;
    }

    // ---- privado ------------------------------------------------------------

    /** Un filtro (la etiqueta y la lista de lo que hay). */
    #filtro(campo: 'pais' | 'categoria' | 'estado', etiqueta: string, valores: string[], rotulo: (valor: string) => string): Resultado {
      const elegido = this.filtros[campo];
      return html`
        <label class="filtro" part="filtro">
          <span class="filtro-etiqueta" part="filtro-etiqueta">${etiqueta}</span>
          <select
            class="filtro-control"
            part="filtro-control"
            id=${`filtro-${campo}`}
            .value=${elegido}
            @change=${(evento: Event): void => this.#changesFilter(campo, (evento.target as HTMLSelectElement).value)}
          >
            <option value="">${this.t('todos')}</option>
            ${repetir(valores, (valor: string) => valor, (valor: string) => html`<option value=${valor}>${rotulo(valor)}</option>`)}
          </select>
        </label>`;
    }

    /** Un filtro cambia (lo pone y avisa). */
    #changesFilter(campo: 'pais' | 'categoria' | 'estado', valor: string): void {
      if (campo === 'pais') this.pais = valor;
      else if (campo === 'categoria') this.categoria = valor;
      else this.estadoIntegracion = valor;
      this.solicitarRender();
      this.#notifiesFilter();
    }

    /** Avisa de los filtros que hay puestos. */
    #notifiesFilter(): void {
      this.emit('iswc-integration-filter', { ...this.filtros });
    }

    /** La ficha de una integración (la tarjeta del proveedor). */
    #ficha(integracion: Integration): Resultado {
      const estado = integracion.estado;
      const pais = integracion.pais;
      const elegida = this.#seleccion === integracion.id;
      return html`
        <li class="ficha" part="ficha" data-id=${integracion.id} data-estado=${estado}>
          <iswc-card
            class="tarjeta"
            part="tarjeta"
            variant="outlined"
            role="button"
            tabindex="0"
            aria-pressed=${elegida ? 'true' : 'false'}
            aria-label=${this.t('abrirIntegracion', integracion.proveedor || integracion.id, CountryLabel(pais) || this.t('sinPais'))}
            @click=${(): void => this.seleccionar(integracion.id)}
            @keydown=${(evento: Event): void => this.#tecla(evento, integracion.id)}
          >
            <span slot="header" class="proveedor" part="proveedor">${integracion.proveedor || integracion.id}</span>
            <span slot="header-actions" class="estado" part="estado" data-estado=${estado}>${StateLabel(estado)}</span>
            <p class="descripcion" part="descripcion">${integracion.descripcion}</p>
            <dl class="datos" part="datos">
              ${this.#dato(this.t('pais'), CountryLabel(pais) || this.t('sinPais'))}
              ${this.#dato(this.t('categoria'), CategoryLabel(integracion.categoria) || this.t('sinCategoria'))}
              ${this.#dato(this.t('version'), integracion.version || this.t('sinVersion'))}
              ${integracion.documentacion ? this.#dato(this.t('documentacion'), integracion.documentacion) : ''}
            </dl>
          </iswc-card>
        </li>`;
    }

    /** Un dato de la ficha (la etiqueta y el valor). */
    #dato(etiqueta: string, valor: string): Resultado {
      return html`
        <div class="dato" part="dato">
          <dt class="dato-etiqueta" part="dato-etiqueta">${etiqueta}</dt>
          <dd class="dato-valor" part="dato-valor">${valor}</dd>
        </div>`;
    }

    /** Enter y espacio eligen la ficha (el teclado). */
    #tecla(evento: Event, id: string): void {
      const keyboard = evento as KeyboardEvent;
      if (keyboard.key !== 'Enter' && keyboard.key !== ' ') return;
      keyboard.preventDefault();
      this.seleccionar(id);
    }

    // ---- los datos ----------------------------------------------------------

    /** Lee la base de datos del navegador (si no hay, se queda con la semilla). */
    async #leer(): Promise<void> {
      const filas = this.base ? await readIntegrations(this.base) : [];
      if (filas.length) {
        this.#lista = filas;
        this.#desdeBase = true;
      } else {
        this.#applySeed();
      }
      this.#cargando = false;
      this.solicitarRender();
      this.emit('iswc-integration-load', { total: this.total });
    }

    /** Se queda con las integraciones de la propiedad (la semilla). */
    #applySeed(): void {
      this.#lista = normalizeIntegrations(this.integraciones);
      this.solicitarRender();
    }
  }

  define(IswcIntegrationCatalog);
})();
