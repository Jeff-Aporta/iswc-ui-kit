// @contexto INDICE.md · src/js/components/iswu/navigation/list-query.md
import { emit, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { html } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { activeCount, EMPTY_FILTER, EMPTY_QUERY, pageCount, withFilter } from './utils/list-query.js';
import { type ListQueryEvents, type ListQueryField, type ListQueryFilter, type ListQuerySort, type ListQueryValue } from './schemas.ts';
import css from 'iswc:css';

registrarTerminos('es', {
  buscarEnLista: 'Buscar',
  filtrarYOrdenar: 'Filtrar y ordenar',
  filtrosDeLista: 'Filtros',
  ordenDeLista: 'Orden',
  ordenDeSiempre: 'El de siempre',
  cualquiera: 'Cualquiera',
  filtroDesde: (label: string) => `${label} desde`,
  filtroHasta: 'hasta',
  aplicarFiltro: (label: string) => `Aplicar el filtro de ${label}`,
  quitarFiltrosYOrden: 'Quitar filtros y orden',
  paginasDeLista: 'Páginas de la lista',
});

/**
 * `<iswc-list-query>` — buscar, filtrar, ordenar y paginar cualquier lista que salga de una consulta.
 *
 * La lista va dentro; no sabe de qué es. Quien lo usa declara los campos y los órdenes, y con cada cambio recibe qué pedir.
 *
 * CSS parts: bar, search, trigger, panel, pagination.
 */
type Control = HTMLElement & { value?: string; checked?: boolean };

(() => {
  class IswcListQuery extends IswcReactive {
    static override tag = 'iswc-list-query';
    static override css = css;
    static override deps = ['iswc-button', 'iswc-icon', 'iswc-badge', 'iswc-input', 'iswc-popover', 'iswc-select', 'iswc-option', 'iswc-switch', 'iswc-tab-group', 'iswc-tab', 'iswc-tab-panel', 'iswc-pagination'];
    declare static events: ListQueryEvents;

    /** Los filtros que se ofrecen. */
    @prop({ type: 'json', reflect: false }) accessor fields: ListQueryField[] = [];
    /** Los órdenes que se ofrecen, cada uno en sus dos sentidos. */
    @prop({ type: 'json', reflect: false }) accessor sorts: ListQuerySort[] = [];
    /** Lo elegido. Ponerlo no avisa: sirve para entrar con algo ya puesto. */
    @prop({ type: 'json', reflect: false }) accessor value: ListQueryValue = EMPTY_QUERY;
    /** Cuántos resultados hay en total; con más de una página sale la paginación. */
    @prop({ type: 'number' }) accessor total = 0;
    @prop({ type: 'number' }) accessor pageSize = 30;
    /** Sin buscador: para consultas que no buscan por texto. */
    @prop({ type: 'bool' }) accessor noSearch = false;
    /** El rótulo del buscador. */
    @prop() accessor label = '';

    /** Todo lo que no es pasar de página vuelve a la primera. */
    #change(next: Partial<ListQueryValue>): void {
      this.value = { ...this.value, page: 1, ...next };
      emit(this, 'iswc-list-query-change', this.value);
    }

    #search = (e: Event): void => {
      const q = String((e.currentTarget as Control).value ?? '').trim();
      if (q !== this.value.q) this.#change({ q });
    };

    #filter(id: string): ListQueryFilter {
      return this.value.filters[id] ?? EMPTY_FILTER;
    }

    #set(id: string, change: Partial<ListQueryFilter>): void {
      this.#change({ filters: withFilter(this.value.filters, id, change) });
    }

    #control(field: ListQueryField): Resultado {
      const now = this.#filter(field.id);
      const on = (key: 'value' | 'to') => (e: Event): void => {
        const typed = String((e.currentTarget as Control).value ?? '').trim();
        if (typed !== this.#filter(field.id)[key]) this.#set(field.id, { [key]: typed });
      };
      if (field.kind === 'select') {
        return html`<iswc-select label=${field.label} placeholder=${this.t('cualquiera')} .value=${now.value} @iswc-change=${on('value')}>
          <iswc-option value="" ?selected=${!now.value}>${this.t('cualquiera')}</iswc-option>
          ${(field.options ?? []).map((o) => html`<iswc-option value=${o.value} ?selected=${o.value === now.value}>${o.label}</iswc-option>`)}
        </iswc-select>`;
      }
      if (field.kind === 'range') {
        return html`<div class="range">
          <iswc-input type="number" min="0" label=${this.t('filtroDesde', field.label)} .value=${now.value} @iswc-change=${on('value')}></iswc-input>
          <iswc-input type="number" min="0" label=${this.t('filtroHasta')} .value=${now.to} @iswc-change=${on('to')}></iswc-input>
        </div>`;
      }
      return html`<iswc-input label=${field.label} .value=${now.value} @iswc-change=${on('value')}></iswc-input>`;
    }

    #order(sort: string, text: string): Resultado {
      return html`<button type="button" class="order" data-sort=${sort} aria-pressed=${String(this.value.sort === sort)} @click=${() => this.#change({ sort })}>${text}</button>`;
    }

    #panel(): Resultado {
      return html`<iswc-tab-group active=${this.fields.length ? 'filters' : 'order'}>
          ${this.fields.length ? html`<iswc-tab slot="nav" panel="filters">${this.t('filtrosDeLista')}</iswc-tab>` : ''}
          ${this.sorts.length ? html`<iswc-tab slot="nav" panel="order">${this.t('ordenDeLista')}</iswc-tab>` : ''}
          <iswc-tab-panel name="filters"><div class="options">${this.fields.map((f) => html`<div class="filter" data-filter=${f.id}>${this.#control(f)}
            <iswc-switch color="brand" aria-label=${this.t('aplicarFiltro', f.label.toLowerCase())} .checked=${this.#filter(f.id).active}
              @iswc-change=${(e: Event) => this.#set(f.id, { active: (e.currentTarget as Control).checked === true })}></iswc-switch></div>`)}</div></iswc-tab-panel>
          <iswc-tab-panel name="order"><div class="options">${this.#order('', this.t('ordenDeSiempre'))}
            ${this.sorts.map((s) => html`${this.#order(s.id, `${s.label}: ${s.up}`)}${this.#order(`-${s.id}`, `${s.label}: ${s.down}`)}`)}</div></iswc-tab-panel>
        </iswc-tab-group>
        <iswc-button size="sm" variant="text" data-clear @iswc-click=${() => this.#change({ filters: {}, sort: '' })}>${this.t('quitarFiltrosYOrden')}</iswc-button>`;
    }

    override render(): Resultado {
      const on = activeCount(this.value);
      const pages = pageCount(this.total, this.pageSize);
      const narrows = this.fields.length + this.sorts.length > 0;
      return html`<div class="bar" part="bar">
          ${this.noSearch ? '' : html`<iswc-input part="search" type="search" label=${this.label || this.t('buscarEnLista')} full-width .value=${this.value.q} @iswc-change=${this.#search}></iswc-input>`}
          ${narrows ? html`<iswc-button id="trigger" part="trigger" variant="outlined" aria-haspopup="dialog">
            <iswc-icon slot="start" icon="mdi:filter-variant" aria-hidden="true"></iswc-icon>${this.t('filtrarYOrdenar')}${on ? html`<iswc-badge class="count" color="brand">${on}</iswc-badge>` : ''}
          </iswc-button>
          <iswc-popover for="trigger" placement="bottom-end" without-arrow><div class="panel" part="panel">${this.#panel()}</div></iswc-popover>` : ''}
          <slot name="actions"></slot>
        </div>
        <slot></slot>
        ${pages > 1 ? html`<iswc-pagination part="pagination" compact hide-page-size label=${this.t('paginasDeLista')} page=${this.value.page} pages=${pages}
          @iswc-page-change=${(e: CustomEvent<{ page: number }>) => this.#change({ page: e.detail.page })}></iswc-pagination>` : ''}`;
    }
  }

  define(IswcListQuery, 'IswcListQuery');
})();
