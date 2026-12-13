// @contexto INDICE.md · src/components/forms/README.md
import { define, emit } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import type { Extra, ModifierPickerEvents, ModifierSummary, SelectedExtra } from './schemas/modifier-picker.schemas.js';
import { limits, normalizeExtras, summarize, toggleExtra } from './utils/modifier.js';
import { formatoMoneda } from './utils/money.js';
import css from 'iswc:css';

/**
 * <iswc-modifier-picker> — los extras (los modificadores) de un producto: los lista con su precio, deja
 * elegir entre un mínimo y un máximo, admite una nota por ítem y suma el precio de los extras al del producto.
 *
 * Los extras y la selección viven en la base de datos del navegador (motor de DER, por CDN con el SHA pinado):
 * el catálogo se lee de ahí y lo elegido (con su nota) se guarda en ella, para que la selección siga puesta
 * al recargar. Si la base está vacía, se siembran con los que llegan en la prop `extras`.
 *
 *   <iswc-modifier-picker base="pedido-42" product="bisty" product-price="25000" min="1" max="2" currency="COP"></iswc-modifier-picker>
 *
 * Atributos <iswc-modifier-picker>
 *   base          nombre de la base DER donde se guarda (por defecto 'iswc-modifier-picker').
 *   product       la clave del producto (la línea de la que son los extras; por defecto 'default').
 *   product-price el precio del producto (lo que suman los extras; por defecto 0).
 *   currency      código de moneda ISO 4217 (por defecto 'USD').
 *   decimals      decimales del importe (0-6, por defecto 2).
 *   min           el mínimo de extras a elegir (por defecto 0).
 *   max           el máximo de extras a elegir (0 = sin máximo; por defecto 0).
 *   extras        los extras (la semilla cuando la base está vacía).
 *
 * Propiedades <iswc-modifier-picker>
 *   extraList       los extras (los que se ven en la lista).
 *   selectedExtras  los extras elegidos (con su nota).
 *   extraTotal      lo que suman los extras elegidos.
 *   total           el precio del producto con los extras sumados.
 *   selectionValid  `true` cuando la selección cumple el mínimo.
 *
 * Eventos
 *   iswc-modifier-change  detail: { selected, count, min, max, extraTotal, total, productPrice, currency, valid }.
 *   iswc-modifier-apply   detail: el mismo resumen (se pulsó «Confirmar los extras»).
 *
 * CSS Parts
 *   iswc-modifier-picker: ::part(base) ::part(list) ::part(extra) ::part(pick) ::part(name) ::part(price)
 *                          ::part(note) ::part(summary) ::part(total) ::part(status) ::part(apply) ::part(empty)
 */

registrarTerminos('es', {
  extrasTitle: 'Extras del producto',
  noExtras: 'No hay extras disponibles',
  productPrice: 'Producto',
  extrasTotal: 'Extras',
  total: 'Total',
  applyExtras: 'Confirmar los extras',
  minRequired: (min: number) => `Elige al menos ${min} ${min === 1 ? 'extra' : 'extras'}`,
  maxReached: (max: number) => `Llegaste al máximo (${max} ${max === 1 ? 'extra' : 'extras'})`,
  chosen: (count: number) => `${count} ${count === 1 ? 'extra elegido' : 'extras elegidos'}`,
  noteLabel: (name: string) => `Nota para ${name}`,
  notePlaceholder: 'Nota (opcional)',
  unavailable: 'No disponible',
  freeExtra: 'Gratis',
  appliedExtras: 'Extras confirmados',
});

/** El motor de DER se pide por el alias del import map (`@der/navegador`): la pagina lo resuelve por CDN. */
const DER_SPECIFIER = '@der/navegador';

/** La entidad de los extras (el catálogo: lo que la persona puede elegir). */
const ENTITY_EXTRAS = {
  plural: 'extras',
  singular: 'extra',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      name: { type: 'string', length: 80 },
      price: { type: 'float' },
      available: { type: 'int' },
    },
  },
};

/** La entidad de la selección (qué extra está elegido y su nota, por producto). */
const ENTITY_SELECTION = {
  plural: 'extraSelections',
  singular: 'extraSelection',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 120 },
      extraId: { type: 'string', length: 40 },
      product: { type: 'string', length: 60 },
      selected: { type: 'int' },
      note: { type: 'string', length: 200 },
    },
  },
};

