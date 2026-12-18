// @contexto INDICE.md · src/js/components/iswu/crm/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { type PromotionBuilderEvents, type PromotionDraft, type PromotionStep, type PromotionSummary } from './schemas.ts';
import {
  AUDIENCE_TYPES,
  DISCOUNT_TYPES,
  audienceNameOf,
  datesOk,
  discountTypeOf,
  draftOfRow,
  newPromotionId,
  normalizeDraft,
  rowOf,
  summaryOf,
} from './utils/promotion-builder.js';
import css from 'iswc:css';

/**
 * `<iswc-promotion-builder>` — el asistente de creación de una promoción: tres pasos (beneficio, audiencia y
 * especificaciones), el resumen al lado y el guardado.
 *
 * Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`):
 * estados, foco y eventos tipados.
 *
 * Reusa el catálogo: el indicador de pasos es `<iswc-stepper>`, la audiencia es `<iswc-segment-picker>` y los
 * importes son `<iswc-money-input>` (aquí no se reimplementa ninguno de los tres).
 *
 * Los datos viven en la base de datos del navegador (motor de DER, por CDN con el SHA fijado): la promoción se
 * guarda en la tabla `promocion` y las audiencias se leen de `grupo_cliente` y `segmento`.
 *
 *   <iswc-promotion-builder base="iswc-demo-promociones"></iswc-promotion-builder>
 *
 * Atributos
 *   base            la base de datos del navegador (vacío = solo memoria).
 *   promotion       el id de la promoción que se edita (vacío = una nueva).
 *   name            el nombre de la promoción.
 *   discount-type   el tipo de beneficio: `porcentaje` o `monto`.
 *   discount-value  el valor del beneficio.
 *   audience-type   el tipo de audiencia: `grupo`, `segmento` o `no-inclusivo`.
 *   audience-id     el id del grupo o del segmento elegido.
 *   valid-from      la fecha desde la que vale (YYYY-MM-DD).
 *   valid-to        la fecha hasta la que vale (YYYY-MM-DD).
 *   max-uses        los usos máximos (0 = sin límite).
 *   min-amount      el consumo mínimo (0 = sin mínimo).
 *   one-per-customer un uso por cliente.
 *   currency        la moneda de los importes.
 *   groups          los grupos (la semilla cuando la base de datos está vacía).
 *   segments        los segmentos (la semilla cuando la base de datos está vacía).
 *
 * Propiedades
 *   step        number — el paso que está a la vista (1, 2 o 3).
 *   summary     PromotionSummary — el resumen que se ve al lado.
 *   draft       PromotionDraft — el borrador que hay en el formulario.
 *   canSave     boolean — si la promoción se puede guardar.
 *   saved       boolean — si la promoción está guardada.
 *
 * Eventos
 *   iswc-promotion-load    detail: { promotions, id } — los datos se cargaron.
 *   iswc-promotion-step    detail: { from, to, step } — cambió el paso.
 *   iswc-promotion-change  detail: { id, step, field } — cambió un dato de la promoción.
 *   iswc-promotion-save    detail: la promoción guardada.
 *   iswc-promotion-invalid detail: { reason, step } — no se pudo guardar (falta algo).
 *
 * CSS parts: base, header, stepper, step-status, body, steps, panel, panel-title, field, label, input, options,
 *            option, percent-field, amount-field, audience, spec-field, summary, summary-title, summary-list,
 *            summary-key, summary-value, steps-list, step-item, actions, action, status
 * Custom states: loading (está leyendo la base de datos), saved (la promoción está guardada),
 *                invalid (el último intento de guardado no valía), complete (los tres pasos están listos)
 */
