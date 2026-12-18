// @contexto INDICE.md · src/components/forms/date-range-picker.md
// month-range.ts — el rango de meses del calendario de rango (los limites y la lista de meses).
// Funciones puras: el componente las pinta y las pruebas las comprueban.
import { addMonths, daysInMonth, isoOf, monthKey, parseISO, toISO } from './date-utils.js';

/** Meses visibles por defecto: 12 hacia atras y 12 hacia adelante. */
export const MONTHS_BY_DEFAULT = 12;

/** Tope de meses listados (un rango absurdo no puede tumbar el DOM). */
export const MONTHS_MAXIMUM = 480;

/** Primer dia del rango: el `min` dado o, por defecto, hace 12 meses. */
export function limitLower(min: string | null | undefined, hoy: Date = new Date()): string {
  const d = min ? parseISO(min) : null;
  if (d) return toISO(d);
  const desde = addMonths(hoy, -MONTHS_BY_DEFAULT);
  return isoOf(desde.getFullYear(), desde.getMonth(), 1);
}

/** Ultimo dia del rango: el `max` dado o, por defecto, dentro de 12 meses. */
export function limitUpper(max: string | null | undefined, hoy: Date = new Date()): string {
  const d = max ? parseISO(max) : null;
  if (d) return toISO(d);
  const hasta = addMonths(hoy, MONTHS_BY_DEFAULT);
  return isoOf(hasta.getFullYear(), hasta.getMonth(), daysInMonth(hasta.getFullYear(), hasta.getMonth()));
}

/** Meses del rango, del primero al ultimo (`yyyy-mm`). */
export function RangeMonths(min: string | null | undefined, max: string | null | undefined, hoy: Date = new Date()): string[] {
  const primero = parseISO(limitLower(min, hoy));
  const ultimo = parseISO(limitUpper(max, hoy));
  if (!primero || !ultimo) return [];
  const lista: string[] = [];
  let cursor = primero;
  while (cursor <= ultimo && lista.length < MONTHS_MAXIMUM) {
    lista.push(monthKey(cursor));
    cursor = addMonths(cursor, 1);
  }
  return lista;
}

/** Mes al que se desplaza el scroll: el de la seleccion, el del atributo o el de hoy. */
export function monthAnchor(value: string | null | undefined, month: string | null | undefined, hoy: Date = new Date()): string {
  const partes = String(value ?? '').split(/\s*[/,|]\s*/).filter(Boolean);
  const ofTheSelection = parseISO(partes[0] || partes[1] || '');
  if (ofTheSelection) return monthKey(ofTheSelection);
  const ofAttribute = month ? parseISO(`${month}-01`) : null;
  if (ofAttribute) return monthKey(ofAttribute);
  return monthKey(hoy);
}
