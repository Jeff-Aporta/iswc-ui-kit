// @contexto INDICE.md · src/components/catalog/catalog-grid.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import { formatoMoneda } from '../forms/utils/money.js';
import { categoriasDe, filtrarProductos } from './utils/catalogo.js';
import '../forms/input.js';
import css from 'iswc:css';
import type { CatalogGridEventos, ProductoCatalogo } from './schemas/catalog-grid.schemas.js';

/**
 * `<iswc-catalog-grid>` — la grilla del catálogo: los productos agrupados por categoría, con su precio y su
 * disponibilidad, el filtro por texto y la marca del agotado.
 *
 * Es un Web Component vanilla con Shadow DOM. Los productos llegan por la propiedad `productos` (o por el
 * atributo `productos`, en JSON), el filtro por texto vive en el campo de `<iswc-input>` de la barra de arriba y
 * las categorías en los botones de la misma barra.
 *
 *   <iswc-catalog-grid currency="COP" decimals="0"></iswc-catalog-grid>
 *   <script>
 *     const grilla = document.querySelector('iswc-catalog-grid');
 *     grilla.productos = [{ id: 'p1', nombre: 'Bandeja de mariscos', categoria: 'Entradas', precio: 32000, disponible: true }];
 *   </script>
 *
 * Atributos
 *   productos   los productos, en JSON (por atributo; por propiedad es lo normal).
 *   search      el texto del filtro (se refleja).
 *   category    la categoría activa (vacío = todas).
 *   currency    la moneda de los precios (por defecto 'USD').
 *   decimals    los decimales del precio (por defecto 2).
 *   empty-text  el texto cuando no hay nada que mostrar.
 *
 * Propiedades
 *   productos   ProductoCatalogo[] — los productos que se pintan.
 *   categorias  string[] — las categorías, en el orden en que aparecen.
 *   visibles    ProductoCatalogo[] — los productos que pasan el filtro.
 *
 * Slots
 *   empty       lo que se pinta cuando el filtro deja la lista vacía.
 *
 * Eventos
 *   iswc-catalog-filter  detail: { search, category, count } — el filtro cambió.
 *   iswc-catalog-pick    detail: { id, producto } — se eligió un producto.
 *
 * CSS parts: base, toolbar, search, categories, category, grid, item, item-media, item-name, item-description,
 *            item-price, item-badge, item-action, empty
 * Custom states: empty (no queda ningún producto), filtered (hay un filtro puesto)
 */