(() => {
  registrarTerminos('es', {
    title: 'Asistente de promoción',
    stepBenefit: 'Beneficio',
    stepAudience: 'Audiencia',
    stepSpecs: 'Especificaciones',
    stepOf: 'Paso',
    of: 'de',
    nameLabel: 'Nombre de la promoción',
    nameHint: 'Así se verá en el listado',
    typeLegend: 'Tipo de descuento',
    typePercent: 'Porcentaje',
    typeAmount: 'Monto fijo',
    percentLabel: 'Porcentaje de descuento',
    amountLabel: 'Monto del descuento',
    audienceLegend: 'Audiencia',
    audienceNote: 'Elige a quién aplica la promoción.',
    specsLegend: 'Especificaciones',
    fromLabel: 'Válida desde',
    toLabel: 'Válida hasta',
    usesLabel: 'Usos máximos',
    minimumLabel: 'Consumo mínimo',
    onePerCustomer: 'Un uso por cliente',
    summaryLegend: 'Resumen de la promoción',
    benefitOf: 'Beneficio',
    audienceOf: 'Audiencia',
    audienceGroup: 'Grupo',
    audienceSegment: 'Segmento',
    audienceNone: 'Nadie',
    validityOf: 'Vigencia',
    usesOf: 'Usos',
    minimumOf: 'Mínimo',
    notChosen: 'sin elegir',
    noValidity: 'sin vigencia',
    unlimited: 'sin límite',
    percentOf: (value: number) => `${value} %`,
    amountOf: (value: number, currency: string) => `${currency} ${value}`,
    previous: 'Anterior',
    next: 'Siguiente',
    save: 'Guardar',
    savedText: 'Promoción guardada',
    stepReady: 'listo',
    stepPending: 'pendiente',
    invalidBenefit: 'Falta el nombre o el valor del beneficio.',
    invalidAudience: 'Falta elegir la audiencia.',
    invalidDates: 'La vigencia no está bien puesta.',
    noAudience: 'Elige un grupo, un segmento o la audiencia que no incluye a nadie.',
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

  /** La promoción (la tabla donde se guarda). */
  const ENTITY_PROMOTION = {
    plural: 'promocion',
    singular: 'promocion',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        nombre: { type: 'string', length: 120 },
        tipo_descuento: { type: 'string', length: 20 },
        valor: { type: 'int' },
        audiencia_tipo: { type: 'string', length: 20 },
        audiencia_id: { type: 'string', length: 40 },
        vigencia_desde: { type: 'string', length: 20 },
        vigencia_hasta: { type: 'string', length: 20 },
        max_usos: { type: 'int' },
        minimo_consumo: { type: 'int' },
        uno_por_cliente: { type: 'int' },
      },
    },
  };

  /** Las entidades que la pieza lee (las MISMAS que declara la página de prueba). */
  const Entities = [ENTITY_GROUPS, ENTITY_SEGMENTS, ENTITY_PROMOTION];

  /** El mínimo del motor de DER que esta pieza usa (el motor del navegador). */
type Engine = { abrir(): Promise<void>; listar(plural: string): Promise<Record<string, unknown>[]>; insertar(plural: string, fila: Record<string, unknown>): Promise<Record<string, unknown>>; actualizar(plural: string, id: string, cambios: Record<string, unknown>): Promise<Record<string, unknown> | null>; };

  /** Una fila de la base de datos (una fila llega como un objeto plano). */
  type Row = Record<string, unknown>;

  /** El detalle del campo de importe (`<iswc-money-input>`). */
  type DetailAmount = { value: number };

  /** El detalle del selector de audiencia (`<iswc-segment-picker>`). */
  type DetailAudience = { type: string; id: string; name: string };

  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = /* html */ `
    <div class="base" part="base">
      <header class="header" part="header">
        <iswc-stepper class="stepper" part="stepper" active="0" style="numbered">
          <iswc-stepper-step class="step step-1" part="step" data-step="1"></iswc-stepper-step>
          <iswc-stepper-step class="step step-2" part="step" data-step="2"></iswc-stepper-step>
          <iswc-stepper-step class="step step-3" part="step" data-step="3"></iswc-stepper-step>
        </iswc-stepper>
        <p class="paso" part="step-status" role="status" aria-live="polite"></p>
      </header>

      <div class="cuerpo" part="body">
        <div class="pasos" part="steps">
          <section class="panel panel-1" part="panel" data-step="1" aria-labelledby="titulo-1">
            <h3 class="panel-titulo" id="titulo-1" part="panel-title" data-t="stepBenefit"></h3>
            <label class="campo" part="field">
              <span class="etiqueta" part="label" data-t="nameLabel"></span>
              <input class="entrada nombre" part="input" name="nombre" type="text" autocomplete="off">
            </label>
            <fieldset class="opciones" part="options">
              <legend class="leyenda" part="label" data-t="typeLegend"></legend>
              <label class="opcion" part="option">
                <input class="opcion-entrada tipo" name="tipo" type="radio" value="porcentaje">
                <span class="opcion-nombre" data-t="typePercent"></span>
              </label>
              <label class="opcion" part="option">
                <input class="opcion-entrada tipo" name="tipo" type="radio" value="monto">
                <span class="opcion-nombre" data-t="typeAmount"></span>
              </label>
            </fieldset>
            <label class="campo campo-porcentaje" part="field">
              <span class="etiqueta" part="label" data-t="percentLabel"></span>
              <input class="entrada porcentaje" part="input" name="valor" type="number" min="0" max="100" step="1">
            </label>
            <label class="campo campo-monto" part="field">
              <span class="etiqueta" part="label" data-t="amountLabel"></span>
              <iswc-money-input class="entrada importe" part="input" name="importe"></iswc-money-input>
            </label>
          </section>

          <section class="panel panel-2" part="panel" data-step="2" aria-labelledby="titulo-2">
            <h3 class="panel-titulo" id="titulo-2" part="panel-title" data-t="stepAudience"></h3>
            <p class="nota" part="hint" data-t="audienceNote"></p>
            <iswc-segment-picker class="audiencia" part="audience" base=""></iswc-segment-picker>
          </section>

          <section class="panel panel-3" part="panel" data-step="3" aria-labelledby="titulo-3">
            <h3 class="panel-titulo" id="titulo-3" part="panel-title" data-t="stepSpecs"></h3>
            <label class="campo" part="field">
              <span class="etiqueta" part="label" data-t="fromLabel"></span>
              <input class="entrada desde" part="input" name="vigencia-desde" type="date">
            </label>
            <label class="campo" part="field">
              <span class="etiqueta" part="label" data-t="toLabel"></span>
              <input class="entrada hasta" part="input" name="vigencia-hasta" type="date">
            </label>
            <label class="campo" part="field">
              <span class="etiqueta" part="label" data-t="usesLabel"></span>
              <input class="entrada usos" part="input" name="max-usos" type="number" min="0" step="1">
            </label>
            <label class="campo" part="field">
              <span class="etiqueta" part="label" data-t="minimumLabel"></span>
              <iswc-money-input class="entrada minimo" part="input" name="minimo"></iswc-money-input>
            </label>
            <label class="campo campo-casilla" part="field">
              <input class="casilla" name="uno-por-cliente" type="checkbox">
              <span class="etiqueta" part="label" data-t="onePerCustomer"></span>
            </label>
          </section>
        </div>

        <aside class="resumen" part="summary" aria-label="Resumen de la promoción">
          <h3 class="resumen-titulo" part="summary-title" data-t="summaryLegend"></h3>
          <dl class="resumen-lista" part="summary-list">
            <dt class="resumen-clave" part="summary-key" data-t="benefitOf"></dt>
            <dd class="resumen-valor resumen-beneficio" part="summary-value" data-valor="beneficio"></dd>
            <dt class="resumen-clave" part="summary-key" data-t="audienceOf"></dt>
            <dd class="resumen-valor resumen-audiencia" part="summary-value" data-valor="audiencia"></dd>
            <dt class="resumen-clave" part="summary-key" data-t="validityOf"></dt>
            <dd class="resumen-valor resumen-vigencia" part="summary-value" data-valor="vigencia"></dd>
            <dt class="resumen-clave" part="summary-key" data-t="usesOf"></dt>
            <dd class="resumen-valor resumen-usos" part="summary-value" data-valor="usos"></dd>
            <dt class="resumen-clave" part="summary-key" data-t="minimumOf"></dt>
            <dd class="resumen-valor resumen-minimo" part="summary-value" data-valor="minimo"></dd>
          </dl>
          <ul class="pasos-lista" part="steps-list">
            <li class="paso-item" part="step-item" data-paso="1"></li>
            <li class="paso-item" part="step-item" data-paso="2"></li>
            <li class="paso-item" part="step-item" data-paso="3"></li>
          </ul>
        </aside>
      </div>

      <footer class="acciones" part="actions">
        <button class="boton boton-anterior" part="action" type="button" data-t="previous"></button>
        <button class="boton boton-siguiente" part="action" type="button" data-t="next"></button>
        <button class="boton boton-guardar" part="action" type="button" data-t="save"></button>
        <span class="estado" part="status" role="status" aria-live="polite"></span>
      </footer>
    </div>
  `;

  class IswcPromotionBuilder extends IswcReactive {
    static override tag = 'iswc-promotion-builder';
    declare static events: PromotionBuilderEvents;
    static override css = css;
    static override template = TEMPLATE;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
    /** Los componentes del catálogo que usa (el loader los pide al conectar). */
    static override deps = ['iswc-stepper', 'iswc-segment-picker', 'iswc-money-input'];

    /** La base de datos del navegador donde se lee y se guarda (vacío = solo memoria). */
    @prop({ vacio: true }) accessor base = 'iswc-promotion-builder';

    /** El id de la promoción que se edita (vacío = una promoción nueva). */
    @prop({ vacio: true }) accessor promotion = '';

    /** El nombre de la promoción. */
    @prop({ vacio: true }) accessor name = '';

    /** El tipo de beneficio: un porcentaje o un monto. */
    @prop({ enum: DISCOUNT_TYPES }) accessor discountType = 'porcentaje';

    /** El valor del beneficio. */
    @prop({ type: 'num' }) accessor discountValue = 0;

    /** El tipo de audiencia: un grupo, un segmento o nadie. */
    @prop({ enum: AUDIENCE_TYPES }) accessor audienceType = 'grupo';

    /** El id del grupo o del segmento elegido. */
    @prop({ vacio: true }) accessor audienceId = '';

    /** La fecha desde la que vale la promoción (YYYY-MM-DD). */
    @prop({ vacio: true }) accessor validFrom = '';

    /** La fecha hasta la que vale la promoción (YYYY-MM-DD). */
    @prop({ vacio: true }) accessor validTo = '';

    /** Los usos máximos (0 = sin límite). */
    @prop({ type: 'num' }) accessor maxUses = 0;

    /** El consumo mínimo (0 = sin mínimo). */
    @prop({ type: 'num' }) accessor minAmount = 0;

    /** Un uso por cliente. */
    @prop({ type: 'bool', attr: 'one-per-customer' }) accessor onePerCustomer = false;

    /** La moneda de los importes. */
    @prop() accessor currency = 'USD';

    /** Los grupos (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor groups: { id: string; name: string }[] = [];

    /** Los segmentos (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor segments: { id: string; name: string }[] = [];

    /** El paso que está a la vista. */
    @state() accessor step: PromotionStep = 1;

    /** La promoción está guardada. */
    @state() accessor saved = false;

    /** El último intento de guardado no valía. */
    #invalid = false;

    /** La pieza está leyendo la base de datos. */
    #loading = false;

    /** La pieza está guardando. */
    #saving = false;

    /** El motor de la base de datos del navegador. */
    #motor: Engine | null = null;

    /** El valor del beneficio de cada tipo (el porcentaje y el monto se guardan aparte). */
    #valuePercentage = 0;
    #valueAmount = 0;

    /** El nombre de la audiencia elegida. */
    #audienceName = '';

    /** Los grupos que trae la base de datos (o las propiedades). */
    #grupos: { id: string; name: string }[] = [];

    /** Los segmentos que trae la base de datos (o las propiedades). */
    #segmentos: { id: string; name: string }[] = [];

    /** Si los datos vienen de la base de datos (entonces las propiedades no los cambian). */
    #fromDatabase = false;

    override onConnected(): void {
      this.#textos();
      this.#escuchar();
      this.#loading = true;
      this.estado('loading', true);
      void this.#start();
    }

    override onDisconnected(): void {
      this.#motor = null;
    }

    override actualizado(): void {
      this.estado('loading', this.#loading);
      this.estado('saved', this.saved);
      this.estado('invalid', this.#invalid);
      this.estado('complete', this.summary.stepsDone === 3);
      this.#syncSteps();
      this.#syncFields();
      this.#syncSummary();
    }

    // ---- public API ---------------------------------------------------------

    /** El borrador que hay en el formulario (una copia). */
    get draft(): PromotionDraft {
      return normalizeDraft({
        id: this.promotion,
        name: this.name,
        discountType: this.discountType,
        discountValue: this.discountValue,
        audienceType: this.audienceType,
        audienceId: this.audienceId,
        audienceName: this.#audienceName,
        validFrom: this.validFrom,
        validTo: this.validTo,
        maxUses: this.maxUses,
        minAmount: this.minAmount,
        onePerCustomer: this.onePerCustomer,
      });
    }

    /** El resumen que se ve al lado (una copia). */
    get summary(): PromotionSummary {
      return summaryOf(this.draft);
    }

    /** Si la promoción se puede guardar. */
    /**
     * @deprecated Renombrado a `canSave` (migración de idioma, 11-dic-2026).
     * Se retira tras la Ola 6: no usar en código nuevo.
     */
    get puedeGuardar(): boolean {
      return this.canSave;
    }

    get canSave(): boolean {
      return this.summary.canSave;
    }

    /** Va a un paso (1, 2 o 3). */
    goToStep(step: number): void {
      const destino = step < 1 ? 1 : (step > 3 ? 3 : Math.round(step)) as PromotionStep;
      if (destino === this.step) return;
      const desde = this.step;
      this.step = destino;
      this.#syncStepper();
      this.emit('iswc-promotion-step', { from: desde, to: destino, step: destino });
    }

    /** Pasa al paso siguiente (no pasa si el paso actual no está listo). */
    nextStep(): void {
      if (!this.#stepReady(this.step)) return;
      if (this.step >= 3) return;
      this.goToStep(this.step + 1);
    }

    /** Pasa al paso anterior. */
    previousStep(): void {
      if (this.step <= 1) return;
      this.goToStep(this.step - 1);
    }

    /** Guarda la promoción en la base de datos del navegador. */
    async save(): Promise<boolean> {
      const resumen = this.summary;
      if (!resumen.canSave) {
        this.#invalid = true;
        const paso = resumen.steps[0] === true ? 2 : 1;
        this.goToStep(paso);
        const motivo = paso === 1 ? this.t('invalidBenefit') : this.t('invalidAudience');
        this.emit('iswc-promotion-invalid', { reason: motivo, step: paso });
        this.solicitarRender();
        return false;
      }
      const motor = this.#motor;
      const borrador = this.draft;
      const id = borrador.id || newPromotionId();
      const fila = rowOf({ ...borrador, id });
      this.#invalid = false;
      if (motor) {
        this.#saving = true;
        this.solicitarRender();
        try {
          const guardada = await motor.actualizar(ENTITY_PROMOTION.plural, id, fila);
          if (!guardada) await motor.insertar(ENTITY_PROMOTION.plural, fila);
        } catch {
          /* la base no respondió: la promoción queda solo en memoria */
        }
        this.#saving = false;
      }
      this.promotion = id;
      this.saved = true;
      this.emit('iswc-promotion-save', {
        id,
        name: borrador.name,
        discountType: borrador.benefit.type,
        discountValue: borrador.benefit.value,
        audienceType: borrador.audience.type,
        audienceId: borrador.audience.id,
        validFrom: borrador.specs.validFrom,
        validTo: borrador.specs.validTo,
        maxUses: borrador.specs.maxUses,
        minAmount: borrador.specs.minAmount,
        onePerCustomer: borrador.specs.onePerCustomer,
      });
      this.solicitarRender();
      return true;
    }

    // ---- view ---------------------------------------------------------------

    // ---- private ------------------------------------------------------------

    /** Un nodo del shadow (o ninguno). */
    #nodo<T extends Element>(selector: string): T | null {
      return (this.shadowRoot?.querySelector(selector) ?? null) as T | null;
    }

    /** Los textos de la interfaz (salen de `t()`, nunca literales en el DOM). */
    #textos(): void {
      for (const nodo of Array.from(this.shadowRoot?.querySelectorAll('[data-t]') ?? [])) {
        const clave = nodo.getAttribute('data-t');
        if (!clave) continue;
        nodo.textContent = this.t(clave);
      }
      const pasos = this.shadowRoot?.querySelectorAll('iswc-stepper-step') ?? [];
      const etiquetas = [this.t('stepBenefit'), this.t('stepAudience'), this.t('stepSpecs')];
      pasos.forEach((paso, indice) => paso.setAttribute('label', etiquetas[indice] ?? ''));
      const nombre = this.#nodo<HTMLInputElement>('input.nombre');
      if (nombre) nombre.placeholder = this.t('nameHint');
      for (const campo of Array.from(this.shadowRoot?.querySelectorAll('iswc-money-input') ?? [])) {
        const nombre = campo.getAttribute('name');
        if (nombre === 'importe') campo.setAttribute('label', this.t('amountLabel'));
        if (nombre === 'minimo') campo.setAttribute('label', this.t('minimumLabel'));
        campo.setAttribute('currency', this.currency);
      }
    }

    /** Escucha lo que la persona escribe y lo que eligen los campos del catálogo. */
    #escuchar(): void {
      const nombre = this.#nodo<HTMLInputElement>('input.nombre');
      nombre?.addEventListener('input', this.#onName);
      const porcentaje = this.#nodo<HTMLInputElement>('input.porcentaje');
      porcentaje?.addEventListener('input', this.#onPercentage);
      for (const radio of Array.from(this.shadowRoot?.querySelectorAll('input.tipo') ?? [])) {
        radio.addEventListener('change', this.#onType);
      }
      const importe = this.#nodo<HTMLElement>('iswc-money-input.importe');
      importe?.addEventListener('iswc-money-change', this.#onAmount);
      const minimo = this.#nodo<HTMLElement>('iswc-money-input.minimo');
      minimo?.addEventListener('iswc-money-change', this.#onMinimum);
      const audiencia = this.#nodo<HTMLElement>('iswc-segment-picker.audiencia');
      audiencia?.addEventListener('iswc-segment-change', this.#onAudience);
      const desde = this.#nodo<HTMLInputElement>('input.desde');
      desde?.addEventListener('input', this.#onFrom);
      const hasta = this.#nodo<HTMLInputElement>('input.hasta');
      hasta?.addEventListener('input', this.#onUntil);
      const usos = this.#nodo<HTMLInputElement>('input.usos');
      usos?.addEventListener('input', this.#onUses);
      const casilla = this.#nodo<HTMLInputElement>('input.casilla');
      casilla?.addEventListener('change', this.#onCheckbox);
      this.#nodo<HTMLButtonElement>('.boton-anterior')?.addEventListener('click', this.#onPrevious);
      this.#nodo<HTMLButtonElement>('.boton-siguiente')?.addEventListener('click', this.#onNext);
      this.#nodo<HTMLButtonElement>('.boton-guardar')?.addEventListener('click', this.#onSave);
    }

    /** El paso que está a la vista (los paneles se muestran y se esconden). */
    #syncSteps(): void {
      this.#syncStepper();
      for (const panel of Array.from(this.shadowRoot?.querySelectorAll('.panel') ?? [])) {
        const numero = Number(panel.getAttribute('data-step') ?? '0');
        panel.hidden = numero !== this.step;
      }
      const estado = this.#nodo('.paso');
      if (estado) {
        const titulo = [this.t('stepBenefit'), this.t('stepAudience'), this.t('stepSpecs')][this.step - 1] ?? '';
        estado.textContent = `${this.t('stepOf')} ${this.step} ${this.t('of')} 3: ${titulo}`;
      }
      const anterior = this.#nodo<HTMLButtonElement>('.boton-anterior');
      if (anterior) anterior.disabled = this.step <= 1;
      const siguiente = this.#nodo<HTMLButtonElement>('.boton-siguiente');
      if (siguiente) siguiente.disabled = this.step >= 3 || !this.#stepReady(this.step);
      const guardar = this.#nodo<HTMLButtonElement>('.boton-guardar');
      if (guardar) guardar.disabled = !this.canSave;
      const items = Array.from(this.shadowRoot?.querySelectorAll('.paso-item') ?? []);
      const pasos = this.summary.steps;
      items.forEach((item, indice) => {
        const numero = indice + 1;
        const listo = pasos[indice] === true;
        item.textContent = `${numero}. ${[this.t('stepBenefit'), this.t('stepAudience'), this.t('stepSpecs')][indice] ?? ''}: ${listo ? this.t('stepReady') : this.t('stepPending')}`;
        item.setAttribute('data-listo', listo ? '1' : '0');
        if (numero === this.step) item.setAttribute('aria-current', 'step');
        else item.removeAttribute('aria-current');
      });
    }

    /** Pone el indicador de pasos en el paso que está a la vista. */
    #syncStepper(): void {
      const stepper = this.#nodo<HTMLElement>('iswc-stepper');
      stepper?.setAttribute('active', String(this.step - 1));
    }

    /** Pone en los campos lo que dice el modelo (sin pisar lo que se está escribiendo). */
    #syncFields(): void {
      const tipo = discountTypeOf(this.discountType);
      if (this.discountValue !== this.#valor(tipo)) this.#setValor(tipo, this.discountValue);
      const activo = this.shadowRoot?.activeElement ?? null;
      const nombre = this.#nodo<HTMLInputElement>('input.nombre');
      if (nombre && nombre !== activo && nombre.value !== this.name) nombre.value = this.name;
      for (const radio of Array.from(this.shadowRoot?.querySelectorAll('input.tipo') ?? [])) {
        const marcado = radio.getAttribute('value') === tipo;
        if (radio.checked !== marcado) radio.checked = marcado;
      }
      const porcentaje = this.#nodo<HTMLInputElement>('input.porcentaje');
      if (porcentaje && porcentaje !== activo) {
        const texto = String(this.#valuePercentage);
        if (porcentaje.value !== texto) porcentaje.value = texto;
      }
      const importe = this.#nodo<HTMLElement & { value?: number }>('iswc-money-input.importe');
      if (importe && typeof importe.value === 'number' && importe.value !== this.#valueAmount) importe.value = this.#valueAmount;
      const minimo = this.#nodo<HTMLElement & { value?: number }>('iswc-money-input.minimo');
      if (minimo && typeof minimo.value === 'number' && minimo.value !== this.minAmount) minimo.value = this.minAmount;
      const desde = this.#nodo<HTMLInputElement>('input.desde');
      if (desde && desde !== activo && desde.value !== this.validFrom) desde.value = this.validFrom;
      const hasta = this.#nodo<HTMLInputElement>('input.hasta');
      if (hasta && hasta !== activo && hasta.value !== this.validTo) hasta.value = this.validTo;
      const usos = this.#nodo<HTMLInputElement>('input.usos');
      if (usos && usos !== activo) {
        const texto = String(this.maxUses);
        if (usos.value !== texto) usos.value = texto;
      }
      const casilla = this.#nodo<HTMLInputElement>('input.casilla');
      if (casilla && casilla.checked !== this.onePerCustomer) casilla.checked = this.onePerCustomer;
      const fieldPercentage = this.#nodo('.campo-porcentaje');
      if (fieldPercentage) fieldPercentage.hidden = tipo !== 'porcentaje';
      const fieldAmount = this.#nodo('.campo-monto');
      if (fieldAmount) fieldAmount.hidden = tipo !== 'monto';
      const audiencia = this.#nodo<HTMLElement & { groups?: unknown; segments?: unknown; criterion?: string; value?: string }>('iswc-segment-picker.audiencia');
      if (audiencia) {
        if (!this.#sameList(audiencia.groups, this.#grupos)) audiencia.groups = this.#grupos;
        if (!this.#sameList(audiencia.segments, this.#segmentos)) audiencia.segments = this.#segmentos;
        if (audiencia.criterion !== this.audienceType) audiencia.criterion = this.audienceType;
        if ((audiencia.value ?? '') !== this.audienceId) audiencia.value = this.audienceId;
      }
    }

    /** `true` cuando las dos listas son las mismas (para no escribir el DOM sin necesidad). */
    #sameList(actual: unknown, esperado: readonly { id: string; name: string }[]): boolean {
      if (!Array.isArray(actual)) return false;
      if (actual.length !== esperado.length) return false;
      return actual.every((item, indice) => {
        const fila = (item ?? {}) as { id?: string; name?: string };
        const otro = esperado[indice];
        return fila.id === otro?.id && fila.name === otro?.name;
      });
    }

    /** El resumen de al lado. */
    #syncSummary(): void {
      const resumen = this.summary;
      const beneficio = this.#nodo('[data-valor="beneficio"]');
      if (beneficio) {
        beneficio.textContent = resumen.benefit.value > 0
          ? (resumen.benefit.type === 'porcentaje'
            ? this.t('percentOf', resumen.benefit.value)
            : this.t('amountOf', resumen.benefit.value, this.currency))
          : this.t('notChosen');
      }
      const audiencia = this.#nodo('[data-valor="audiencia"]');
      if (audiencia) {
        const nombre = resumen.audience.name || (resumen.audience.type === 'no-inclusivo' ? this.t('audienceNone') : this.t('notChosen'));
        audiencia.textContent = `${this.#textType(resumen.audience.type)}: ${nombre}`;
      }
      const vigencia = this.#nodo('[data-valor="vigencia"]');
      if (vigencia) {
        vigencia.textContent = datesOk(resumen.specs.validFrom, resumen.specs.validTo)
          ? `${resumen.specs.validFrom} → ${resumen.specs.validTo}`
          : this.t('noValidity');
      }
      const usos = this.#nodo('[data-valor="usos"]');
      if (usos) {
        usos.textContent = resumen.specs.maxUses > 0 ? String(resumen.specs.maxUses) : this.t('unlimited');
      }
      const minimo = this.#nodo('[data-valor="minimo"]');
      if (minimo) {
        minimo.textContent = resumen.specs.minAmount > 0
          ? this.t('amountOf', resumen.specs.minAmount, this.currency)
          : this.t('unlimited');
      }
      const estado = this.#nodo('.estado');
      if (estado) estado.textContent = this.saved ? this.t('savedText') : '';
    }

    /** El tipo de audiencia en palabras. */
    #textType(tipo: string): string {
      if (tipo === 'segmento') return this.t('audienceSegment');
      if (tipo === 'no-inclusivo') return this.t('audienceNone');
      return this.t('audienceGroup');
    }

    /** `true` cuando el paso que se pide está listo. */
    #stepReady(step: number): boolean {
      const pasos = this.summary.steps;
      return pasos[step - 1] === true;
    }

    /** El valor del beneficio del tipo que está a la vista. */
    #valor(tipo: string): number {
      return tipo === 'monto' ? this.#valueAmount : this.#valuePercentage;
    }

    /** Guarda el valor del beneficio del tipo que está a la vista. */
    #setValor(tipo: string, valor: number): void {
      if (tipo === 'monto') this.#valueAmount = valor;
      else this.#valuePercentage = valor;
    }

    /** Avisa que un dato de la promoción cambió. */
    #announceChange(field: string): void {
      this.#invalid = false;
      this.emit('iswc-promotion-change', { id: this.promotion, step: this.step, field });
      this.solicitarRender();
    }

    // ---- the handlers --------------------------------------------------------

    /** El nombre de la promoción cambió. */
    #onName = (event: Event): void => {
      const input = event.target as HTMLInputElement;
      this.name = input.value;
      this.#announceChange('name');
    };

    /** El tipo de beneficio cambió. */
    #onType = (event: Event): void => {
      const input = event.target as HTMLInputElement;
      const tipo = discountTypeOf(input.value);
      if (tipo === this.discountType) return;
      this.discountType = tipo;
      this.discountValue = this.#valor(tipo);
      this.#announceChange('discountType');
    };

    /** El porcentaje del beneficio cambió. */
    #onPercentage = (event: Event): void => {
      const input = event.target as HTMLInputElement;
      const valor = Number(input.value);
      this.#valuePercentage = Number.isFinite(valor) ? valor : 0;
      if (this.discountType === 'porcentaje') this.discountValue = this.#valuePercentage;
      this.#announceChange('discountValue');
    };

    /** El monto del beneficio cambió (viene del campo del catálogo). */
    #onAmount = (event: Event): void => {
      const detalle = (event as CustomEvent<DetailAmount>).detail;
      const valor = Number(detalle?.value ?? 0);
      this.#valueAmount = Number.isFinite(valor) ? valor : 0;
      if (this.discountType === 'monto') this.discountValue = this.#valueAmount;
      this.#announceChange('discountValue');
    };

    /** El consumo mínimo cambió (viene del campo del catálogo). */
    #onMinimum = (event: Event): void => {
      const detalle = (event as CustomEvent<DetailAmount>).detail;
      const valor = Number(detalle?.value ?? 0);
      this.minAmount = Number.isFinite(valor) ? valor : 0;
      this.#announceChange('minAmount');
    };

    /** La audiencia cambió (viene del selector del catálogo). */
    #onAudience = (event: Event): void => {
      const detalle = (event as CustomEvent<DetailAudience>).detail;
      const tipo = detalle?.type ?? this.audienceType;
      this.audienceType = tipo === 'segmento' || tipo === 'no-inclusivo' ? tipo : 'grupo';
      this.audienceId = detalle?.id ?? '';
      this.#audienceName = detalle?.name ?? '';
      this.#announceChange('audience');
    };

    /** La fecha desde la que vale cambió. */
    #onFrom = (event: Event): void => {
      const input = event.target as HTMLInputElement;
      this.validFrom = input.value;
      this.#announceChange('validFrom');
    };

    /** La fecha hasta la que vale cambió. */
    #onUntil = (event: Event): void => {
      const input = event.target as HTMLInputElement;
      this.validTo = input.value;
      this.#announceChange('validTo');
    };

    /** Los usos máximos cambiaron. */
    #onUses = (event: Event): void => {
      const input = event.target as HTMLInputElement;
      const valor = Number(input.value);
      this.maxUses = Number.isFinite(valor) ? valor : 0;
      this.#announceChange('maxUses');
    };

    /** La casilla de un uso por cliente cambió. */
    #onCheckbox = (event: Event): void => {
      const input = event.target as HTMLInputElement;
      this.onePerCustomer = input.checked;
      this.#announceChange('onePerCustomer');
    };

    /** El botón de atrás. */
    #onPrevious = (): void => {
      this.previousStep();
    };

    /** El botón de adelante. */
    #onNext = (): void => {
      this.nextStep();
    };

    /** El botón de guardar. */
    #onSave = (): void => {
      void this.save();
    };

    // ---- the data ------------------------------------------------------------

    /** Arranca: lee la base de datos (y, si no hay, se queda con las propiedades). */
    async #start(): Promise<void> {
      const motor = await this.#openMotor();
      this.#motor = motor;
      if (!motor) {
        this.#applyProperties();
        return;
      }
      await this.#read();
    }

    /** Lee la base de datos: las audiencias y la promoción que se edita. */
    async #read(): Promise<void> {
      const motor = this.#motor;
      if (!motor) {
        this.#applyProperties();
        return;
      }
      this.#loading = true;
      this.solicitarRender();
      let promociones = 0;
      try {
        const [grupos, segmentos, promocionesGuardadas] = await Promise.all([
          motor.listar(ENTITY_GROUPS.plural),
          motor.listar(ENTITY_SEGMENTS.plural),
          motor.listar(ENTITY_PROMOTION.plural),
        ]);
        promociones = promocionesGuardadas.length;
        if (grupos.length || segmentos.length) {
          this.#grupos = grupos.map((fila: Row) => ({ id: String(fila['id'] ?? ''), name: String(fila['nombre'] ?? '') }));
          this.#segmentos = segmentos.map((fila: Row) => ({ id: String(fila['id'] ?? ''), name: String(fila['nombre'] ?? '') }));
          this.#fromDatabase = true;
        }
        const guardada = this.promotion
          ? promocionesGuardadas.find((fila: Row) => String(fila['id'] ?? '') === this.promotion)
          : undefined;
        if (guardada) this.#applyRow(draftOfRow(guardada));
      } catch {
        /* la base no respondió: la pieza se queda con lo que hay */
      }
      this.#loading = false;
      this.solicitarRender();
      this.emit('iswc-promotion-load', { promotions: promociones, id: this.promotion });
    }

    /** Pone en el formulario la promoción que estaba guardada. */
    #applyRow(borrador: PromotionDraft): void {
      this.name = borrador.name;
      this.discountType = borrador.benefit.type;
      this.discountValue = borrador.benefit.value;
      this.#setValor(borrador.benefit.type, borrador.benefit.value);
      this.audienceType = borrador.audience.type;
      this.audienceId = borrador.audience.id;
      this.#audienceName = borrador.audience.name
        || audienceNameOf(borrador.audience.type, borrador.audience.id, this.#grupos, this.#segmentos);
      this.validFrom = borrador.specs.validFrom;
      this.validTo = borrador.specs.validTo;
      this.maxUses = borrador.specs.maxUses;
      this.minAmount = borrador.specs.minAmount;
      this.onePerCustomer = borrador.specs.onePerCustomer;
    }

    /** Se queda con los datos de las propiedades (la semilla). */
    #applyProperties(): void {
      this.#grupos = Array.isArray(this.groups) ? this.groups.map((fila) => ({ id: String(fila?.id ?? ''), name: String(fila?.name ?? '') })) : [];
      this.#segmentos = Array.isArray(this.segments) ? this.segments.map((fila) => ({ id: String(fila?.id ?? ''), name: String(fila?.name ?? '') })) : [];
      this.#loading = false;
      this.solicitarRender();
      this.emit('iswc-promotion-load', { promotions: 0, id: this.promotion });
    }

    /** Abre el motor de DER (si la página no lo trae, la pieza se queda en memoria). */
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

  define(IswcPromotionBuilder);
})();
