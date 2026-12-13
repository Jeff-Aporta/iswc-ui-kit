// @contexto INDICE.md · src/components/cash/README.md
/**
 * shift-prices.ts — las reglas de las reglas de precio por turno o franja (SIN DOM): limpiar las reglas,
 * decir si una regla aplica a un turno y una hora, encontrar las que se solapan y calcular el total que
 * queda cuando se aplica una.
 *
 * Es la UNICA implementacion de estas reglas: el componente las usa y las pruebas las comprueban sin
 * necesidad de un navegador.
 */
import { redondear } from '../../forms/utils/tips.js';
import type { OverlapReason, PriceMode, PriceScope, ShiftPriceOverlap, ShiftPriceRule } from '../schemas/shift-prices.schemas.js';

/** La base de datos del navegador de la que se leen las reglas (si no hay, se usa la propiedad). */
export const DEFAULT_BASE = 'iswc-shift-prices';

/** Los minutos de un dia. */
export const MINUTOS_DIA = 1440;

/** El contexto en el que se mira si una regla aplica (el turno y la hora). */
export type PriceContext = {
  /** El turno que se esta cobrando (vacio = ninguno). */
  shift: string;
  /** La hora (`HH:MM`) que se esta cobrando (vacia = ninguna). */
  time: string;
};

/** Un texto limpio (sin los espacios de los bordes). */
function texto(value: unknown): string {
  return String(value ?? '').trim();
}