(() => {
  registrarTerminos('es', {
    buscarProducto: 'Buscar producto',
    filtroProductos: 'Filtrar productos',
    categorias: 'Categorías',
    todasLasCategorias: 'Todas',
    agotado: 'Agotado',
    sinCoincidencias: 'No hay productos que coincidan con el filtro',
    elegir: 'Elegir',
    elegirProducto: (nombre: string) => `Elegir ${nombre}`,
  });

  class IswcCatalogGrid extends IswcReactive {
    static override tag = 'iswc-catalog-grid';
    declare static events: CatalogGridEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** Los productos que se pintan (por propiedad o por atributo, en JSON). */
    @prop({ type: 'json', reflect: false }) accessor productos: ProductoCatalogo[] = [];

    /** El texto del filtro. */
    @prop() accessor search = '';

    /** La categoría activa (vacío = todas). */
    @prop() accessor category = '';

    /** La moneda de los precios. */
    @prop() accessor currency = 'USD';

    /** Los decimales del precio. */
    @prop({ type: 'num' }) accessor decimals = 2;

    /** El texto cuando el filtro deja la lista vacía (si no, el del kit). */
    @prop() accessor emptyText = '';

    constructor() {
      super();
      // El evento del campo de búsqueda no sale hacia fuera: es del componente.
      this.shadowRoot?.addEventListener('iswc-input', this.#alBuscar);
    }

    // ---- API pública ------------------------------------------------------

    /** Los productos que pasan el filtro (los que se ven). */
    get visibles(): ProductoCatalogo[] {
      return filtrarProductos(this.#normalizados(), this.search, this.category);
    }

    /** Las categorías de los productos, en el orden en que aparecen. */
    get categorias(): string[] {
      return categoriasDe(this.#normalizados());
    }

    /** El número de productos que se ven. */
    get total(): number {
      return this.visibles.length;
    }

    // ---- vista ------------------------------------------------------------

    override render(): Resultado | null {
      const productos = this.#normalizados();
      const visibles = filtrarProductos(productos, this.search, this.category);
      const categorias = categoriasDe(productos);
      const vacio = visibles.length === 0;
      return html`
        <div class="base" part="base">
          <div class="toolbar" part="toolbar">
            <iswc-input
              class="buscador"
              part="search"
              type="search"
              label=${this.t('buscarProducto')}
              placeholder=${this.t('filtroProductos')}
              .value=${this.search}
            ></iswc-input>
            <div class="categorias" part="categories" role="group" aria-label=${this.t('categorias')}>
              ${repetir(['', ...categorias], (c: string) => c, (c: string) => this.#plantillaCategoria(c))}
            </div>
          </div>
          <div class="grid" part="grid" role="list">
            ${repetir(visibles, (p: ProductoCatalogo) => p.id, (p: ProductoCatalogo) => this.#plantillaProducto(p))}
          </div>
          <div class="vacio" part="empty" ?hidden=${!vacio}>
            <slot name="empty">${this.emptyText || this.t('sinCoincidencias')}</slot>
          </div>
        </div>`;
    }

    override actualizado(): void {
      this.estado('empty', this.visibles.length === 0);
      this.estado('filtered', this.search.trim() !== '' || this.category.trim() !== '');
    }

    // ---- privados ---------------------------------------------------------

    /** Los productos que llegan con datos buenos (los que no, se descartan). */
    #normalizados(): ProductoCatalogo[] {
      const lista = Array.isArray(this.productos) ? this.productos : [];
      const salida: ProductoCatalogo[] = [];
      for (const crudo of lista) {
        if (!crudo || typeof crudo !== 'object') continue;
        const nombre = String(crudo.nombre ?? '').trim();
        if (!nombre) continue;
        const precio = Number(crudo.precio);
        salida.push({
          id: String(crudo.id ?? nombre),
          nombre,
          categoria: String(crudo.categoria ?? '').trim(),
          precio: Number.isFinite(precio) ? precio : 0,
          disponible: crudo.disponible !== false,
          descripcion: crudo.descripcion ? String(crudo.descripcion) : undefined,
          imagen: crudo.imagen ? String(crudo.imagen) : undefined,
          moneda: crudo.moneda ? String(crudo.moneda) : undefined,
        });
      }
      return salida;
    }

    /** La tarjeta de un producto. */
    #plantillaProducto(producto: ProductoCatalogo): Resultado {
      const precio = formatoMoneda(producto.precio, producto.moneda ?? this.currency, this.locale, this.decimals);
      return html`
        <article class=${`item ${producto.disponible ? '' : 'agotado'}`} part="item" role="listitem" data-id=${producto.id}>
          ${producto.imagen ? html`<img class="item-media" part="item-media" src=${producto.imagen} alt="" loading="lazy">` : null}
          <div class="item-body">
            <h3 class="item-name" part="item-name">${producto.nombre}</h3>
            ${producto.descripcion ? html`<p class="item-description" part="item-description">${producto.descripcion}</p>` : null}
            <div class="item-foot">
              <span class="item-price" part="item-price">${precio}</span>
              ${producto.disponible ? null : html`<span class="item-badge" part="item-badge">${this.t('agotado')}</span>`}
            </div>
            <button
              class="item-action"
              part="item-action"
              type="button"
              ?disabled=${!producto.disponible}
              aria-label=${this.t('elegirProducto', producto.nombre)}
              @click=${this.#alElegir}
            >${this.t('elegir')}</button>
          </div>
        </article>`;
    }

    /** El botón de una categoría (la de todas va la primera). */
    #plantillaCategoria(categoria: string): Resultado {
      const texto = categoria === '' ? this.t('todasLasCategorias') : categoria;
      return html`
        <button
          class="categoria"
          part="category"
          type="button"
          data-categoria=${categoria}
          aria-pressed=${String(this.category === categoria)}
          @click=${this.#alElegirCategoria}
        >${texto}</button>`;
    }

    /** Lo que se escribe en el campo de búsqueda. */
    #alBuscar = (e: Event): void => {
      e.stopPropagation();
      const campo = e.target as HTMLElement & { value?: string };
      const texto = typeof campo?.value === 'string' ? campo.value : '';
      if (texto === this.search) return;
      this.search = texto;
      this.#emitirFiltro();
    };

    /** La categoría que se elige. */
    #alElegirCategoria = (e: Event): void => {
      const boton = e.currentTarget as HTMLElement | null;
      const categoria = boton?.getAttribute('data-categoria') ?? '';
      if (categoria === this.category) return;
      this.category = categoria;
      this.#emitirFiltro();
    };

    /** El producto que se elige. */
    #alElegir = (e: Event): void => {
      const boton = e.currentTarget as HTMLElement | null;
      const tarjeta = boton?.closest('[data-id]') as HTMLElement | null;
      const id = tarjeta?.getAttribute('data-id') ?? '';
      const producto = this.visibles.find((p) => p.id === id);
      if (!producto) return;
      this.emit('iswc-catalog-pick', { id: producto.id, producto });
    };

    /** Avisa de que el filtro cambió. */
    #emitirFiltro(): void {
      this.emit('iswc-catalog-filter', {
        search: this.search,
        category: this.category,
        count: this.visibles.length,
      });
    }
  }

  define(IswcCatalogGrid);
})();