/** Lo mínimo del motor de DER que usa esta pieza (el motor de navegador). */
type Motor = {
  abrir(): Promise<void>;
  listar(plural: string): Promise<Record<string, unknown>[]>;
  insertar(plural: string, fila: Record<string, unknown>): Promise<Record<string, unknown>>;
  actualizar(plural: string, id: string, cambios: Record<string, unknown>): Promise<Record<string, unknown> | null>;
};

/** Lo que se guarda de cada extra tocado (si está elegido y su nota). */
type EstadoExtra = { selected: boolean; note: string };

class IswcModifierPicker extends IswcReactive {
  static override tag = 'iswc-modifier-picker';
  declare static events: ModifierPickerEvents;
  static override css = css;

  /** La base de datos (el namespace del motor de DER). */
  @prop() accessor base = 'iswc-modifier-picker';

  /** La clave del producto (la línea de la que son los extras). */
  @prop() accessor product = 'default';

  /** El precio del producto (lo que suman los extras). */
  @prop({ type: 'num' }) accessor productPrice = 0;

  /** La moneda (código ISO 4217). */
  @prop() accessor currency = 'USD';

  /** Los decimales del importe (0-6). */
  @prop({ type: 'num' }) accessor decimals = 2;

  /** El mínimo de extras a elegir. */
  @prop({ type: 'num' }) accessor min = 0;

  /** El máximo de extras a elegir (0 = sin máximo). */
  @prop({ type: 'num' }) accessor max = 0;

  /** Los extras (la semilla cuando la base está vacía). */
  @prop({ type: 'json' }) accessor extras: Extra[] = [];

  /** El catálogo de extras en memoria. */
  #extras: Extra[] = [];

  /** Lo elegido por extra (solo los extras tocados). */
  #estado = new Map<string, EstadoExtra>();

  /** Si el catálogo vino de la base de datos (entonces la base manda sobre la semilla). */
  #fromBase = false;

  #motor: Motor | null = null;

  override onConnected(): void {
    void this.#start();
  }

  override onDisconnected(): void {
    this.#motor = null;
  }

