// @contexto INDICE.md · src/components/cash/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import { formatoMoneda } from '../forms/utils/money.js';
import type { ShiftPriceOverlap, ShiftPriceRule, ShiftPricesEventos } from './schemas/shift-prices.schemas.js';
import { applyRule, DEFAULT_BASE, normalizeRules, overlappedIds, overlapsOf, ruleMatches } from './utils/shift-prices.js';
import css from 'iswc:css';

/**
 * `<iswc-shift-prices>` — las reglas de precio por turno o franja: las lista, deja aplicar una (y
 * calcula el total que queda) y avisa de las que se solapan.
 *
 * Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`):
 * estados, foco y eventos tipados.
 *
 * Las reglas viven en la base de datos del navegador (motor de DER, por CDN con el SHA pinado); tambien
 * se leen de la propiedad `rules`. La base de datos manda cuando tiene datos.
 *
 *   <iswc-shift-prices base="iswc-demo-precios" amount="50000" shift="T1" time="17:30"></iswc-shift-prices>
 *
 * Attributes
 *   base      la base de datos del navegador de la que se leen las reglas (vacio = solo la propiedad).
 *   rules     las reglas, en JSON (la semilla cuando la base esta vacia).
 *   amount    el importe al que se aplica la regla (0).
 *   currency  el codigo de moneda ISO 4217 ('USD').
 *   decimals  los decimales del importe (0-6; 2).
 *   shift     el turno que se esta cobrando ('' = ninguno).
 *   time      la hora que se esta cobrando ('HH:MM'; '' = ninguna).
 *   applied   el identificador de la regla aplicada ('' = ninguna).
 *
 * Properties
 *   rules       ShiftPriceRule[] — las reglas que se ven.
 *   appliedId   string — el identificador de la regla aplicada.
 *   appliedRule ShiftPriceRule | null — la regla aplicada.
 *   appliedTotal number — el total despues de aplicar la regla.
 *   overlaps    ShiftPriceOverlap[] — los pares de reglas que se solapan.
 *   hasOverlap  boolean — si hay reglas que se solapan.
 *
 * Slots
 *   empty     lo que se pinta cuando no hay reglas.
 *
 * Events
 *   iswc-shift-price-load     detail: { rules, overlaps } — se cargaron las reglas.
 *   iswc-shift-price-apply    detail: { id, name, mode, value, base, total, currency } — se aplico una regla.
 *   iswc-shift-price-remove   detail: { base, total, currency } — se quito la regla aplicada.
 *   iswc-shift-price-overlap  detail: { overlaps } — hay reglas que se solapan.
 *
 * CSS parts: base, titulo, aviso, lista, fila, regla, nombre, ambito, valor, solape, resumen, quitar, vacio
 * Custom states: loading (lee la base de datos), empty (no hay reglas), applied (hay regla aplicada),
 *                overlap (hay reglas que se solapan)
 */
