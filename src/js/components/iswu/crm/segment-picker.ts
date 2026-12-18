// @contexto INDICE.md · src/js/components/iswu/crm/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcFormControl } from '@jeff-aporta/iswc-base/core/iswc-form-control.min.mjs';
import { prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type SegmentCriterion, type SegmentGroup, type SegmentPickerEvents, type SegmentSegment, type SegmentSelection } from './schemas.ts';
import {
  CRITERIOS,
  criterionOf,
  filterGroups,
  filterSegments,
  groupOfRow,
  isNoInclusivo,
  NO_INCLUSIVO,
  normalizeGroups,
  normalizeSegments,
  segmentOfRow,
  selectionOf,
} from './utils/segment-picker.js';
import css from 'iswc:css';

/**
 * `<iswc-segment-picker>` — el selector de audiencia: un grupo de clientes, un segmento (con su criterio a
 * mano) o nadie.
 *
 * Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcFormControl`):
 * estados, foco y eventos tipados.
 *
 * Los datos viven en la base de datos del navegador (motor de DER, por CDN con el SHA fijado); también se leen
 * de las propiedades `groups` y `segments`. La base de datos manda cuando tiene los datos.
 *
 *   <iswc-segment-picker criterion="segmento" base="iswc-demo-segmentos"></iswc-segment-picker>
 *
 * Atributos
 *   base        la base de datos del navegador que lee el selector (vacío = solo las propiedades).
 *   criterion   el tipo de audiencia: `grupo`, `segmento` o `no-inclusivo`.
 *   value       el id del grupo o del segmento elegido.
 *   search      el texto que filtra la lista.
 *   groups      los grupos (la semilla cuando la base de datos está vacía).
 *   segments    los segmentos (la semilla cuando la base de datos está vacía).
 *
 * Propiedades
 *   selection   SegmentSelection | null — la audiencia que está elegida.
 *   criterionLabel string — el criterio que está a mano, en palabras.
 *   groupCount  number — cuántos grupos hay.
 *   segmentCount number — cuántos segmentos hay.
 *
 * Eventos
 *   iswc-segment-load   detail: { groups, segments, criterion } — los datos se han cargado.
 *   iswc-segment-change detail: { type, id, name, criterion } — cambió la audiencia.
 *
 * CSS parts: base, criteria, criterion-option, criterion-input, criterion-name, criterion, selection, options,
 *            search, search-label, list, option, option-input, option-name, option-detail, option-criterion, empty,
 *            note
 * Custom states: loading (está leyendo la base de datos), empty (no hay grupos ni segmentos),
 *                selected (hay una audiencia elegida), no-inclusivo (no incluye a nadie)
 */
(() => {
  registrarTerminos('es', {
    criterionLegend: 'Criterio de audiencia',
    criterionGroup: 'Grupo de clientes',
    criterionSegment: 'Segmento',
    criterionNone: 'No inclusivo',
    criterionOf: 'Criterio:',
    audienceOf: 'Audiencia:',
    noSelection: 'sin elegir',
    search: 'Buscar',
    noGroups: 'No hay grupos de clientes',
    noSegments: 'No hay segmentos',
    noneNote: 'Esta audiencia no incluye a nadie.',
    clientsOf: (count: number) => `${count} ${count === 1 ? 'cliente' : 'clientes'}`,
  });

  /** El motor de DER se pide por el alias del import map (`@der/navegador`): la página lo resuelve por CDN. */
  const DER_SPECIFIER = '@der/navegador';

  /** Los grupos de clientes (la misma entidad que la página de prueba siembra). */
  const ENTITY_GROUPS = {
    plural: 'grupo_cliente',
    singular: 'grupo_cliente',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        nombre: { type: 'string', length: 80 },
        descripcion: { type: 'string', length: 160 },
        clientes: { type: 'int' },
      },
    },
  };

  /** Los segmentos (la misma entidad que la página de prueba siembra). */
  const ENTITY_SEGMENTS = {
    plural: 'segmento',
    singular: 'segmento',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        nombre: { type: 'string', length: 80 },
        criterio: { type: 'string', length: 160 },
      },
    },
  };

  /** Las entidades que lee la pieza (las mismas que declara la página de prueba). */
  const Entities = [ENTITY_GROUPS, ENTITY_SEGMENTS];

  /** El mínimo del motor de DER que usa esta pieza (el motor del navegador). */