  /** Los estados CSS que dependen de la lista y de la selección. */
  override actualizado(): void {
    const resumen = this.#resumen();
    this.estado('vacio', this.#extras.length === 0);
    this.estado('completo', resumen.valid);
    this.estado('maximo', this.max > 0 && resumen.count >= this.max);
  }

  /** Los extras que llegan en la prop: si la base ya tiene, manda la base. */
  @watch('extras') onExtrasChanged(): void {
    if (this.#fromBase) return;
    this.#extras = normalizeExtras(this.extras);
    this.solicitarRender();
  }

  /** El producto cambia: se recarga su selección (la de otro producto no vale). */
  @watch('product') onProductChanged(): void {
    void this.#loadSelection();
    this.solicitarRender();
  }

  // ---- API pública ------------------------------------------------------

  /** Los extras (los que se ven en la lista). */
  get extraList(): Extra[] {
    return this.#extras.map((extra) => ({ ...extra }));
  }

  /** Los extras elegidos (con su nota). */
  get selectedExtras(): SelectedExtra[] {
    return this.#seleccionados().map((item) => ({ ...item }));
  }

  /** Lo que suman los extras elegidos. */
  get extraTotal(): number {
    return this.#resumen().extraTotal;
  }

  /** El precio del producto con los extras sumados. */
  get total(): number {
    return this.#resumen().total;
  }

  /** `true` cuando la selección cumple el mínimo. */
  get selectionValid(): boolean {
    return this.#resumen().valid;
  }

  /** Elige un extra (o lo quita si ya estaba). */
  toggle(id: string): void {
    const extra = this.#extras.find((item) => item.id === id);
    if (!extra) return;
    const resultado = toggleExtra(this.#seleccionados(), extra, this.max);
    if (!resultado.changed) return;
    const previo = this.#estado.get(id);
    const elegido = resultado.selected.some((item) => item.id === id);
    this.#estado.set(id, { selected: elegido, note: previo?.note ?? '' });
    void this.#saveSelection();
    this.solicitarRender();
    this.#emitir('iswc-modifier-change');
  }

  /** La nota de un extra elegido (lo que la persona escribe para ese ítem). */
  setExtraNote(id: string, note: string): void {
    const previo = this.#estado.get(id);
    this.#estado.set(id, { selected: previo?.selected ?? false, note: String(note ?? '') });
    void this.#saveSelection();
    this.#emitir('iswc-modifier-change');
  }

  /** Confirma los extras (solo si la selección cumple el mínimo) y avisa. */
  apply(): void {
    const resumen = this.#resumen();
    if (!resumen.valid) return;
    this.#emitir('iswc-modifier-apply');
  }

  override render(): Resultado | null {
    const resumen = this.#resumen();
    return html`
      <div class="base" part="base">
        ${this.#extras.length === 0 ? html`<p class="empty" part="empty">${this.t('noExtras')}</p>` : html`
          <ul class="list" part="list" aria-label=${this.t('extrasTitle')}>
            ${repetir(this.#extras, (extra) => extra.id, (extra) => this.#extraHtml(extra, resumen))}
          </ul>`}
        <dl class="summary" part="summary">
          <div class="row">
            <dt>${this.t('productPrice')}</dt>
            <dd data-product-price=${resumen.productPrice}>${this.#money(resumen.productPrice)}</dd>
          </div>
          <div class="row">
            <dt>${this.t('extrasTotal')}</dt>
            <dd data-extra-total=${resumen.extraTotal}>${this.#money(resumen.extraTotal)}</dd>
          </div>
          <div class="row total" part="total">
            <dt>${this.t('total')}</dt>
            <dd data-total=${resumen.total}>${this.#money(resumen.total)}</dd>
          </div>
        </dl>
        <p class="status" part="status" role="status" aria-live="polite">${this.#statusText(resumen)}</p>
        <button
          class="apply"
          part="apply"
          type="button"
          ?disabled=${!resumen.valid}
          @click=${() => this.apply()}
        >${this.t('applyExtras')}</button>
      </div>
    `;
  }

  // ---- la lista ---------------------------------------------------------

  /** Un extra de la lista: la casilla, su precio y (si está elegido) su nota. */
  #extraHtml(extra: Extra, resumen: ModifierSummary): Resultado {
    const elegido = resumen.selected.some((item) => item.id === extra.id);
    const nota = this.#estado.get(extra.id)?.note ?? '';
    const noDisponible = extra.available === false;
    return html`
      <li class="extra" part="extra" data-id=${extra.id}>
        <label class="pick" part="pick">
          <input
            class="check"
            part="check"
            type="checkbox"
            data-id=${extra.id}
            .checked=${elegido}
            ?disabled=${noDisponible}
            @change=${(event: Event) => this.#onChange(extra.id, event)}
          />
          <span class="name" part="name">${extra.name}</span>
          <span class="price" part="price">${this.#priceOf(extra)}</span>
          ${noDisponible ? html`<span class="unavailable" part="unavailable">${this.t('unavailable')}</span>` : null}
        </label>
        ${elegido ? html`
          <input
            class="note"
            part="note"
            type="text"
            data-id=${extra.id}
            .value=${nota}
            aria-label=${this.t('noteLabel', extra.name)}
            placeholder=${this.t('notePlaceholder')}
            @input=${(event: Event) => this.setExtraNote(extra.id, (event.target as HTMLInputElement).value)}
          />` : null}
      </li>
    `;
  }

  /** El cambio de la casilla: elige o quita el extra (y avisa). */
  #onChange(id: string, event: Event): void {
    const entrada = event.target as HTMLInputElement;
    const extra = this.#extras.find((item) => item.id === id);
    if (!extra) return;
    const resultado = toggleExtra(this.#seleccionados(), extra, this.max);
    if (!resultado.changed) {
      // No se pudo elegir (el máximo está lleno o el extra no está disponible): la casilla vuelve a su estado.
      entrada.checked = false;
      this.solicitarRender();
      return;
    }
    const previo = this.#estado.get(id);
    const elegido = resultado.selected.some((item) => item.id === id);
    this.#estado.set(id, { selected: elegido, note: previo?.note ?? '' });
    void this.#saveSelection();
    this.solicitarRender();
    this.#emitir('iswc-modifier-change');
  }

  /** La línea que se anuncia (el mínimo, el máximo o cuántos extras hay elegidos). */
  #statusText(resumen: ModifierSummary): string {
    const estado = limits(resumen.count, this.min, this.max);
    if (estado.reason === 'min') return this.t('minRequired', resumen.min);
    if (this.max > 0 && resumen.count >= this.max) return this.t('maxReached', resumen.max);
    return this.t('chosen', resumen.count);
  }

  /** El precio del extra (con su moneda; los que no cuestan nada son «Gratis»). */
  #priceOf(extra: Extra): string {
    if (!extra.price) return this.t('freeExtra');
    return `+ ${this.#money(extra.price)}`;
  }

  /** El importe con su moneda. */
  #money(value: number): string {
    return formatoMoneda(value, this.currency, this.locale, this.decimals);
  }

  /** El resumen de la selección. */
  #resumen(): ModifierSummary {
    return summarize(this.#seleccionados(), this.productPrice, this.min, this.max, this.decimals, this.currency);
  }

  /** Avisa del resumen (el evento). */
  #emitir(tipo: 'iswc-modifier-change' | 'iswc-modifier-apply'): void {
    emit(this, tipo, this.#resumen());
  }

  // ---- los datos --------------------------------------------------------

  /** Los extras elegidos (con su nota). */
  #seleccionados(): SelectedExtra[] {
    const out: SelectedExtra[] = [];
    for (const extra of this.#extras) {
      const estado = this.#estado.get(extra.id);
      if (!estado?.selected) continue;
      out.push({ id: extra.id, name: extra.name, price: extra.price, note: estado.note });
    }
    return out;
  }

