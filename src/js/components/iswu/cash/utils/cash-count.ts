// @contexto INDICE.md · src/js/components/iswu/cash/README.md
/**
 * cash-count.ts — the rules of the cash count (NO DOM): clean the denominations, build the lines of the count,
 * know the difference with the expected and know whether the count can be closed with the difference justified.
 *
 * These rules live here (and not in the component) so the tests can check them without a browser.
 */
import type { CashCountLine, Denomination } from '../schemas/cash-count.schemas.js';

/** The longest justification that is kept (the one that closes a count with a difference). */
export const JUSTIFICACION_MAXIMO = 500;

/** A clean text (without the extra spaces). */
function str(value: unknown): string {
  return String(value ?? '').trim();
}

/** A number (zero when it is not a number). */
function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/**
 * A counted quantity: a whole number that is not negative ('3' and 3.7 are 3; '-2' and 'x' are 0).
 */
export function normalizeQuantity(value: unknown): number {
  const n = num(value);
  if (n <= 0) return 0;
  return Math.trunc(n);
}

/**
 * One denomination, clean: the value (a positive number), the expected quantity (or `null`) and the label.
 * A denomination without a positive value does not exist.
 */
export function normalizeDenomination(raw: unknown): Denomination | null {
  if (raw == null) return null;
  if (typeof raw === 'number') {
    const value = num(raw);
    if (value <= 0) return null;
    return { value, expected: null, label: '' };
  }
  if (typeof raw !== 'object') return null;
  const fila = raw as Record<string, unknown>;
  const value = num(fila['value'] ?? fila['valor']);
  if (value <= 0) return null;
  const esperado = fila['expected'] ?? fila['esperado'];
  const expected = esperado == null || esperado === '' ? null : normalizeQuantity(esperado);
  return { value, expected, label: str(fila['label'] ?? fila['etiqueta'] ?? fila['nombre']) };
}

/**
 * The denominations of the count, clean: they come as an array or as the JSON text of an array.
 * A denomination repeated keeps only the first one and the order is the one that was written.
 */
export function normalizeDenominations(raw: unknown): Denomination[] {
  let lista: unknown = raw;
  if (typeof lista === 'string') {
    const texto = lista.trim();
    if (!texto) return [];
    try {
      lista = JSON.parse(texto);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(lista)) return [];
  const out: Denomination[] = [];
  const vistos = new Set<number>();
  for (const item of lista) {
    const den = normalizeDenomination(item);
    if (!den) continue;
    if (vistos.has(den.value)) continue;
    vistos.add(den.value);
    out.push(den);
  }
  return out;
}

/**
 * The counted quantities, clean: one per denomination (the ones that are not counted are zero).
 * The key is the value of the denomination.
 */
export function normalizeCounts(dens: readonly Denomination[], raw: unknown): Record<string, number> {
  const mapa = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const out: Record<string, number> = {};
  for (const den of dens) out[String(den.value)] = normalizeQuantity(mapa[String(den.value)]);
  return out;
}

/**
 * The counted quantities with one more denomination counted (the map keeps the quantities of the denominations
 * that are not declared yet: the count is not lost if the denominations arrive later).
 */
export function mergeCount(counts: Record<string, number>, value: number, quantity: unknown): Record<string, number> {
  const clave = String(value);
  return { ...counts, [clave]: normalizeQuantity(quantity) };
}

/** The lines of the count (one per denomination, with its expected, its counted and its difference). */
export function buildLines(dens: readonly Denomination[], counts: Record<string, number>): CashCountLine[] {
  return dens.map((den) => {
    const counted = normalizeQuantity(counts[String(den.value)]);
    const subtotal = den.value * counted;
    const expectedSubtotal = den.expected == null ? null : den.value * den.expected;
    return {
      value: den.value,
      label: den.label,
      expected: den.expected,
      counted,
      subtotal,
      expectedSubtotal,
      difference: expectedSubtotal == null ? null : subtotal - expectedSubtotal,
    };
  });
}

/** The counted total (the sum of the counted subtotals). */
export function totalCounted(lines: readonly CashCountLine[]): number {
  return lines.reduce((total, linea) => total + linea.subtotal, 0);
}

/**
 * The expected total: the sum of the expected subtotals when some denomination brings an expected quantity;
 * otherwise the expected total that comes as a whole (the amount the shift should have).
 */
export function totalExpected(lines: readonly CashCountLine[], esperado: unknown): number {
  const conEsperado = lines.filter((linea) => linea.expectedSubtotal != null);
  if (conEsperado.length === 0) return num(esperado);
  return conEsperado.reduce((total, linea) => total + (linea.expectedSubtotal ?? 0), 0);
}

/** The difference between what was counted and what was expected (positive: there is more cash than expected). */
export function differenceOf(counted: number, expected: number): number {
  return num(counted) - num(expected);
}

/** The justification, clean (without the extra spaces and never longer than the maximum). */
export function cleanJustification(value: unknown): string {
  return str(value).slice(0, JUSTIFICACION_MAXIMO);
}

/**
 * Why the count cannot be closed (empty when it can): a difference without justification stops the close.
 * A count that squares (no difference) closes without a justification.
 */
export function closeBlockReason(difference: number, justification: unknown): '' | 'justification' {
  if (num(difference) === 0) return '';
  return cleanJustification(justification) ? '' : 'justification';
}
