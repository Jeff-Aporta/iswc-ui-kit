// @contexto INDICE.md · src/components/integraciones/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import '../layout/card.js';
import type { IntegrationCatalogEventos } from './schemas/integration-catalog.schemas.js';
import {
  categoriasPresentes,
  etiquetaDeCategoria,
  etiquetaDeEstado,
  etiquetaDePais,
  estadosPresentes,
  filtroVacio,
  filtrarIntegraciones,
  normalizarIntegraciones,
  paisesPresentes,
  sinFiltro,
} from './utils/integration-catalog.js';
import type { FiltroIntegraciones, Integracion } from './utils/integration-catalog.js';
import { leerIntegraciones } from './utils/integraciones-der.js';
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
    declare static events: IntegrationCatalogEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** La base de datos del navegador de la que se leen las integraciones (vacío = solo la propiedad). */
    @prop({ vacio: true }) accessor base = 'iswc-integraciones';

    /** Las integraciones (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor integraciones: Partial<Integracion>[] = [];

    /** El filtro por país (vacío = todos). */
    @prop() accessor pais = '';

    /** El filtro por categoría (vacío = todas). */
    @prop() accessor categoria = '';

    /** El filtro por estado (vacío = todos). */
    @prop({ attr: 'estado' }) accessor estadoIntegracion = '';

    /** Las integraciones que hay (el modelo). */
    #lista: Integracion[] = [];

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
      this.estado('empty', this.integracionesVisibles.length === 0);
      this.estado('filtered', !sinFiltro(this.filtros));
    }

    /** Las integraciones de la semilla cambian: se repinta el catálogo. */
    @watch('integraciones')
    onIntegracionesChanged(): void {
      if (this.#desdeBase) return;
      this.#aplicarSemilla();
    }

    /** El filtro por país cambia: se repinta el catálogo. */
    @watch('pais')
    onPaisChanged(): void {
      this.solicitarRender();
      this.#avisaFiltro();
    }

    /** El filtro por categoría cambia: se repinta el catálogo. */
    @watch('categoria')
    onCategoriaChanged(): void {
      this.solicitarRender();
      this.#avisaFiltro();
    }

    /** El filtro por estado cambia: se repinta el catálogo. */
    @watch('estadoIntegracion')
    onEstadoChanged(): void {
      this.solicitarRender();
      this.#avisaFiltro();
    }

    // ---- API publica --------------------------------------------------------

    /** Las integraciones que pasan el filtro (país, categoría y estado). */
    get integracionesVisibles(): Integracion[] {
      return filtrarIntegraciones(this.#lista, this.filtros);
    }

    /** Cuántas integraciones hay (antes del filtro). */
    get total(): number {
      return this.#lista.length;
    }

    /** Los filtros que hay puestos. */
    get filtros(): FiltroIntegraciones {
      return { pais: this.pais.trim(), categoria: this.categoria.trim(), estado: this.estadoIntegracion.trim() };
    }

    /** La ficha elegida (la integración seleccionada). */
    get seleccion(): Integracion | null {
      if (!this.#seleccion) return null;
      return this.#lista.find((integracion) => integracion.id === this.#seleccion) ?? null;
    }

    /** Quita los filtros (se ve todo). */
    limpiarFiltros(): void {
      this.pais = '';
      this.categoria = '';
      this.estadoIntegracion = '';
      this.solicitarRender();
      this.#avisaFiltro();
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
      const visibles = this.integracionesVisibles;
      const hayFiltro = !sinFiltro(this.filtros);
      return html`
        <div class="base" part="base">
          <header class="cabecera" part="cabecera">
            <h3 class="titulo" part="titulo">${this.t('catalogoTitle')}</h3>
            <span class="conteo" part="conteo" aria-live="polite">${this.t('resumen', visibles.length, this.total)}</span>
            <slot name="cabecera"></slot>
          </header>
          <div class="filtros" part="filtros">
            ${this.#filtro('pais', this.t('pais'), paisesPresentes(this.#lista), etiquetaDePais)}
            ${this.#filtro('categoria', this.t('categoria'), categoriasPresentes(this.#lista), etiquetaDeCategoria)}
            ${this.#filtro('estado', this.t('estado'), estadosPresentes(this.#lista), etiquetaDeEstado)}
            <button
              class="limpiar"
              part="limpiar"
              type="button"
              ?disabled=${!hayFiltro}
              @click=${(): void => this.limpiarFiltros()}
            >${this.t('limpiarFiltros')}</button>
          </div>
          <ul class="lista" part="lista">
            ${repetir(visibles, (integracion: Integracion, indice: number) => integracion.id || `i${indice}`, (integracion: Integracion) => this.#ficha(integracion))}
          </ul>
          <p class="vacio" part="vacio" ?hidden=${visibles.length > 0}>
            ${hayFiltro ? this.t('sinResultado') : this.t('sinIntegraciones')}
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
            @change=${(evento: Event): void => this.#cambiaFiltro(campo, (evento.target as HTMLSelectElement).value)}
          >
            <option value="">${this.t('todos')}</option>
            ${repetir(valores, (valor: string) => valor, (valor: string) => html`<option value=${valor}>${rotulo(valor)}</option>`)}
          </select>
        </label>`;
    }

    /** Un filtro cambia (lo pone y avisa). */
    #cambiaFiltro(campo: 'pais' | 'categoria' | 'estado', valor: string): void {
      if (campo === 'pais') this.pais = valor;
      else if (campo === 'categoria') this.categoria = valor;
      else this.estadoIntegracion = valor;
      this.solicitarRender();
      this.#avisaFiltro();
    }

    /** Avisa de los filtros que hay puestos. */
    #avisaFiltro(): void {
      this.emit('iswc-integration-filter', { ...this.filtros });
    }

    /** La ficha de una integración (la tarjeta del proveedor). */
    #ficha(integracion: Integracion): Resultado {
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
            aria-label=${this.t('abrirIntegracion', integracion.proveedor || integracion.id, etiquetaDePais(pais) || this.t('sinPais'))}
            @click=${(): void => this.seleccionar(integracion.id)}
            @keydown=${(evento: Event): void => this.#tecla(evento, integracion.id)}
          >
            <span slot="header" class="proveedor" part="proveedor">${integracion.proveedor || integracion.id}</span>
            <span slot="header-actions" class="estado" part="estado" data-estado=${estado}>${etiquetaDeEstado(estado)}</span>
            <p class="descripcion" part="descripcion">${integracion.descripcion}</p>
            <dl class="datos" part="datos">
              ${this.#dato(this.t('pais'), etiquetaDePais(pais) || this.t('sinPais'))}
              ${this.#dato(this.t('categoria'), etiquetaDeCategoria(integracion.categoria) || this.t('sinCategoria'))}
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
      const teclado = evento as KeyboardEvent;
      if (teclado.key !== 'Enter' && teclado.key !== ' ') return;
      teclado.preventDefault();
      this.seleccionar(id);
    }

    // ---- los datos ----------------------------------------------------------

    /** Lee la base de datos del navegador (si no hay, se queda con la semilla). */
    async #leer(): Promise<void> {
      const filas = this.base ? await leerIntegraciones(this.base) : [];
      if (filas.length) {
        this.#lista = filas;
        this.#desdeBase = true;
      } else {
        this.#aplicarSemilla();
      }
      this.#cargando = false;
      this.solicitarRender();
      this.emit('iswc-integration-load', { total: this.total });
    }

    /** Se queda con las integraciones de la propiedad (la semilla). */
    #aplicarSemilla(): void {
      this.#lista = normalizarIntegraciones(this.integraciones);
      this.solicitarRender();
    }
  }

  define(IswcIntegrationCatalog);
})();