  /** Arranca: lee el catálogo de extras y su selección; si no hay catálogo, siembra el de la prop. */
  async #start(): Promise<void> {
    const motor = await this.#openMotor();
    this.#motor = motor;
    const guardados = motor ? await motor.listar(ENTITY_EXTRAS.plural) : [];
    if (guardados.length) {
      this.#extras = guardados.map((fila) => this.#extraOf(fila));
      this.#fromBase = true;
    } else {
      this.#extras = normalizeExtras(this.extras);
      await this.#saveExtras();
    }
    await this.#loadSelection();
    this.solicitarRender();
  }

  async #openMotor(): Promise<Motor | null> {
    try {
      const mod = (await import(DER_SPECIFIER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
      if (typeof mod.crearMotorNavegador !== 'function') return null;
      const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTITY_EXTRAS, ENTITY_SELECTION] });
      await motor.abrir();
      return motor;
    } catch {
      return null;
    }
  }

  /** Un extra tal como está en la base de datos. */
  #extraOf(fila: Record<string, unknown>): Extra {
    const price = Number(fila['price']);
    return {
      id: String(fila['id'] ?? ''),
      name: String(fila['name'] ?? fila['id'] ?? ''),
      price: Number.isFinite(price) ? Math.max(0, price) : 0,
      available: Number(fila['available'] ?? 1) !== 0,
    };
  }

  /** Siembra el catálogo de extras. */
  async #saveExtras(): Promise<void> {
    if (!this.#motor) return;
    for (const extra of this.#extras) {
      const fila = {
        id: extra.id,
        name: extra.name,
        price: extra.price,
        available: extra.available === false ? 0 : 1,
      };
      try {
        const guardado = await this.#motor.actualizar(ENTITY_EXTRAS.plural, extra.id, fila);
        if (!guardado) await this.#motor.insertar(ENTITY_EXTRAS.plural, fila);
      } catch {
        /* the engine may be closed: the state stays in memory */
      }
    }
  }

  /** Lee la selección de este producto de la base de datos. */
  async #loadSelection(): Promise<void> {
    const filas = this.#motor ? await this.#motor.listar(ENTITY_SELECTION.plural) : [];
    this.#estado.clear();
    for (const fila of filas) {
      if (String(fila['product'] ?? '') !== this.product) continue;
      const extraId = String(fila['extraId'] ?? '');
      if (!extraId) continue;
      this.#estado.set(extraId, {
        selected: Number(fila['selected'] ?? 0) !== 0,
        note: String(fila['note'] ?? ''),
      });
    }
  }

  /** Guarda la selección (qué extra está elegido y su nota). */
  async #saveSelection(): Promise<void> {
    if (!this.#motor) return;
    for (const [extraId, estado] of this.#estado) {
      const id = `${this.product}::${extraId}`;
      const fila = {
        id,
        extraId,
        product: this.product,
        selected: estado.selected ? 1 : 0,
        note: estado.note,
      };
      try {
        const guardado = await this.#motor.actualizar(ENTITY_SELECTION.plural, id, fila);
        if (!guardado) await this.#motor.insertar(ENTITY_SELECTION.plural, fila);
      } catch {
        /* the engine may be closed: the state stays in memory */
      }
    }
  }
}

define(IswcModifierPicker, 'IswcModifierPicker');
