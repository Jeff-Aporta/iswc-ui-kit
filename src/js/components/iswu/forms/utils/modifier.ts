// @contexto INDICE.md · src/components/forms/README.md
/**
 * modifier.ts — las reglas de los extras (SIN DOM): la lista limpia, el mínimo y el máximo de extras que se
 * pueden elegir, lo que suman al producto y el resumen que avisa el componente.
 *
 * Es la UNICA implementación de estas reglas: el componente las usa y las pruebas las comprueban sin
 * necesidad de un navegador.
 */
import type { Extra, ModifierSummary, SelectedExtra } from '../schemas/modifier-picker.schemas.js';

/** Redondea a los decimales del importe (dos por defecto). */
export function round(value: number, decimals = 2): number {
  const limit = Math.max(0, Math.min(6, Math.trunc(Number(decimals))));
  const factor = 10 ** limit;
  const numero = Number.isFinite(value) ? value : 0;
  return Math.round(numero * factor) / factor;
}

/** La lista limpia de extras (lo que el consumidor entrega se normaliza aquí). */
export function normalizeExtras(list: unknown): Extra[] {
  const items = Array.isArray(list) ? list : [];
  const out: Extra[] = [];
  items.forEach((raw, index) => {
    if (!raw || typeof raw !== 'object') return;
    const item = raw as Record<string, unknown>;
    const id = String(item['id'] ?? '').trim();
    if (!id) return;
    const price = Number(item['price']);
    out.push({
      id,
      name: String(item['name'] ?? id),
      price: Number.isFinite(price) ? Math.max(0, price) : 0,
      available: item['available'] === false ? false : true,
    });
    void index;
  });
  return out;
}

/** Por qué la selección no cumple (o sí). */
export type LimitReason = 'ok' | 'min' | 'max';

/** El estado de la selección frente al mínimo y el máximo. */
export function limits(count: number, min: number, max: number): { valid: boolean; reason: LimitReason } {
  const elegidos = Math.max(0, Math.trunc(Number(count)));
  const minimo = Math.max(0, Math.trunc(Number(min)));
  const maximo = Math.max(0, Math.trunc(Number(max)));
  if (maximo > 0 && elegidos > maximo) return { valid: false, reason: 'max' };
  if (elegidos < minimo) return { valid: false, reason: 'min' };
  return { valid: true, reason: 'ok' };
}

/** Lo que suman los extras elegidos (el precio que se suma al producto). */
export function extraTotal(selected: SelectedExtra[], decimals = 2): number {
  const total = (selected ?? []).reduce((sum, item) => {
    const price = Number(item?.price);
    return sum + (Number.isFinite(price) ? Math.max(0, price) : 0);
  }, 0);
  return round(total, decimals);
}

/** El resultado de elegir (o quitar) un extra. */
export type ToggleResult = {
  /** La selección que queda. */
  selected: SelectedExtra[];
  /** `true` si la selección cambió. */
  changed: boolean;
  /** `true` si el extra no se pudo elegir (no está disponible o ya se llegó al máximo). */
  blocked: boolean;
};

/** Elige un extra (o lo quita si ya estaba): el máximo manda y lo no disponible no se elige. */
export function toggleExtra(selected: SelectedExtra[], extra: Extra, max: number): ToggleResult {
  const actuales = selected ?? [];
  if (actuales.some((item) => item.id === extra.id)) {
    return { selected: actuales.filter((item) => item.id !== extra.id), changed: true, blocked: false };
  }
  if (extra.available === false) return { selected: actuales, changed: false, blocked: true };
  const maximo = Math.max(0, Math.trunc(Number(max)));
  if (maximo > 0 && actuales.length >= maximo) return { selected: actuales, changed: false, blocked: true };
  const elegido: SelectedExtra = { id: extra.id, name: extra.name, price: extra.price, note: '' };
  return { selected: [...actuales, elegido], changed: true, blocked: false };
}

/** La nota de un extra elegido (si no está elegido, la selección no cambia). */
export function setNote(selected: SelectedExtra[], id: string, note: string): SelectedExtra[] {
  return (selected ?? []).map((item) => (item.id === id ? { ...item, note: String(note ?? '') } : item));
}

/** El resumen de la selección (lo que avisa el componente). */
export function summarize(
  selected: SelectedExtra[],
  productPrice: number,
  min: number,
  max: number,
  decimals = 2,
  currency = 'USD',
): ModifierSummary {
  const elegidos = selected ?? [];
  const base = Math.max(0, Number.isFinite(productPrice) ? productPrice : 0);
  const suma = extraTotal(elegidos, decimals);
  const estado = limits(elegidos.length, min, max);
  return {
    selected: elegidos.map((item) => ({ ...item })),
    count: elegidos.length,
    min: Math.max(0, Math.trunc(Number(min))),
    max: Math.max(0, Math.trunc(Number(max))),
    extraTotal: suma,
    total: round(base + suma, decimals),
    productPrice: round(base, decimals),
    currency: currency || 'USD',
    valid: estado.valid,
  };
}