/** Un numero finito (o cero). */
function numero(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Los minutos desde la medianoche de una hora (`HH:MM`); `null` si no se entiende.
 * Acepta `H:MM` y `HH:MM` (y `HHMM`, que es como lo escriben a veces).
 */
export function minutesOf(value: unknown): number | null {
  const limpio = texto(value);
  if (!limpio) return null;
  let horas = 0;
  let minutos = 0;
  if (/^\d{1,2}:\d{2}$/.test(limpio)) {
    const partes = limpio.split(':');
    horas = Number(partes[0]);
    minutos = Number(partes[1]);
  } else if (/^\d{3,4}$/.test(limpio)) {
    horas = Number(limpio.slice(0, limpio.length - 2));
    minutos = Number(limpio.slice(-2));
  } else {
    return null;
  }
  if (!Number.isFinite(horas) || !Number.isFinite(minutos)) return null;
  if (horas > 23 || minutos > 59) return null;
  return horas * 60 + minutos;
}

/**
 * Los tramos (en minutos) que ocupa una franja: uno si no cruza la medianoche y dos si la cruza
 * (por ejemplo, de 22:00 a 02:00 son [1320, 1440] y [0, 120]).
 */
export function bandRanges(start: unknown, end: unknown): [number, number][] {
  const desde = minutesOf(start);
  const hasta = minutesOf(end);
  if (desde === null || hasta === null) return [];
  if (desde === hasta) return [[0, MINUTOS_DIA]];
  if (desde < hasta) return [[desde, hasta]];
  return [[desde, MINUTOS_DIA], [0, hasta]];
}

/** `true` cuando las dos franjas se tocan (alguna hora cae en las dos). */
export function bandsOverlap(a: ShiftPriceRule, b: ShiftPriceRule): boolean {
  const una = bandRanges(a.start, a.end);
  const otra = bandRanges(b.start, b.end);
  if (!una.length || !otra.length) return false;
  return una.some(([ini1, fin1]) => otra.some(([ini2, fin2]) => ini1 < fin2 && ini2 < fin1));
}

/** La lista limpia de reglas (lo que entrega el consumidor se normaliza aqui). */
export function normalizeRules(list: unknown): ShiftPriceRule[] {
  const items = Array.isArray(list) ? list : [];
  const salida: ShiftPriceRule[] = [];
  items.forEach((raw, index) => {
    if (!raw || typeof raw !== 'object') return;
    const item = raw as Record<string, unknown>;
    const id = texto(item['id']);
    if (!id) return;
    const ambitoCrudo = texto(item['scope']).toLowerCase();
    const modoCrudo = texto(item['mode']).toLowerCase();
    const ambito: PriceScope = ambitoCrudo === 'band' || ambitoCrudo === 'franja' ? 'band' : 'shift';
    const modo: PriceMode = modoCrudo === 'price' || modoCrudo === 'precio' ? 'price' : 'discount';
    const inicio = texto(item['start']);
    const fin = texto(item['end']);
    const regla: ShiftPriceRule = {
      id,
      name: texto(item['name']) || id,
      scope: ambito,
      shift: texto(item['shift']),
      start: ambito === 'band' ? inicio : '',
      end: ambito === 'band' ? fin : '',
      mode: modo,
      value: numero(item['value']),
    };
    const activo = item['active'] as boolean | number | string | undefined;
    if (activo !== undefined && activo !== null && !(Boolean(activo) && Number(activo) !== 0)) regla.active = false;
    if (ambito === 'band' && !bandRanges(regla.start, regla.end).length) return;
    salida.push(regla);
  });
  return salida;
}

/**
 * `true` cuando la regla aplica al contexto (el turno y la hora): una regla de turno aplica cuando el
 * turno es el suyo y una de franja cuando la hora cae dentro de la franja (y el turno, si lo tiene, es
 * el que se esta cobrando).
 */
export function ruleMatches(rule: ShiftPriceRule, shift: string, time: string): boolean {
  if (rule.active === false) return false;
  if (rule.scope === 'shift') {
    if (!rule.shift) return false;
    return shift === rule.shift;
  }
  if (rule.shift && shift && rule.shift !== shift) return false;
  const momento = minutesOf(time);
  if (momento === null) return false;
  return bandRanges(rule.start, rule.end).some(([ini, fin]) => momento >= ini && momento < fin);
}

/**
 * Los pares de reglas que se solapan (las dos pueden aplicar a la vez): dos reglas del mismo turno, dos
 * franjas que se tocan y (con contexto) una regla de turno y una de franja que aplican las dos.
 */
export function overlapsOf(rules: readonly ShiftPriceRule[] | null | undefined, context?: PriceContext): ShiftPriceOverlap[] {
  const lista = Array.isArray(rules) ? rules : [];
  const ctx = context ?? { shift: '', time: '' };
  const salida: ShiftPriceOverlap[] = [];
  for (let i = 0; i < lista.length; i++) {
    const a = lista[i];
    if (!a) continue;
    for (let j = i + 1; j < lista.length; j++) {
      const b = lista[j];
      if (!b) continue;
      let motivo: OverlapReason | null = null;
      if (a.scope === 'shift' && b.scope === 'shift') {
        if (a.shift && a.shift === b.shift) motivo = 'shift';
      } else if (a.scope === 'band' && b.scope === 'band') {
        if (a.shift && b.shift && a.shift !== b.shift) continue;
        if (bandsOverlap(a, b)) motivo = 'band';
      } else if (ctx.shift && ctx.time) {
        if (ruleMatches(a, ctx.shift, ctx.time) && ruleMatches(b, ctx.shift, ctx.time)) motivo = 'context';
      }
      if (!motivo) continue;
      salida.push({ a: a.id, b: b.id, reason: motivo });
    }
  }
  return salida;
}

/** Los identificadores de las reglas que se solapan con esta (para avisar en la lista). */
export function overlappedIds(overlaps: readonly ShiftPriceOverlap[] | null | undefined): Set<string> {
  const salida = new Set<string>();
  for (const solape of overlaps ?? []) {
    if (solape.a) salida.add(solape.a);
    if (solape.b) salida.add(solape.b);
  }
  return salida;
}

/**
 * El total que queda cuando se aplica la regla: el descuento resta el porcentaje del importe y el precio
 * fijo lo sustituye (nunca por debajo de cero).
 */
export function applyRule(rule: ShiftPriceRule, base: number, decimals = 2): number {
  const total = Math.max(0, numero(base));
  if (rule.mode === 'price') return redondear(Math.max(0, rule.value), decimals);
  const porcentaje = Math.min(100, Math.max(0, rule.value));
  return redondear(total * (1 - porcentaje / 100), decimals);
}
