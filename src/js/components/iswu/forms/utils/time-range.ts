// @contexto INDICE.md · src/js/components/iswu/forms/time-range-dial.md
/** time-range.ts — las cuentas de una franja del día, sin DOM. Todo en minutos; la franja puede cruzar la medianoche. */

export const DAY_MINUTES = 1440;

const wrap = (n: number): number => ((n % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;

/** Cuánto dura la franja. Inicio igual a fin es el día entero. */
export function spanOf(start: number, end: number): number {
  return wrap(end - start) || DAY_MINUTES;
}

/** Los límites leídos de los atributos: lo que no es un número válido no limita, y el máximo nunca baja del mínimo. */
export function readLimits(min: unknown, max: unknown): { min: number; max: number } {
  const read = (v: unknown, def: number): number => {
    const n = v === null || v === undefined || v === '' ? NaN : Number(v);
    return Number.isFinite(n) && n > 0 ? Math.min(DAY_MINUTES, n) : def;
  };
  const low = read(min, 0);
  return { min: low, max: Math.max(low, read(max, DAY_MINUTES)) };
}

/** La franja con el extremo `moved` frenado en el límite más cercano. El otro extremo no se toca. */
export function clampRange(start: number, end: number, moved: 'start' | 'end', limits: { min: number; max: number }): [number, number] {
  const span = spanOf(start, end);
  if (span >= limits.min && span <= limits.max) return [wrap(start), wrap(end)];
  const gap = (a: number, b: number): number => Math.min(wrap(a - b), wrap(b - a));
  const at = (length: number): number => (moved === 'end' ? wrap(start + length) : wrap(end - length));
  const from = moved === 'end' ? end : start;
  const stop = gap(at(limits.min), from) <= gap(at(limits.max), from) ? at(limits.min) : at(limits.max);
  return moved === 'end' ? [wrap(start), stop] : [stop, wrap(end)];
}
