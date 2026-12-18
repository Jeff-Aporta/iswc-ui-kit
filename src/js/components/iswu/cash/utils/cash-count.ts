// @contexto INDICE.md · src/js/components/iswu/cash/README.md
/**
 * cash-count.ts — las reglas del conteo de efectivo (SIN DOM): limpiar las denominaciones, construir las líneas
 * del conteo, conocer la diferencia con lo esperado y saber si el conteo se puede cerrar con la diferencia
 * justificada.
 *
 * Estas reglas viven aquí (y no en el componente) para que las pruebas las comprueben sin navegador.
 */
import { type CashCountLine, type Denomination } from '../schemas.ts';

/** La justificación más larga que se guarda (la que cierra un conteo con diferencia). */
export const MAX_JUSTIFICATION = 500;

/** Un texto limpio (sin los espacios de más). */
function str(value: unknown): string {
  return String(value ?? '').trim();
}

/** Un número (cero cuando no es un número). */
function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Una cantidad contada: un número entero que no es negativo ('3' y 3.7 son 3; '-2' y 'x' son 0).
 */
export function normalizeQuantity(value: unknown): number {
  const n = num(value);
  if (n <= 0) return 0;
  return Math.trunc(n);
}

/**
 * Una denominación, limpia: el valor (un número positivo), la cantidad esperada (o `null`) y la etiqueta.
 * Una denominación sin valor positivo no existe.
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
 * Las denominaciones del conteo, limpias: llegan como un array o como el texto JSON de un array.
 * Una denominación repetida se queda solo con la primera y el orden es el que se escribió.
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
 * Las cantidades contadas, limpias: una por denominación (las que no están contadas son cero).
 * La clave es el valor de la denominación.
 */
export function normalizeCounts(dens: readonly Denomination[], raw: unknown): Record<string, number> {
  const mapa = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const out: Record<string, number> = {};
  for (const den of dens) out[String(den.value)] = normalizeQuantity(mapa[String(den.value)]);
  return out;
}

/**
 * Las cantidades contadas con una denominación más contada (el mapa guarda las cantidades de las denominaciones
 * que todavía no se declaran: el conteo no se pierde si las denominaciones llegan después).
 */
export function mergeCount(counts: Record<string, number>, value: number, quantity: unknown): Record<string, number> {
  const clave = String(value);
  return { ...counts, [clave]: normalizeQuantity(quantity) };
}

/** Las líneas del conteo (una por denominación, con lo esperado, lo contado y su diferencia). */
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

/** El total contado (la suma de los subtotales contados). */
export function totalCounted(lines: readonly CashCountLine[]): number {
  return lines.reduce((total, linea) => total + linea.subtotal, 0);
}

/**
 * El total esperado: la suma de los subtotales esperados cuando alguna denominación trae cantidad esperada;
 * si no, el total esperado que llega tal cual (la cantidad que debería tener el turno).
 */
export function totalExpected(lines: readonly CashCountLine[], esperado: unknown): number {
  const withExpected = lines.filter((linea) => linea.expectedSubtotal != null);
  if (withExpected.length === 0) return num(esperado);
  return withExpected.reduce((total, linea) => total + (linea.expectedSubtotal ?? 0), 0);
}

/** La diferencia entre lo contado y lo esperado (positiva: hay más efectivo del esperado). */
export function differenceOf(counted: number, expected: number): number {
  return num(counted) - num(expected);
}

/** La justificación, limpia (sin los espacios de más y nunca más larga que el máximo). */
export function cleanJustification(value: unknown): string {
  return str(value).slice(0, MAX_JUSTIFICATION);
}

/**
 * Por qué no se puede cerrar el conteo (vacío cuando sí se puede): una diferencia sin justificación detiene el
 * cierre. Un conteo que cuadra (sin diferencia) se cierra sin justificación.
 */
export function closeBlockReason(difference: number, justification: unknown): '' | 'justification' {
  if (num(difference) === 0) return '';
  return cleanJustification(justification) ? '' : 'justification';
}
