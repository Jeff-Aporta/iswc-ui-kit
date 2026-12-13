// @contexto INDICE.md · src/components/forms/README.md
import { define, emit } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import type { Discount, DiscountControlEvents } from './schemas/discount-control.schemas.js';
import { evaluateDiscounts, normalizeDiscounts, totalWithDiscount } from './utils/discount.js';
import { formatoMoneda } from './utils/money.js';
import css from 'iswc:css';

/**
 * <iswc-discount-control> — los descuentos y las promociones que aplican a un importe: los lista, deja
 * aplicar uno y calcula el importe del descuento y el total que queda.
 *
 * Los descuentos viven en la base de datos del navegador (motor de DER, por CDN con el SHA pinado): la
 * lista se lee de ahí y el descuento aplicado se guarda en ella, para que la promoción siga puesta al
 * recargar. Si la base está vacía, se siembran con los que llegan en la prop `discounts`.
 *
 *   <iswc-discount-control base="pedido-42" amount="125000" currency="COP"></iswc-discount-control>
 *
 * Atributos <iswc-discount-control>
 *   base      nombre de la base DER donde se guarda (por defecto 'iswc-discount-control').
 *   amount    el importe base al que se aplica el descuento (por defecto 0).
 *   currency  código de moneda ISO 4217 (por defecto 'USD').
 *   decimals  decimales del importe (0-6, por defecto 2).
 *   applied   el id del descuento aplicado (por defecto ninguno).
 *
 * Propiedades <iswc-discount-control>
 *   discounts       los descuentos (la semilla cuando la base está vacía).
 *   appliedId       el id del descuento aplicado (o '' si no hay ninguno).
 *   discountAmount  lo que descuenta el descuento aplicado (0 si no hay ninguno).
 *   total           el total después del descuento.
 *
 * Eventos
 *   iswc-discount-apply   detail: { id, name, type, value, amount, discount, total, currency } — se aplicó uno.
 *   iswc-discount-remove  detail: { amount, discount, total, currency } — se quitó el descuento.
 *
 * CSS Parts
 *   iswc-discount-control: ::part(base) ::part(list) ::part(discount) ::part(name) ::part(value)
 *                           ::part(reason) ::part(summary) ::part(remove) ::part(status)
 */

registrarTerminos('es', {
  discountsTitle: 'Descuentos y promociones',
  noDiscounts: 'No hay descuentos ni promociones disponibles',
  baseAmount: 'Importe',
  discount: 'Descuento',
  total: 'Total',
  removeDiscount: 'Quitar el descuento',
  noDiscountApplied: 'Ningún descuento aplicado',
  discountApplied: (name: string) => `Descuento aplicado: ${name}`,
  notActive: 'No está vigente',
  missingAmount: (amount: string) => `Faltan ${amount} para aplicarlo`,
  applicable: 'aplicable',
  percentValue: (value: number) => `${value} %`,
});

/** El motor de DER se pide por el alias del import map (`@der/navegador`): la pagina lo resuelve por CDN. */
const DER_SPECIFIER = '@der/navegador';