type Engine = { abrir(): Promise<void>; listar(plural: string): Promise<Record<string, unknown>[]>; };

  /** Una fila de la base de datos del navegador (una fila llega como un objeto plano). */
  type Row = Record<string, unknown>;

  class IswcSegmentPicker extends IswcFormControl {
    static override tag = 'iswc-segment-picker';
    declare static events: SegmentPickerEvents;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** La base de datos del navegador que lee el selector (vacío = solo las propiedades). */
    @prop({ vacio: true }) accessor base = 'iswc-segment-picker';

    /** El tipo de audiencia que está a mano: un grupo, un segmento o nadie. */
    @prop({ enum: CRITERIOS }) accessor criterion: SegmentCriterion = 'grupo';

    /** El id del grupo o del segmento elegido (el valor del formulario). */
    @prop({ attr: 'value', reflect: false, vacio: true }) accessor value = '';

    /** El texto que filtra la lista. */
    @prop({ reflect: false }) accessor search = '';

    /** Los grupos (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor groups: Partial<SegmentGroup>[] = [];

    /** Los segmentos (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor segments: Partial<SegmentSegment>[] = [];

    /** Los grupos (el modelo). */
    #grupos: SegmentGroup[] = [];

    /** Los segmentos (el modelo). */
    #segmentos: SegmentSegment[] = [];

    /** Si los datos vienen de la base de datos (entonces las propiedades no los cambian). */
    #fromDatabase = false;

    /** Si la pieza está leyendo la base de datos. */
    #loading = false;

    /** El motor de la base de datos del navegador. */
    #motor: Engine | null = null;

    /** El valor, el criterio y la búsqueda del primer pintado (lo que restaura `restablecer`). */
    #initialValue = '';
    #initialCriterion: SegmentCriterion = 'grupo';
    #initialSearch = '';

    /** El foco que se restaura después del pintado (la pieza repinta todo el shadow). */
    #foco: { name: string; value: string } | null = null;

    /** Si el primer pintado ya ocurrió (los valores iniciales se leen una vez). */
    #init = false;

    override onConnected(): void {
      if (!this.#init) {
        this.#init = true;
        this.#initialValue = this.value;
        this.#initialCriterion = criterionOf(this.criterion);
        this.#initialSearch = this.search;
      }
      this.estado('loading', true);
      void this.#start();
    }

    override onDisconnected(): void {
      this.#motor = null;
    }

    override actualizado(): void {
      super.actualizado();
      this.estado('loading', this.#loading);
      this.estado('empty', !this.#grupos.length && !this.#segmentos.length);
      this.estado('selected', this.selection != null);
      this.estado('no-inclusivo', isNoInclusivo(this.criterion));
      this.#restoreFocus();
    }

    /** Los grupos que llegan por la propiedad: la base de datos manda cuando tiene los datos. */
    @watch('groups')
    onGroupsChanged(): void {
      if (this.#fromDatabase) return;
      this.#applyProperties();
    }

    /** Los segmentos que llegan por la propiedad: la base de datos manda cuando tiene los datos. */
    @watch('segments')
    onSegmentsChanged(): void {
      if (this.#fromDatabase) return;
      this.#applyProperties();
    }

    // ---- API pública -------------------------------------------------------

    /** La audiencia que está elegida (una copia: quien lo lee no toca el modelo). */
    get selection(): SegmentSelection | null {
      if (isNoInclusivo(this.criterion)) {
        return { type: NO_INCLUSIVO, id: '', name: this.t('criterionNone'), criterion: this.t('noneNote') };
      }
      const elegida = selectionOf(this.criterion, this.value, this.#grupos, this.#segmentos);
      return elegida ? { ...elegida } : null;
    }

    /** El criterio que está a mano, en palabras. */
    get criterionLabel(): string {
      return this.#criterionLabel(criterionOf(this.criterion));
    }

    /** Cuántos grupos hay. */
    get groupCount(): number {
      return this.#grupos.length;
    }

    /** Cuántos segmentos hay. */
    get segmentCount(): number {
      return this.#segmentos.length;
    }

    /** Los grupos que deja la búsqueda (los que se ven). */
    get visibleGroups(): SegmentGroup[] {
      return filterGroups(this.#grupos, this.search);
    }

    /** Los segmentos que deja la búsqueda (los que se ven). */
    get visibleSegments(): SegmentSegment[] {
      return filterSegments(this.#segmentos, this.search);
    }

    /** Elige una audiencia (el grupo o el segmento con ese id) y avisa. */
    select(id: string): void {
      const elegido = id.trim();
      if (!elegido || elegido === this.value) return;
      this.interactuado = true;
      this.value = elegido;
      this.#announceChange();
    }

    // ---- vista --------------------------------------------------------------

    override render(): Resultado | null {
      const criterio = criterionOf(this.criterion);
      const grupos = filterGroups(this.#grupos, this.search);
      const segmentos = filterSegments(this.#segmentos, this.search);
      const seleccion = this.selection;
      const detalle = seleccion?.criterion ?? '';
      const criterionText = detalle
        ? `${this.t('criterionOf')} ${this.#criterionLabel(criterio)} · ${detalle}`
        : `${this.t('criterionOf')} ${this.#criterionLabel(criterio)}`;
      return html`
        <div class="base" part="base">
          <fieldset class="criteria" part="criteria">
            <legend class="legend" part="legend">${this.t('criterionLegend')}</legend>
            ${this.#criterionTemplate('grupo')}
            ${this.#criterionTemplate('segmento')}
            ${this.#criterionTemplate(NO_INCLUSIVO)}
          </fieldset>
          <p class="criterion" part="criterion" role="status" aria-live="polite">${criterionText}</p>
          <p class="selection" part="selection">${this.t('audienceOf')} ${seleccion?.name || this.t('noSelection')}</p>
          ${criterio === NO_INCLUSIVO
            ? html`<p class="note" part="note">${this.t('noneNote')}</p>`
            : html`
              <div class="options" part="options">
                <label class="search-label" part="search-label" for="buscar">${this.t('search')}</label>
                <input
                  id="buscar"
                  class="search"
                  part="search"
                  name="buscar"
                  type="search"
                  .value=${this.search}
                  ?disabled=${this.inhabilitado || this.readonly}
                  @input=${this.#onSearch}
                >
                <ul class="list" part="list">
                  ${criterio === 'grupo'
                    ? repetir(grupos, (grupo: SegmentGroup) => grupo.id, (grupo: SegmentGroup) => this.#groupTemplate(grupo))
                    : repetir(segmentos, (segmento: SegmentSegment) => segmento.id, (segmento: SegmentSegment) => this.#segmentTemplate(segmento))}
                </ul>
                <p class="empty" part="empty" ?hidden=${criterio === 'grupo' ? grupos.length > 0 : segmentos.length > 0}>
                  ${criterio === 'grupo' ? this.t('noGroups') : this.t('noSegments')}
                </p>
              </div>`}
        </div>`;
    }

    // ---- el formulario ------------------------------------------------------

    /** Lo que la pieza entrega al formulario: el id de la audiencia (o «no inclusivo»). */
    override valorFormulario(): string | null {
      if (isNoInclusivo(this.criterion)) return NO_INCLUSIVO;
      return this.value ? this.value : null;
    }

    /** El reinicio del formulario restaura la audiencia del primer pintado. */
    override restablecer(): void {
      this.criterion = this.#initialCriterion;
      this.value = this.#initialValue;
      this.search = this.#initialSearch;
      this.#announceChange();
    }

    // ---- privado ------------------------------------------------------------

    /** Un criterio del selector (un radio del grupo). */
    #criterionTemplate(tipo: SegmentCriterion): Resultado {
      return html`
        <label class="criterion-option" part="criterion-option" data-criterion=${tipo}>
          <input
            class="criterion-input"
            part="criterion-input"
            type="radio"
            name="criterio"
            value=${tipo}
            ?checked=${criterionOf(this.criterion) === tipo}
            ?disabled=${this.inhabilitado || this.readonly}
            @change=${this.#onCriterion}
          >
          <span class="criterion-name" part="criterion-name">${this.#criterionLabel(tipo)}</span>
        </label>`;
    }

    /** Un grupo de la lista (con su detalle y su criterio). */
    #groupTemplate(grupo: SegmentGroup): Resultado {
      return html`
        <li class="option" part="option" data-id=${grupo.id}>
          <label class="option-label" part="option-label">
            <input
              class="option-input"
              part="option-input"
              type="radio"
              name="audiencia"
              value=${grupo.id}
              ?checked=${this.value === grupo.id}
              ?disabled=${this.inhabilitado || this.readonly}
              @change=${this.#onSelect}
            >
            <span class="option-name" part="option-name">${grupo.name}</span>
            ${grupo.clients ? html`<span class="option-detail" part="option-detail">${this.t('clientsOf', grupo.clients)}</span>` : ''}
            ${grupo.description ? html`<span class="option-criterion" part="option-criterion">${grupo.description}</span>` : ''}
          </label>
        </li>`;
    }

    /** Un segmento de la lista (con su criterio a mano). */
    #segmentTemplate(segmento: SegmentSegment): Resultado {
      return html`
        <li class="option" part="option" data-id=${segmento.id}>
          <label class="option-label" part="option-label">
            <input
              class="option-input"
              part="option-input"
              type="radio"
              name="audiencia"
              value=${segmento.id}
              ?checked=${this.value === segmento.id}
              ?disabled=${this.inhabilitado || this.readonly}
              @change=${this.#onSelect}
            >
            <span class="option-name" part="option-name">${segmento.name}</span>
            ${segmento.criterion ? html`<span class="option-criterion" part="option-criterion">${segmento.criterion}</span>` : ''}
          </label>
        </li>`;
    }

    /** El criterio de un tipo de audiencia, en palabras. */
    #criterionLabel(tipo: SegmentCriterion): string {
      if (tipo === 'segmento') return this.t('criterionSegment');
      if (tipo === NO_INCLUSIVO) return this.t('criterionNone');
      return this.t('criterionGroup');
    }

    /** Cambia el criterio: la audiencia se vuelve a elegir (y la búsqueda se limpia). */
    #onCriterion = (event: Event): void => {
      const input = event.target as HTMLInputElement;
      const criterio = criterionOf(input.value);
      this.#recordFocus();
      if (criterio === criterionOf(this.criterion)) return;
      this.interactuado = true;
      this.criterion = criterio;
      this.value = criterio === NO_INCLUSIVO ? NO_INCLUSIVO : '';
      this.search = '';
      this.#announceChange();
    };

    /** Se eligió una audiencia de la lista. */
    #onSelect = (event: Event): void => {
      const input = event.target as HTMLInputElement;
      const id = input.value;
      this.#recordFocus();
      if (!id || id === this.value) return;
      this.interactuado = true;
      this.value = id;
      this.#announceChange();
    };

    /** Cambia el texto de la búsqueda (se filtra la lista). */
    #onSearch = (event: Event): void => {
      const input = event.target as HTMLInputElement;
      this.#recordFocus();
      this.search = input.value;
    };

    /** Recuerda el foco que el pintado va a perder. */
    #recordFocus(): void {
      const activo = this.shadowRoot?.activeElement as HTMLInputElement | null;
      if (!activo) {
        this.#foco = null;
        return;
      }
      this.#foco = { name: activo.name ?? '', value: activo.value ?? '' };
    }

    /** Devuelve el foco al control que lo tenía (la pieza repinta todo el shadow). */
    #restoreFocus(): void {
      const foco = this.#foco;
      this.#foco = null;
      if (!foco) return;
      const raiz = this.shadowRoot;
      if (!raiz) return;
      const candidatos = Array.from(raiz.querySelectorAll('input')) as HTMLInputElement[];
      const destino = candidatos.find((input) => input.name === foco.name && input.value === foco.value)
        ?? candidatos.find((input) => input.name === foco.name);
      destino?.focus();
    }

    /** Avisa de que la audiencia cambió. */
    #announceChange(): void {
      const seleccion = this.selection;
      this.emit('iswc-segment-change', {
        type: criterionOf(this.criterion),
        id: seleccion?.id ?? '',
        name: seleccion?.name ?? '',
        criterion: seleccion?.criterion ?? '',
      });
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

    /** Lee la base de datos: los grupos y los segmentos. */
    async #read(): Promise<void> {
      const motor = this.#motor;
      if (!motor) {
        this.#applyProperties();
        return;
      }
      this.#loading = true;
      this.solicitarRender();
      try {
        const [grupos, segmentos] = await Promise.all([
          motor.listar(ENTITY_GROUPS.plural),
          motor.listar(ENTITY_SEGMENTS.plural),
        ]);
        if (grupos.length || segmentos.length) {
          this.#grupos = grupos.map((fila: Row) => groupOfRow(fila));
          this.#segmentos = segmentos.map((fila: Row) => segmentOfRow(fila));
          this.#fromDatabase = true;
        }
      } catch {
        /* no se pudo leer la base de datos: la pieza se queda con las propiedades */
      }
      this.#loading = false;
      this.solicitarRender();
      this.#announceLoad();
    }

    /** Conserva los datos de las propiedades (la semilla). */
    #applyProperties(): void {
      this.#grupos = normalizeGroups(this.groups);
      this.#segmentos = normalizeSegments(this.segments);
      this.#loading = false;
      this.solicitarRender();
      this.#announceLoad();
    }

    /** Avisa de que los datos están cargados. */
    #announceLoad(): void {
      this.emit('iswc-segment-load', {
        groups: this.#grupos.length,
        segments: this.#segmentos.length,
        criterion: criterionOf(this.criterion),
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

  define(IswcSegmentPicker);
})();
