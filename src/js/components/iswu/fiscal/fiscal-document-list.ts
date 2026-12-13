// @contexto INDICE.md · src/components/fiscal/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import { formatoMoneda } from '../forms/utils/money.js';
import { ENTIDAD_DOCUMENTOS_FISCALES } from './utils/fiscal-document.js';
import {
  estadosDe,
  filtrarDocumentos,
  filtrosActivos,
  normalizarFiltros,
  normalizarFilas,
  ordenarPorFecha,
  totalDe,
  tiposDe,
} from './utils/fiscal-document-list.js';
import type { FiscalDocumentFila, FiscalDocumentFiltros, FiscalDocumentListEventos } from './schemas/fiscal-document-list.schemas.js';
import css from 'iswc:css';

/**
 * `<iswc-fiscal-document-list>` — el historial de documentos fiscales: la lista de lo emitido, con el filtro
 * por fecha, por tipo y por estado.
 *
 * Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`):
 * estados, foco y eventos tipados.
 *
 * Los documentos llegan de la base de datos del navegador (motor de DER, por CDN con el SHA pinado) o por la
 * propiedad `documents` (la semilla). La base manda cuando tiene documentos.
 *
 *   <iswc-fiscal-document-list base="iswc-demo-fiscal"></iswc-fiscal-document-list>
 *
 * Attributes
 *   base       la base de datos del navegador de la que se leen los documentos (vacio = solo la propiedad).
 *   documents  los documentos, en JSON (la semilla cuando la base esta vacia).
 *   desde      la fecha desde la que se ve (YYYY-MM-DD; vacio = desde el principio).
 *   hasta      la fecha hasta la que se ve (YYYY-MM-DD; vacio = hasta el final).
 *   tipo       el tipo que se ve (vacio = todos).
 *   estado     el estado que se ve (vacio = todos).
 *   currency   el codigo de moneda ISO 4217 ('USD').
 *   decimals   los decimales del importe (0-6; 2).
 *   selectable si las filas se pueden picar (true).
 *   filters    si se ve la barra de filtros (true).
 *
 * Properties
 *   documentos    FiscalDocumentFila[] — el historial que se ve (con los filtros aplicados).
 *   filas         FiscalDocumentFila[] — todo el historial (sin filtros).
 *   filtros       FiscalDocumentFiltros — los filtros que hay puestos.
 *   tipos         string[] — los tipos que hay (los del filtro).
 *   estados       string[] — los estados que hay (los del filtro).
 *   vacio         boolean — si no hay ningun documento que ver.
 *   totalMostrado number — la suma de los importes que se ven.
 *
 * Slots
 *   empty    lo que se pinta cuando no hay documentos.
 *   filters  lo que se pinta en vez de la barra de filtros.
 *
 * Events
 *   iswc-fiscal-document-list-load   detail: { total, visibles } — se cargo el historial.
 *   iswc-fiscal-document-filter      detail: { desde, hasta, tipo, estado, visibles } — se aplicaron los filtros.
 *   iswc-fiscal-document-select      detail: { id, folio, tipo, estado, emitidaEn } — se pico un documento.
 *
 * CSS parts: base, cabecera, titulo, resumen, filtros, filtro, filtro-etiqueta, filtro-control, limpiar, lista,
 *            fila, folio, folio-boton, tipo, fecha, estado, total, pie, pie-total, vacio
 * Custom states: loading (lee la base de datos), empty (no hay documentos que ver), filtered (hay filtros puestos)
 */