/** La entidad de los descuentos (la misma que siembra la pagina de prueba). */
const ENTITY_DISCOUNTS = {
  plural: 'discounts',
  singular: 'discount',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      name: { type: 'string', length: 80 },
      type: { type: 'string', length: 20 },
      value: { type: 'float' },
      minAmount: { type: 'float' },
      active: { type: 'int' },
      applied: { type: 'int' },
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

class IswcDiscountControl extends IswcReactive {
  static override tag = 'iswc-discount-control';
  declare static events: DiscountControlEvents;
  static override css = css;

  /** La base de datos (el namespace del motor de DER). */
  @prop() accessor base = 'iswc-discount-control';

  /** Los descuentos (la semilla cuando la base está vacía). */
  @prop({ type: 'json' }) accessor discounts: Discount[] = [];

  /** El importe base (el consumo al que se le aplica el descuento). */
  @prop({ type: 'num' }) accessor amount = 0;

  /** La moneda (código ISO 4217). */
  @prop() accessor currency = 'USD';

  /** Los decimales del importe (0-6). */
  @prop({ type: 'num' }) accessor decimals = 2;

  /** El id del descuento aplicado (el atributo refleja el que hay). */
  @prop() accessor applied = '';

  /** El modelo en memoria (los descuentos y cuál está aplicado). */
  #model: Discount[] = [];

  /** Si el modelo vino de la base de datos (entonces la base manda sobre la semilla). */
  #fromBase = false;

  #motor: Motor | null = null;

  /** El id del descuento aplicado (el que está puesto ahora mismo). */
  #appliedId = '';

  override onConnected(): void {
    void this.#start();
  }

  override onDisconnected(): void {
    this.#motor = null;
  }

  /** Los estados CSS que dependen del descuento aplicado y de la lista. */
  override actualizado(): void {
    this.estado('aplicado', this.#appliedId !== '');
    this.estado('vacio', this.#model.length === 0);
  }

  /** Los descuentos que llegan en la prop: si la base ya tiene, manda la base. */
  @watch('discounts') onDiscountsChanged(): void {
    if (this.#fromBase) return;
    this.#model = normalizeDiscounts(this.discounts);
    this.solicitarRender();
  }

  /** El descuento aplicado por el consumidor (el atributo `applied`). */
  @watch('applied') onAppliedChanged(): void {
    if (this.applied === this.#appliedId) return;
    const evaluated = this.#evaluated().find((e) => e.discount.id === this.applied);
    if (!evaluated?.applicable) return;
    this.#appliedId = this.applied;
    void this.#save();
    this.solicitarRender();
  }

  // ---- API pública ------------------------------------------------------

  /** El id del descuento aplicado (o '' si no hay ninguno). */
  get appliedId(): string {
    return this.#appliedId;
  }

  /** Los descuentos (los que se ven en la lista). */
  get discountList(): Discount[] {
    return this.#model.map((d) => ({ ...d }));
  }

  /** Lo que descuenta el descuento aplicado (0 si no hay ninguno o no es aplicable). */
  get discountAmount(): number {
    const applied = this.#evaluated().find((e) => e.discount.id === this.#appliedId);
    return applied?.applicable ? applied.amount : 0;
  }

  /** El total después del descuento. */
  get total(): number {
    return totalWithDiscount(this.amount, this.discountAmount, this.decimals);
  }

  /** Aplica un descuento (si es aplicable). */
  async apply(id: string): Promise<void> {
    const evaluated = this.#evaluated().find((e) => e.discount.id === id);
    if (!evaluated?.applicable) return;
    this.#appliedId = id;
    this.applied = id;
    await this.#save();
    this.solicitarRender();
    emit(this, 'iswc-discount-apply', {
      id,
      name: evaluated.discount.name,
      type: evaluated.discount.type,
      value: evaluated.discount.value,
      amount: this.amount,
      discount: evaluated.amount,
      total: totalWithDiscount(this.amount, evaluated.amount, this.decimals),
      currency: this.currency,
    });
  }

  /** Quita el descuento aplicado. */
  async removeDiscount(): Promise<void> {
    this.#appliedId = '';
    this.applied = '';
    await this.#save();
    this.solicitarRender();
    emit(this, 'iswc-discount-remove', {
      amount: this.amount,
      discount: 0,
      total: this.amount,
      currency: this.currency,
    });
  }

  override render(): Resultado | null {
    const evaluated = this.#evaluated();
    const applied = evaluated.find((e) => e.discount.id === this.#appliedId && e.applicable) ?? null;
    const discount = applied?.amount ?? 0;
    const total = totalWithDiscount(this.amount, discount, this.decimals);
    return html`
      <div class="base" part="base">
        ${this.#model.length === 0 ? html`<p class="empty" part="empty">${this.t('noDiscounts')}</p>` : html`
          <div class="list" part="list" role="radiogroup" aria-label=${this.t('discountsTitle')}>
            ${repetir(evaluated, (e) => e.discount.id, (e) => html`
              <button
                class="discount"
                part="discount"
                type="button"
                role="radio"
                data-id=${e.discount.id}
                aria-checked=${e.discount.id === this.#appliedId && e.applicable ? 'true' : 'false'}
                ?disabled=${!e.applicable}
                aria-label=${this.#ariaOf(e.discount, e.applicable, e.reason)}
                @click=${() => this.apply(e.discount.id)}
              >
                <span class="name" part="name">${e.discount.name}</span>
                <span class="value" part="value">${this.#valueOf(e.discount)}</span>
                ${e.applicable ? null : html`<span class="reason" part="reason">${this.#reasonOf(e.reason, e.discount)}</span>`}
              </button>`)}
          </div>`}
        <dl class="summary" part="summary">
          <div class="row">
            <dt>${this.t('baseAmount')}</dt>
            <dd data-amount=${this.amount}>${this.#money(this.amount)}</dd>
          </div>
          <div class="row">
            <dt>${this.t('discount')}</dt>
            <dd data-discount=${discount}>${this.#money(discount)}</dd>
          </div>
          <div class="row total">
            <dt>${this.t('total')}</dt>
            <dd data-total=${total}>${this.#money(total)}</dd>
          </div>
        </dl>
        <button
          class="remove"
          part="remove"
          type="button"
          ?disabled=${!applied}
          @click=${() => this.removeDiscount()}
        >${this.t('removeDiscount')}</button>
        <p class="status" part="status" role="status" aria-live="polite">${applied
          ? this.t('discountApplied', applied.discount.name)
          : this.t('noDiscountApplied')}</p>
      </div>
    `;
  }

  // ---- los datos --------------------------------------------------------

  /** Arranca: lee los descuentos de la base de datos y, si no hay, siembra los que llegan en la prop. */
  async #start(): Promise<void> {
    const motor = await this.#openMotor();
    this.#motor = motor;
    const stored = motor ? await motor.listar(ENTITY_DISCOUNTS.plural) : [];
    if (stored.length) {
      const rows = stored.map((row) => ({ discount: this.#discountOf(row), applied: Number(row['applied'] ?? 0) !== 0 }));
      this.#model = rows.map((row) => row.discount);
      this.#fromBase = true;
      const marked = rows.find((row) => row.applied);
      const fromAttribute = this.#model.some((d) => d.id === this.applied) ? this.applied : '';
      this.#appliedId = marked ? marked.discount.id : fromAttribute;
      this.applied = this.#appliedId;
      this.solicitarRender();
      return;
    }
    this.#model = normalizeDiscounts(this.discounts);
    await this.#save();
    this.solicitarRender();
  }

  async #openMotor(): Promise<Motor | null> {
    try {
      const mod = (await import(DER_SPECIFIER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
      if (typeof mod.crearMotorNavegador !== 'function') return null;
      const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTITY_DISCOUNTS] });
      await motor.abrir();
      return motor;
    } catch {
      return null;
    }
  }

  /** Un descuento tal como está en la base de datos. */
  #discountOf(row: Record<string, unknown>): Discount {
    const minAmount = Number(row['minAmount']);
    return {
      id: String(row['id'] ?? ''),
      name: String(row['name'] ?? row['id'] ?? ''),
      type: row['type'] === 'amount' ? 'amount' : 'percent',
      value: Number(row['value'] ?? 0),
      minAmount: Number.isFinite(minAmount) ? minAmount : undefined,
      active: Number(row['active'] ?? 1) !== 0,
    };
  }

  /** Guarda los descuentos y cuál está aplicado. */
  async #save(): Promise<void> {
    if (!this.#motor) return;
    for (const discount of this.#model) {
      const row = {
        id: discount.id,
        name: discount.name,
        type: discount.type,
        value: discount.value,
        minAmount: discount.minAmount ?? null,
        active: discount.active === false ? 0 : 1,
        applied: discount.id === this.#appliedId ? 1 : 0,
      };
      try {
        const saved = await this.#motor.actualizar(ENTITY_DISCOUNTS.plural, discount.id, row);
        if (!saved) await this.#motor.insertar(ENTITY_DISCOUNTS.plural, row);
      } catch {
        /* the engine may be closed: the state stays in memory */
      }
    }
  }

  /** Los descuentos evaluados contra el importe. */
  #evaluated(): ReturnType<typeof evaluateDiscounts> {
    return evaluateDiscounts(this.#model, this.amount, this.decimals);
  }

  // ---- los textos --------------------------------------------------------

  /** El importe con su moneda. */
  #money(value: number): string {
    return formatoMoneda(value, this.currency, this.locale, this.decimals);
  }

  /** El valor del descuento (el porcentaje o el monto con su moneda). */
  #valueOf(discount: Discount): string {
    if (discount.type === 'amount') return this.#money(discount.value);
    return this.t('percentValue', discount.value);
  }

  /** Por qué el descuento no se puede aplicar. */
  #reasonOf(reason: string, discount: Discount): string {
    if (reason === 'inactive') return this.t('notActive');
    const min = discount.minAmount ?? 0;
    return this.t('missingAmount', this.#money(min));
  }

  /** La etiqueta del descuento (lo que oye el lector de pantalla). */
  #ariaOf(discount: Discount, applicable: boolean, reason: string): string {
    const parts = [discount.name, this.#valueOf(discount)];
    parts.push(applicable ? this.t('applicable') : this.#reasonOf(reason, discount));
    return parts.join(', ');
  }
}

define(IswcDiscountControl, 'IswcDiscountControl');
