// @contexto INDICE.md · src/js/components/iswu/feedback/balance-bars.md
/** balance.ts — lo que entra y las medidas de `<iswc-balance-bars>`, sin DOM. */
import { BalanceItemSchema, type BalanceItem } from '../schemas.ts';

/** Lee la lista: lo que no cumple el contrato o repite clave no entra. */
export function readBalance(raw: unknown): BalanceItem[] {
  const seen = new Set<string>();
  return (Array.isArray(raw) ? raw : []).flatMap((x) => {
    const r = BalanceItemSchema.safeParse(x);
    if (!r.success || seen.has(r.data.key)) return [];
    seen.add(r.data.key);
    return [r.data];
  });
}

/** El ancho de cada barra, de 0 a 1, sobre el saldo más grande de la lista. */
export function widths(items: readonly BalanceItem[]): number[] {
  const top = Math.max(0, ...items.map((i) => Math.abs(i.value)));
  return items.map((i) => (top ? Math.abs(i.value) / top : 0));
}

/** El valor con su signo a la vista; el cero va sin signo. */
export function signed(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, { signDisplay: 'exceptZero', maximumFractionDigits: 2 }).format(value).replace('-', '\u2212');
}