(() => {
  registrarTerminos('es', {
    fiscalListTitle: 'Historial de documentos',
    fiscalListFrom: 'Desde',
    fiscalListTo: 'Hasta',
    fiscalListType: 'Tipo',
    fiscalListStatus: 'Estado',
    fiscalListAll: 'Todos',
    fiscalListClear: 'Limpiar filtros',
    fiscalListFolio: 'Folio',
    fiscalListIssuedAt: 'Emitido',
    fiscalListTotal: 'Total',
    fiscalListEmpty: 'No hay documentos fiscales',
    fiscalListEmptyFiltered: 'No hay documentos con estos filtros',
    fiscalListSummary: (total: number, visibles: number) => (visibles === total ? `${total} documentos` : `${visibles} de ${total} documentos`),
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

  class IswcFiscalDocumentList extends IswcReactive {
    static override tag = 'iswc-fiscal-document-list';
    declare static events: FiscalDocumentListEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** La base de datos del navegador de la que se leen los documentos (vacio = solo la propiedad). */
    @prop({ vacio: true }) accessor base = 'iswc-fiscal-documents';

    /** Los documentos (la semilla cuando la base esta vacia). */
    @prop({ type: 'json', reflect: false }) accessor documents: Partial<FiscalDocumentFila>[] = [];

    /** La fecha desde la que se ve (YYYY-MM-DD). */
    @prop() accessor desde = '';

    /** La fecha hasta la que se ve (YYYY-MM-DD). */
    @prop() accessor hasta = '';

    /** El tipo que se ve (vacio = todos). */
    @prop({ attr: 'tipo' }) accessor filtroTipo = '';

    /** El estado que se ve (vacio = todos). */
    @prop({ attr: 'estado' }) accessor filtroEstado = '';

    /** La moneda (codigo ISO 4217). */
    @prop() accessor currency = 'USD';

    /** Los decimales del importe (0-6). */
    @prop({ type: 'num' }) accessor decimals = 2;

    /** Si las filas se pueden picar. */
    @prop({ type: 'bool' }) accessor selectable = true;

    /** Si se ve la barra de filtros. */
    @prop({ type: 'bool' }) accessor filters = true;

    /** Todo el historial (sin filtros). */
    #filas: FiscalDocumentFila[] = [];

    /** El historial que se ve (con los filtros aplicados). */
    #visibles: FiscalDocumentFila[] = [];

    /** El motor de la base de datos del navegador. */
    #motor: Motor | null = null;

    /** Si la pieza esta leyendo la base de datos. */
    #leyendo = false;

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
      this.#sincronizarFiltros();
    }

    /** Los documentos de la propiedad cambian: se ven (si la base no tiene). */
    @watch('documents')
    onDocumentsChanged(): void {
      if (this.#filas.length) return;
      this.#filas = ordenarPorFecha(normalizarFilas(this.documents as unknown as Fila[]));
      this.#recalcular(false);
    }

    /** Un filtro cambia: se vuelve a pintar el historial. */
    @watch('desde')
    onDesdeChanged(): void {
      this.#recalcular(true);
    }

    @watch('hasta')
    onHastaChanged(): void {
      this.#recalcular(true);
    }

    @watch('filtroTipo')
    onFiltroTipoChanged(): void {
      this.#recalcular(true);
    }

    @watch('filtroEstado')
    onFiltroEstadoChanged(): void {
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

    // ---- API publica --------------------------------------------------------

    /** El historial que se ve (una copia: quien la lee no toca el modelo). */
    get documentos(): FiscalDocumentFila[] {
      return this.#visibles.map((fila) => ({ ...fila }));
    }

    /** Todo el historial (sin filtros; una copia). */
    get filas(): FiscalDocumentFila[] {
      return this.#filas.map((fila) => ({ ...fila }));
    }

    /** Los filtros que hay puestos. */
    get filtros(): FiscalDocumentFiltros {
      return normalizarFiltros(this.#filtrosActuales());
    }

    /** Los tipos que hay en el historial (los del filtro de tipo). */
    get tipos(): string[] {
      return tiposDe(this.#filas);
    }

    /** Los estados que hay en el historial (los del filtro de estado). */
    get estados(): string[] {
      return estadosDe(this.#filas);
    }

    /** `true` cuando no hay ningun documento que ver. */
    get vacio(): boolean {
      return this.#visibles.length === 0;
    }

    /** La suma de los importes que se ven. */
    get totalMostrado(): number {
      return totalDe(this.#visibles);
    }

    /** Vuelve a leer el historial de la base de datos. */
    async reload(): Promise<void> {
      await this.#leerDeBase();
    }

    /** Quita los filtros (la fecha, el tipo y el estado). */
    limpiar(): void {
      this.desde = '';
      this.hasta = '';
      this.filtroTipo = '';
      this.filtroEstado = '';
      this.#recalcular(true);
    }

    // ---- vista --------------------------------------------------------------

    override render(): Resultado | null {
      const visibles = this.#visibles;
      const filtros = this.#filtrosActuales();
      const tipos = this.tipos;
      const estados = this.estados;
      const activo = filtrosActivos(filtros);
      return html`
        <article class="base" part="base">
          <header class="cabecera" part="cabecera">
            <h2 class="titulo" part="titulo">${this.t('fiscalListTitle')}</h2>
            <p class="resumen" part="resumen" role="status">${this.t('fiscalListSummary', this.#filas.length, visibles.length)}</p>
          </header>

          ${this.filters ? html`
            <div class="filtros" part="filtros">
              <label class="filtro" part="filtro" for="desde">
                <span class="filtro-etiqueta" part="filtro-etiqueta">${this.t('fiscalListFrom')}</span>
                <input class="filtro-control" part="filtro-control" id="desde" type="date" .value=${filtros.desde}
                  @change=${(e: Event): void => this.#cambiarDesde(e)} />
              </label>
              <label class="filtro" part="filtro" for="hasta">
                <span class="filtro-etiqueta" part="filtro-etiqueta">${this.t('fiscalListTo')}</span>
                <input class="filtro-control" part="filtro-control" id="hasta" type="date" .value=${filtros.hasta}
                  @change=${(e: Event): void => this.#cambiarHasta(e)} />
              </label>
              <label class="filtro" part="filtro" for="tipo">
                <span class="filtro-etiqueta" part="filtro-etiqueta">${this.t('fiscalListType')}</span>
                <select class="filtro-control" part="filtro-control" id="tipo" @change=${(e: Event): void => this.#cambiarTipo(e)}>
                  <option value="">${this.t('fiscalListAll')}</option>
                  ${repetir(tipos, (tipo: string) => tipo, (tipo: string) => html`<option value=${tipo}>${tipo}</option>`)}
                </select>
              </label>
              <label class="filtro" part="filtro" for="estado">
                <span class="filtro-etiqueta" part="filtro-etiqueta">${this.t('fiscalListStatus')}</span>
                <select class="filtro-control" part="filtro-control" id="estado" @change=${(e: Event): void => this.#cambiarEstado(e)}>
                  <option value="">${this.t('fiscalListAll')}</option>
                  ${repetir(estados, (estado: string) => estado, (estado: string) => html`<option value=${estado}>${estado}</option>`)}
                </select>
              </label>
              <button class="limpiar" part="limpiar" type="button" ?disabled=${!activo} @click=${(): void => this.limpiar()}>${this.t('fiscalListClear')}</button>
              <slot name="filters"></slot>
            </div>` : ''}

          <table class="lista" part="lista" aria-busy=${this.#leyendo ? 'true' : 'false'}>
            <thead>
              <tr>
                <th scope="col">${this.t('fiscalListFolio')}</th>
                <th scope="col">${this.t('fiscalListType')}</th>
                <th scope="col">${this.t('fiscalListIssuedAt')}</th>
                <th scope="col">${this.t('fiscalListStatus')}</th>
                <th scope="col">${this.t('fiscalListTotal')}</th>
              </tr>
            </thead>
            <tbody>
              ${repetir(visibles, (fila: FiscalDocumentFila) => fila.id || fila.folio, (fila: FiscalDocumentFila) => html`
                <tr class="fila" part="fila" data-id=${fila.id} data-folio=${fila.folio} data-estado=${fila.estado}>
                  <td class="folio" part="folio">
                    ${this.selectable ? html`
                      <button class="folio-boton" part="folio-boton" type="button" @click=${(): void => this.#elegir(fila)}>${fila.folio || '—'}</button>` : (fila.folio || '—')}
                  </td>
                  <td class="tipo" part="tipo">${fila.tipo || '—'}</td>
                  <td class="fecha" part="fecha">${fila.emitidaEn || '—'}</td>
                  <td class="estado" part="estado"><span class="pastilla" data-estado=${fila.estado}>${fila.estado || '—'}</span></td>
                  <td class="total" part="total">${fila.total === null ? '—' : this.#importe(fila.total)}</td>
                </tr>`)}
            </tbody>
            <tfoot>
              <tr class="pie" part="pie">
                <td colspan="4">${this.t('fiscalListTotal')}</td>
                <td class="pie-total" part="pie-total" data-total=${this.totalMostrado}>${this.#importe(this.totalMostrado)}</td>
              </tr>
            </tfoot>
          </table>

          <p class="vacio" part="vacio" role="status" ?hidden=${!this.vacio}>
            <slot name="empty">${activo ? this.t('fiscalListEmptyFiltered') : this.t('fiscalListEmpty')}</slot>
          </p>
        </article>`;
    }

    // ---- privado ------------------------------------------------------------

    /** Los filtros que hay puestos (los de las propiedades). */
    #filtrosActuales(): FiscalDocumentFiltros {
      return { desde: this.desde, hasta: this.hasta, tipo: this.filtroTipo, estado: this.filtroEstado };
    }

    /** Pone los filtros en los controles (despues de pintar: los `select` ya tienen sus opciones). */
    #sincronizarFiltros(): void {
      const sombra = this.shadowRoot;
      if (!sombra) return;
      const tipo = sombra.querySelector('#tipo') as HTMLSelectElement | null;
      if (tipo && tipo.value !== this.filtroTipo) tipo.value = this.filtroTipo;
      const estado = sombra.querySelector('#estado') as HTMLSelectElement | null;
      if (estado && estado.value !== this.filtroEstado) estado.value = this.filtroEstado;
      const desde = sombra.querySelector('#desde') as HTMLInputElement | null;
      if (desde && desde.value !== this.desde) desde.value = this.desde;
      const hasta = sombra.querySelector('#hasta') as HTMLInputElement | null;
      if (hasta && hasta.value !== this.hasta) hasta.value = this.hasta;
    }

    /** Vuelve a pintar el historial con los filtros puestos. */
    #recalcular(avisar: boolean): void {
      const filtros = this.#filtrosActuales();
      this.#visibles = filtrarDocumentos(this.#filas, filtros);
      this.solicitarRender();
      if (!avisar) return;
      this.emit('iswc-fiscal-document-filter', {
        desde: filtros.desde,
        hasta: filtros.hasta,
        tipo: filtros.tipo,
        estado: filtros.estado,
        visibles: this.#visibles.length,
      });
    }

    /** La fecha desde la que se ve. */
    #cambiarDesde(evento: Event): void {
      this.desde = (evento.target as HTMLInputElement).value;
    }

    /** La fecha hasta la que se ve. */
    #cambiarHasta(evento: Event): void {
      this.hasta = (evento.target as HTMLInputElement).value;
    }

    /** El tipo que se ve. */
    #cambiarTipo(evento: Event): void {
      this.filtroTipo = (evento.target as HTMLSelectElement).value;
    }

    /** El estado que se ve. */
    #cambiarEstado(evento: Event): void {
      this.filtroEstado = (evento.target as HTMLSelectElement).value;
    }

    /** Se pica un documento del historial: avisa. */
    #elegir(fila: FiscalDocumentFila): void {
      this.emit('iswc-fiscal-document-select', {
        id: fila.id,
        folio: fila.folio,
        tipo: fila.tipo,
        estado: fila.estado,
        emitidaEn: fila.emitidaEn,
      });
    }

    /** El importe con su moneda. */
    #importe(valor: number): string {
      return formatoMoneda(valor, this.currency, this.locale, this.decimals);
    }

    // ---- los datos ----------------------------------------------------------

    /** Arranca: lee el historial de la base de datos y, si no hay, se queda con la propiedad. */
    async #arrancar(): Promise<void> {
      const motor = await this.#abrirMotor();
      this.#motor = motor;
      if (!motor) {
        this.#usarPropiedad();
        return;
      }
      await this.#leerDeBase();
    }

    /** El historial de la base de datos del navegador. */
    async #leerDeBase(): Promise<void> {
      const motor = this.#motor;
      if (!motor) {
        this.#usarPropiedad();
        return;
      }
      this.#leyendo = true;
      this.solicitarRender();
      try {
        const filas = await motor.listar(ENTIDAD_DOCUMENTOS_FISCALES.plural);
        this.#filas = ordenarPorFecha(normalizarFilas(filas.length ? filas : (this.documents as unknown as Fila[])));
      } catch {
        /* la base no se pudo leer: se queda con la propiedad */
        this.#filas = ordenarPorFecha(normalizarFilas(this.documents as unknown as Fila[]));
      }
      this.#leyendo = false;
      this.#recalcular(false);
      this.emit('iswc-fiscal-document-list-load', {
        total: this.#filas.length,
        visibles: this.#visibles.length,
      });
    }

    /** Se queda con lo que llega en la propiedad (la semilla). */
    #usarPropiedad(): void {
      this.#filas = ordenarPorFecha(normalizarFilas(this.documents as unknown as Fila[]));
      this.#leyendo = false;
      this.#recalcular(false);
      this.emit('iswc-fiscal-document-list-load', {
        total: this.#filas.length,
        visibles: this.#visibles.length,
      });
    }

    /** Abre el motor de DER (si la pagina no lo trae, se queda con la propiedad). */
    async #abrirMotor(): Promise<Motor | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(DER_SPECIFIER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTIDAD_DOCUMENTOS_FISCALES] });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }
  }

  define(IswcFiscalDocumentList);
})();
