// @contexto INDICE.md · src/components/forms/README.md
/**
 * discount.ts — la aritmética de los descuentos y las promociones (SIN DOM): cuáles son aplicables a un
 * importe, cuánto descuenta cada uno y qué total queda.
 *
 * Es la UNICA implementación de estas reglas: el componente las usa y las pruebas las comprueban sin
 * necesidad de un navegador.
 */
import type { Discount } from '../schemas/discount-control.schemas.js';

/** Redondea a los decimales del importe (dos por defecto). */
export function round(value: number, decimals = 2): number {
  const limit = Math.max(0, Math.min(6, Math.trunc(Number(decimals))));
  const factor = 10 ** limit;
  const numero = Number.isFinite(value) ? value : 0;
  return Math.round(numero * factor) / factor;
}

/** La lista limpia de descuentos (lo que el consumidor entrega se normaliza aquí). */
export function normalizeDiscounts(list: unknown): Discount[] {
  const items = Array.isArray(list) ? list : [];
  const out: Discount[] = [];
  items.forEach((raw, index) => {
    if (!raw || typeof raw !== 'object') return;
    const item = raw as Record<string, unknown>;
    const value = Number(item['value']);
    if (!Number.isFinite(value)) return;
    const id = String(item['id'] ?? `discount-${index + 1}`);
    const minAmount = item['minAmount'] == null ? undefined : Number(item['minAmount']);
    out.push({
      id,
      name: String(item['name'] ?? id),
      type: item['type'] === 'amount' ? 'amount' : 'percent',
      value,
      minAmount: minAmount != null && Number.isFinite(minAmount) ? minAmount : undefined,
      description: item['description'] == null ? undefined : String(item['description']),
      active: item['active'] === false ? false : true,
    });
  });
  return out;
}

/** Lo que descuenta el descuento (nunca más que el importe). */
export function discountAmount(discount: Discount, base: number, decimals = 2): number {
  const total = Math.max(0, Number.isFinite(base) ? base : 0);
  if (discount.type === 'amount') {
    const value = Math.max(0, Number.isFinite(discount.value) ? discount.value : 0);
    return round(Math.min(value, total), decimals);
  }
  const percent = Math.min(100, Math.max(0, Number.isFinite(discount.value) ? discount.value : 0));
  return round((total * percent) / 100, decimals);
}

/** Por qué un descuento no se puede aplicar. */
export type DiscountReason = 'ok' | 'inactive' | 'minAmount';

/** Un descuento ya evaluado contra un importe. */
export type EvaluatedDiscount = {
  discount: Discount;
  applicable: boolean;
  reason: DiscountReason;
  amount: number;
};

/** Los descuentos evaluados contra un importe (los que no se pueden aplicar dicen por qué). */
export function evaluateDiscounts(list: Discount[], base: number, decimals = 2): EvaluatedDiscount[] {
  const total = Math.max(0, Number.isFinite(base) ? base : 0);
  return (list ?? []).map((discount) => {
    if (discount.active === false) return { discount, applicable: false, reason: 'inactive', amount: 0 };
    const min = discount.minAmount;
    if (min != null && total < min) return { discount, applicable: false, reason: 'minAmount', amount: 0 };
    return { discount, applicable: true, reason: 'ok', amount: discountAmount(discount, total, decimals) };
  });
}

/** El total después del descuento (nunca por debajo de cero). */
export function totalWithDiscount(base: number, amount: number, decimals = 2): number {
  const total = Math.max(0, Number.isFinite(base) ? base : 0);
  const take = Math.min(Math.max(0, Number.isFinite(amount) ? amount : 0), total);
  return round(total - take, decimals);
}