(() => {
  registrarTerminos('es', {
    rulesTitle: 'Reglas de precio',
    noRules: 'No hay reglas de precio',
    baseAmount: 'Importe',
    rule: 'Regla',
    total: 'Total',
    removeRule: 'Quitar la regla',
    noRuleApplied: 'Ninguna regla aplicada',
    ruleApplied: (name: string) => `Regla aplicada: ${name}`,
    overlap: 'Se solapa',
    overlapsWarning: (count: number) => `Hay ${count} reglas que se solapan`,
    noOverlaps: 'Ninguna regla se solapa',
    shiftScope: 'Turno',
    bandScope: 'Franja',
    percentValue: (value: number) => `${value} %`,
    discountValue: (value: number) => `-${value} %`,
    appliesNow: 'Aplica ahora',
    notActive: 'No está vigente',
    chooseRule: (name: string) => `Elegir la regla ${name}`,
    ruleWithValue: (name: string, value: string) => `Regla ${name}: ${value}`,
    shiftOf: (shift: string) => `Turno ${shift}`,
    bandOf: (start: string, end: string) => `Franja de ${start} a ${end}`,
  });

  /** El motor de DER se pide por el alias del import map (`@der/navegador`): la pagina lo resuelve por CDN. */
  const DER_SPECIFIER = '@der/navegador';

  /** La entidad de las reglas de precio (la misma que siembra la pagina de prueba). */
  const ENTIDAD_REGLAS = {
    plural: 'precio_turno',
    singular: 'precio_turno',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        nombre: { type: 'string', length: 80 },
        ambito: { type: 'string', length: 20 },
        turno_id: { type: 'string', length: 40 },
        inicio: { type: 'string', length: 5 },
        fin: { type: 'string', length: 5 },
        modo: { type: 'string', length: 20 },
        valor: { type: 'float' },
        activo: { type: 'int' },
      },
    },
  };

  /** Lo minimo del motor de DER que usa esta pieza (el motor de navegador). */
  type Motor = {
    abrir(): Promise<void>;
    listar(plural: string): Promise<Record<string, unknown>[]>;
  };

  /** Una fila de la base de datos del navegador (una fila viene como un objeto plano). */
  type Fila = Record<string, unknown>;

  class IswcShiftPrices extends IswcReactive {
    static override tag = 'iswc-shift-prices';
    declare static events: ShiftPricesEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** La base de datos del navegador de la que se leen las reglas (vacio = solo la propiedad). */
    @prop({ vacio: true }) accessor base = DEFAULT_BASE;

    /** Las reglas (la semilla cuando la base esta vacia). */
    @prop({ type: 'json', reflect: false }) accessor rules: Partial<ShiftPriceRule>[] = [];

    /** El importe al que se aplica la regla. */
    @prop({ type: 'num' }) accessor amount = 0;

    /** La moneda (codigo ISO 4217). */
    @prop() accessor currency = 'USD';

    /** Los decimales del importe (0-6). */
    @prop({ type: 'num' }) accessor decimals = 2;

    /** El turno que se esta cobrando (vacio = ninguno). */
    @prop() accessor shift = '';

    /** La hora que se esta cobrando ('HH:MM'; vacia = ninguna). */
    @prop() accessor time = '';

    /** El identificador de la regla aplicada (el atributo refleja el que hay). */
    @prop() accessor applied = '';

    /** Las reglas que se ven (las que estan en memoria). */
    #model: ShiftPriceRule[] = [];

    /** Si las reglas vinieron de la base de datos (entonces la base manda sobre la semilla). */
    #fromBase = false;

    /** El motor de la base de datos del navegador. */
    #motor: Motor | null = null;

    /** Si la pieza esta leyendo la base de datos. */
    #loading = false;

    /** El identificador de la regla aplicada (la que esta puesta ahora mismo). */
    #appliedId = '';

    /** Lo que anuncia la region `aria-live`. */
    #avisoTexto = '';

    override onConnected(): void {
      this.estado('loading', true);
      void this.#start();
    }

    override onDisconnected(): void {
      this.#motor = null;
    }

    override actualizado(): void {
      this.estado('loading', this.#loading);
      this.estado('empty', this.#model.length === 0);
      this.estado('applied', !!this.appliedRule);
      this.estado('overlap', this.hasOverlap);
    }

    /** Las reglas que llegan en la propiedad: si la base ya tiene, manda la base. */
    @watch('rules')
    onRulesChanged(): void {
      if (this.#fromBase) return;
      this.#model = normalizeRules(this.rules);
      this.solicitarRender();
    }

    /** El turno o la hora cambian: las reglas que aplican y los solapes tambien. */
    @watch('shift')
    onShiftChanged(): void {
      this.solicitarRender();
    }

    @watch('time')
    onTimeChanged(): void {
      this.solicitarRender();
    }

    /** El importe cambia: el total de la regla aplicada cambia con el. */
    @watch('amount')
    onAmountChanged(): void {
      this.solicitarRender();
    }

    /** La regla aplicada la elige el consumidor (el atributo `applied`). */
    @watch('applied')
    onAppliedChanged(): void {
      if (this.applied === this.#appliedId) return;
      if (!this.ruleById(this.applied)) return;
      this.#appliedId = this.applied;
      this.solicitarRender();
    }

    // ---- API publica --------------------------------------------------------

    /** Las reglas que se ven (una copia: quien la lee no toca el modelo). */
    get ruleList(): ShiftPriceRule[] {
      return this.#model.map((regla) => ({ ...regla }));
    }

    /** El identificador de la regla aplicada (o '' si no hay ninguna). */
    get appliedId(): string {
      return this.#appliedId;
    }

    /** La regla aplicada (o `null`). */
    get appliedRule(): ShiftPriceRule | null {
      return this.ruleById(this.#appliedId);
    }

    /** El total despues de aplicar la regla (el importe si no hay ninguna). */
    get appliedTotal(): number {
      const regla = this.appliedRule;
      if (!regla) return this.amount;
      return applyRule(regla, this.amount, this.decimals);
    }

    /** Los pares de reglas que se solapan. */
    get overlaps(): ShiftPriceOverlap[] {
      return overlapsOf(this.#model, { shift: this.shift, time: this.time });
    }

    /** `true` cuando hay reglas que se solapan. */
    get hasOverlap(): boolean {
      return this.overlaps.length > 0;
    }

    /** Las reglas que aplican al turno y a la hora que se estan cobrando. */
    rulesFor(shift = this.shift, time = this.time): ShiftPriceRule[] {
      return this.#model.filter((regla) => ruleMatches(regla, shift, time));
    }

    /** Aplica una regla (si esta vigente): deja el total calculado y avisa. */
    apply(id: string): void {
      const regla = this.ruleById(id);
      if (!regla) return;
      if (regla.active === false) return;
      this.#appliedId = regla.id;
      this.applied = regla.id;
      this.#avisoTexto = this.t('ruleApplied', regla.name);
      this.solicitarRender();
      this.emit('iswc-shift-price-apply', {
        id: regla.id,
        name: regla.name,
        mode: regla.mode,
        value: regla.value,
        base: this.amount,
        total: this.appliedTotal,
        currency: this.currency,
      });
    }

    /** Quita la regla aplicada. */
    removeRule(): void {
      this.#appliedId = '';
      this.applied = '';
      this.#avisoTexto = this.t('noRuleApplied');
      this.solicitarRender();
      this.emit('iswc-shift-price-remove', { base: this.amount, total: this.amount, currency: this.currency });
    }

    // ---- vista --------------------------------------------------------------

    override render(): Resultado | null {
      const solapes = this.overlaps;
      const idsSolapados = overlappedIds(solapes);
      const aplicadas = this.rulesFor();
      const aplicada = this.appliedRule;
      return html`
        <div class="base" part="base">
          <div class="cabecera">
            <h3 class="titulo" part="titulo">${this.t('rulesTitle')}</h3>
            <p class="aviso" part="aviso" role="status" aria-live="polite">${this.#avisoTexto || this.t('noOverlaps')}</p>
          </div>
          <ul class="lista" part="lista">
            ${repetir(this.#model, (regla: ShiftPriceRule) => regla.id, (regla: ShiftPriceRule) =>
              this.#filaTemplate(regla, idsSolapados.has(regla.id), aplicadas.some((otra) => otra.id === regla.id)))}
          </ul>
          <p class="vacio" part="vacio" ?hidden=${this.#model.length > 0}>
            <slot name="empty">${this.t('noRules')}</slot>
          </p>
          <dl class="resumen" part="resumen">
            <div class="fila-resumen">
              <dt>${this.t('baseAmount')}</dt>
              <dd data-base=${this.amount}>${this.#money(this.amount)}</dd>
            </div>
            <div class="fila-resumen">
              <dt>${this.t('rule')}</dt>
              <dd data-rule=${aplicada?.id ?? ''}>${aplicada ? aplicada.name : this.t('noRuleApplied')}</dd>
            </div>
            <div class="fila-resumen total">
              <dt>${this.t('total')}</dt>
              <dd data-total=${this.appliedTotal}>${this.#money(this.appliedTotal)}</dd>
            </div>
          </dl>
          <button class="quitar" part="quitar" type="button" ?disabled=${!aplicada} @click=${(): void => this.removeRule()}>
            ${this.t('removeRule')}
          </button>
        </div>`;
    }

    // ---- privado ------------------------------------------------------------

    /** Una regla de la lista (su nombre, su ambito, su valor y el aviso de solape). */
    #filaTemplate(regla: ShiftPriceRule, solapada: boolean, aplica: boolean): Resultado {
      const aplicada = this.#appliedId === regla.id;
      const valor = this.#valorDe(regla);
      return html`
        <li class="fila" part="fila" data-id=${regla.id}>
          <button
            class="regla"
            part="regla"
            type="button"
            aria-pressed=${aplicada ? 'true' : 'false'}
            aria-label=${this.t('ruleWithValue', regla.name, valor)}
            @click=${(): void => this.apply(regla.id)}
          >
            <span class="nombre" part="nombre">${regla.name}</span>
            <span class="ambito" part="ambito">${this.#ambitoDe(regla)}</span>
            <span class="valor" part="valor">${valor}</span>
            ${regla.active === false ? html`<span class="estado" part="estado">${this.t('notActive')}</span>` : ''}
            ${aplica ? html`<span class="estado" part="estado">${this.t('appliesNow')}</span>` : ''}
            ${solapada ? html`<span class="solape" part="solape">${this.t('overlap')}</span>` : ''}
          </button>
        </li>`;
    }

    /** La regla con ese identificador (o `null`). */
    ruleById(id: string): ShiftPriceRule | null {
      const limpio = String(id ?? '').trim();
      if (!limpio) return null;
      return this.#model.find((regla) => regla.id === limpio) ?? null;
    }

    /** La ambito de la regla (el turno o la franja). */
    #ambitoDe(regla: ShiftPriceRule): string {
      if (regla.scope === 'band') return this.t('bandOf', regla.start, regla.end);
      if (!regla.shift) return this.t('shiftScope');
      return this.t('shiftOf', regla.shift);
    }

    /** El valor de la regla (el porcentaje o el precio fijo con su moneda). */
    #valorDe(regla: ShiftPriceRule): string {
      if (regla.mode === 'price') return this.#money(regla.value);
      return this.t('discountValue', regla.value);
    }

    /** El importe con su moneda. */
    #money(value: number): string {
      return formatoMoneda(value, this.currency, this.locale, this.decimals);
    }

    // ---- los datos ----------------------------------------------------------

    /** Arranca: lee las reglas de la base de datos y, si no hay, se queda con la propiedad. */
    async #start(): Promise<void> {
      const motor = await this.#openMotor();
      this.#motor = motor;
      if (!motor) {
        this.#applyProperty();
        return;
      }
      await this.#read();
    }

    /** Lee las reglas de la base de datos. */
    async #read(): Promise<void> {
      const motor = this.#motor;
      if (!motor) {
        this.#applyProperty();
        return;
      }
      this.#loading = true;
      this.solicitarRender();
      try {
        const filas = await motor.listar(ENTIDAD_REGLAS.plural);
        if (filas.length) {
          this.#model = normalizeRules(filas.map((fila) => this.#reglaDe(fila)));
          this.#fromBase = true;
        }
      } catch {
        /* la base no se pudo leer: se queda con la propiedad */
      }
      this.#loading = false;
      this.solicitarRender();
      this.#avisoSolapes();
    }

    /** Se queda con las reglas de la propiedad (la semilla). */
    #applyProperty(): void {
      this.#model = normalizeRules(this.rules);
      this.#loading = false;
      this.solicitarRender();
      this.#avisoSolapes();
    }

    /** Avisa de los solapes (una vez, cuando las reglas ya estan). */
    #avisoSolapes(): void {
      const solapes = this.overlaps;
      this.emit('iswc-shift-price-load', { rules: this.#model.length, overlaps: solapes.length });
      if (!solapes.length) return;
      this.#avisoTexto = this.t('overlapsWarning', overlappedIds(solapes).size);
      this.emit('iswc-shift-price-overlap', { overlaps: solapes.length });
    }

    /** Abre el motor de DER (si la pagina no lo trae, se queda con la propiedad). */
    async #openMotor(): Promise<Motor | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(DER_SPECIFIER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTIDAD_REGLAS] });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }

    /** Una regla de una fila de la base de datos. */
    #reglaDe(fila: Fila): Partial<ShiftPriceRule> {
      const ambito = String(fila['ambito'] ?? '').trim().toLowerCase();
      const modo = String(fila['modo'] ?? '').trim().toLowerCase();
      return {
        id: String(fila['id'] ?? ''),
        name: String(fila['nombre'] ?? ''),
        scope: ambito === 'franja' || ambito === 'band' ? 'band' : 'shift',
        shift: String(fila['turno_id'] ?? ''),
        start: String(fila['inicio'] ?? ''),
        end: String(fila['fin'] ?? ''),
        mode: modo === 'precio' || modo === 'price' ? 'price' : 'discount',
        value: Number(fila['valor'] ?? 0),
        active: Number(fila['activo'] ?? 1) !== 0,
      };
    }
  }

  define(IswcShiftPrices);
})();
