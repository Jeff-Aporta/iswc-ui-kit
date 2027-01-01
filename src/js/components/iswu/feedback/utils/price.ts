// @contexto INDICE.md · src/js/components/iswu/feedback/price.md
/** price.ts — cómo se escribe un importe con el código de su moneda, sin DOM. */

/** ¿Es un código de moneda que el navegador conoce? */
function decimalsOf(currency: string, locale: string): number | null {
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2;
  } catch {
    return null;
  }
}

/** El número, con decimales solo si los trae. Las monedas que no son de Intl (USDT) admiten hasta `decimals`. */
export function amountText(value: number, currency: string, locale: string, decimals?: number): string {
  const top = decimals ?? decimalsOf(currency, locale) ?? 2;
  const whole = Number.isInteger(value);
  return new Intl.NumberFormat(locale, { minimumFractionDigits: whole ? 0 : Math.min(2, top), maximumFractionDigits: top }).format(value);
}

/** Lo que llega por un atributo: un número finito, o nada. El cero es un precio. */
export function readAmount(raw: string): number | null {
  if (raw.trim() === '') return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}
