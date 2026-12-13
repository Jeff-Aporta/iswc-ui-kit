// @contexto INDICE.md · src/js/components/iswu/crm/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcFormControl } from '@jeff-aporta/iswc-base/core/iswc-form-control.min.mjs';
import { prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import type {
  SegmentCriterion,
  SegmentGroup,
  SegmentPickerEventos,
  SegmentSegment,
  SegmentSelection,
} from './schemas/segment-picker.schemas.js';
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
 * `<iswc-segment-picker>` — the audience picker: a customer group, a segment (with its criterion at hand) or
 * nobody.
 *
 * It is a Web Component vanilla with Shadow DOM, built on the reactive mould of the kit (`IswcFormControl`): states,
 * focus and typed events.
 *
 * The data lives in the browser database (DER engine, by CDN with the pinned SHA); it is also read from the
 * properties `groups` and `segments`. The database wins when it has the data.
 *
 *   <iswc-segment-picker criterion="segmento" base="iswc-demo-segmentos"></iswc-segment-picker>
 *
 * Attributes
 *   base        the browser database the picker reads (empty = only the properties).
 *   criterion   the kind of audience: `grupo`, `segmento` or `no-inclusivo`.
 *   value       the id of the chosen group or segment.
 *   search      the text that filters the list.
 *   groups      the groups (the seed when the database is empty).
 *   segments    the segments (the seed when the database is empty).
 *
 * Properties
 *   selection   SegmentSelection | null — the audience that is chosen.
 *   criterionLabel string — the criterion that is at hand, in words.
 *   groupCount  number — how many groups there are.
 *   segmentCount number — how many segments there are.
 *
 * Events
 *   iswc-segment-load   detail: { groups, segments, criterion } — the data was loaded.
 *   iswc-segment-change detail: { type, id, name, criterion } — the audience changed.
 *
 * CSS parts: base, criteria, criterion-option, criterion-input, criterion-name, criterion, selection, options,
 *            search, search-label, list, option, option-input, option-name, option-detail, option-criterion, empty,
 *            note
 * Custom states: loading (it is reading the database), empty (there are no groups and no segments),
 *                selected (there is an audience chosen), no-inclusivo (nobody is included)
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

  /** The DER engine is asked by the alias of the import map (`@der/navegador`): the page resolves it by CDN. */
  const DER_SPECIFIER = '@der/navegador';

  /** The customer groups (the same entity the testing page seeds). */
  const ENTIDAD_GRUPOS = {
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

  /** The segments (the same entity the testing page seeds). */
  const ENTIDAD_SEGMENTOS = {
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

  /** The entities the piece reads (the same ones the testing page declares). */
  const ENTIDADES = [ENTIDAD_GRUPOS, ENTIDAD_SEGMENTOS];

  /** The minimum of the DER engine that this piece uses (the browser engine). */
  type Motor = {
    abrir(): Promise<void>;
    listar(plural: string): Promise<Record<string, unknown>[]>;
  };

  /** A row of the browser database (a row comes as a plain object). */
  type Fila = Record<string, unknown>;

  class IswcSegmentPicker extends IswcFormControl {
    static override tag = 'iswc-segment-picker';
    declare static events: SegmentPickerEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** The browser database the picker reads (empty = only the properties). */
    @prop({ vacio: true }) accessor base = 'iswc-segment-picker';

    /** The kind of audience that is at hand: a group, a segment or nobody. */
    @prop({ enum: CRITERIOS }) accessor criterion: SegmentCriterion = 'grupo';

    /** The id of the chosen group or segment (the form value). */
    @prop({ attr: 'value', reflect: false, vacio: true }) accessor value = '';

    /** The text that filters the list. */
    @prop({ reflect: false }) accessor search = '';

    /** The groups (the seed when the database is empty). */
    @prop({ type: 'json', reflect: false }) accessor groups: Partial<SegmentGroup>[] = [];

    /** The segments (the seed when the database is empty). */
    @prop({ type: 'json', reflect: false }) accessor segments: Partial<SegmentSegment>[] = [];

    /** The groups (the model). */
    #grupos: SegmentGroup[] = [];

    /** The segments (the model). */
    #segmentos: SegmentSegment[] = [];

    /** If the data comes from the database (then the properties do not change it). */
    #fromDatabase = false;

    /** If the piece is reading the database. */
    #loading = false;

    /** The engine of the browser database. */
    #motor: Motor | null = null;

    /** The value, the criterion and the search of the first paint (what `restablecer` restores). */
    #initialValue = '';
    #initialCriterion: SegmentCriterion = 'grupo';
    #initialSearch = '';

    /** The focus that is restored after the paint (the piece repaints the whole shadow). */
    #foco: { name: string; value: string } | null = null;

    /** If the first paint already happened (the initial values are read once). */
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

    /** The groups that arrive in the property: the database wins when it has the data. */
    @watch('groups')
    onGroupsChanged(): void {
      if (this.#fromDatabase) return;
      this.#applyProperties();
    }

    /** The segments that arrive in the property: the database wins when it has the data. */
    @watch('segments')
    onSegmentsChanged(): void {
      if (this.#fromDatabase) return;
      this.#applyProperties();
    }

    // ---- public API --------------------------------------------------------

    /** The audience that is chosen (a copy: the one who reads it does not touch the model). */
    get selection(): SegmentSelection | null {
      if (isNoInclusivo(this.criterion)) {
        return { type: NO_INCLUSIVO, id: '', name: this.t('criterionNone'), criterion: this.t('noneNote') };
      }
      const elegida = selectionOf(this.criterion, this.value, this.#grupos, this.#segmentos);
      return elegida ? { ...elegida } : null;
    }

    /** The criterion that is at hand, in words. */
    get criterionLabel(): string {
      return this.#criterionLabel(criterionOf(this.criterion));
    }

    /** How many groups there are. */
    get groupCount(): number {
      return this.#grupos.length;
    }

    /** How many segments there are. */
    get segmentCount(): number {
      return this.#segmentos.length;
    }

    /** The groups that the search leaves (the ones that are shown). */
    get visibleGroups(): SegmentGroup[] {
      return filterGroups(this.#grupos, this.search);
    }

    /** The segments that the search leaves (the ones that are shown). */
    get visibleSegments(): SegmentSegment[] {
      return filterSegments(this.#segmentos, this.search);
    }

    /** Chooses an audience (the group or the segment with that id) and avisa. */
    select(id: string): void {
      const elegido = id.trim();
      if (!elegido || elegido === this.value) return;
      this.interactuado = true;
      this.value = elegido;
      this.#announceChange();
    }

    // ---- view ---------------------------------------------------------------

    override render(): Resultado | null {
      const criterio = criterionOf(this.criterion);
      const grupos = filterGroups(this.#grupos, this.search);
      const segmentos = filterSegments(this.#segmentos, this.search);
      const seleccion = this.selection;
      const detalle = seleccion?.criterion ?? '';
      const criterioTexto = detalle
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
          <p class="criterion" part="criterion" role="status" aria-live="polite">${criterioTexto}</p>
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

    // ---- the form -----------------------------------------------------------

    /** What the piece delivers to the form: the id of the audience (or «no inclusivo»). */
    override valorFormulario(): string | null {
      if (isNoInclusivo(this.criterion)) return NO_INCLUSIVO;
      return this.value ? this.value : null;
    }

    /** The form reset restores the audience of the first paint. */
    override restablecer(): void {
      this.criterion = this.#initialCriterion;
      this.value = this.#initialValue;
      this.search = this.#initialSearch;
      this.#announceChange();
    }

    // ---- private ------------------------------------------------------------

    /** One criterion of the picker (a radio of the group). */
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

    /** One group of the list (with its detail and its criterion). */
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

    /** One segment of the list (with its criterion at hand). */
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

    /** The criterion of a kind of audience, in words. */
    #criterionLabel(tipo: SegmentCriterion): string {
      if (tipo === 'segmento') return this.t('criterionSegment');
      if (tipo === NO_INCLUSIVO) return this.t('criterionNone');
      return this.t('criterionGroup');
    }

    /** The criterion changed: the audience is chosen again (and the search is cleared). */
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

    /** An audience of the list was chosen. */
    #onSelect = (event: Event): void => {
      const input = event.target as HTMLInputElement;
      const id = input.value;
      this.#recordFocus();
      if (!id || id === this.value) return;
      this.interactuado = true;
      this.value = id;
      this.#announceChange();
    };

    /** The text of the search changed (the list is filtered). */
    #onSearch = (event: Event): void => {
      const input = event.target as HTMLInputElement;
      this.#recordFocus();
      this.search = input.value;
    };

    /** Remembers the focus that the paint is going to lose. */
    #recordFocus(): void {
      const activo = this.shadowRoot?.activeElement as HTMLInputElement | null;
      if (!activo) {
        this.#foco = null;
        return;
      }
      this.#foco = { name: activo.name ?? '', value: activo.value ?? '' };
    }

    /** Gives the focus back to the control that had it (the piece repaints the whole shadow). */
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

    /** Avisa that the audience changed. */
    #announceChange(): void {
      const seleccion = this.selection;
      this.emit('iswc-segment-change', {
        type: criterionOf(this.criterion),
        id: seleccion?.id ?? '',
        name: seleccion?.name ?? '',
        criterion: seleccion?.criterion ?? '',
      });
    }

    // ---- the data ------------------------------------------------------------

    /** Starts: reads the database and, if there is nothing there, keeps the properties. */
    async #start(): Promise<void> {
      const motor = await this.#openMotor();
      this.#motor = motor;
      if (!motor) {
        this.#applyProperties();
        return;
      }
      await this.#read();
    }

    /** Reads the database: the groups and the segments. */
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
          motor.listar(ENTIDAD_GRUPOS.plural),
          motor.listar(ENTIDAD_SEGMENTOS.plural),
        ]);
        if (grupos.length || segmentos.length) {
          this.#grupos = grupos.map((fila: Fila) => groupOfRow(fila));
          this.#segmentos = segmentos.map((fila: Fila) => segmentOfRow(fila));
          this.#fromDatabase = true;
        }
      } catch {
        /* the database could not be read: the piece keeps the properties */
      }
      this.#loading = false;
      this.solicitarRender();
      this.#announceLoad();
    }

    /** Keeps the data of the properties (the seed). */
    #applyProperties(): void {
      this.#grupos = normalizeGroups(this.groups);
      this.#segmentos = normalizeSegments(this.segments);
      this.#loading = false;
      this.solicitarRender();
      this.#announceLoad();
    }

    /** Avisa that the data is loaded. */
    #announceLoad(): void {
      this.emit('iswc-segment-load', {
        groups: this.#grupos.length,
        segments: this.#segmentos.length,
        criterion: criterionOf(this.criterion),
      });
    }

    /** Opens the DER engine (if the page does not bring it, the piece keeps the properties). */
    async #openMotor(): Promise<Motor | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(DER_SPECIFIER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: ENTIDADES });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }
  }

  define(IswcSegmentPicker);
})();
