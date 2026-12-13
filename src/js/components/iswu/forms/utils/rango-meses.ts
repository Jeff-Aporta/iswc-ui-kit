// @contexto INDICE.md · src/components/forms/date-range-picker.md
// rango-meses.ts — el rango de meses del calendario de rango (los limites y la lista de meses).
// Funciones puras: el componente las pinta y las pruebas las comprueban.
import { addMonths, daysInMonth, isoOf, monthKey, parseISO, toISO } from './date-utils.js';

/** Meses visibles por defecto: 12 hacia atras y 12 hacia adelante. */
export const MESES_POR_DEFECTO = 12;

/** Tope de meses listados (un rango absurdo no puede tumbar el DOM). */
export const MESES_MAXIMOS = 480;

/** Primer dia del rango: el `min` dado o, por defecto, hace 12 meses. */
export function limiteInferior(min: string | null | undefined, hoy: Date = new Date()): string {
  const d = min ? parseISO(min) : null;
  if (d) return toISO(d);
  const desde = addMonths(hoy, -MESES_POR_DEFECTO);
  return isoOf(desde.getFullYear(), desde.getMonth(), 1);
}

/** Ultimo dia del rango: el `max` dado o, por defecto, dentro de 12 meses. */
export function limiteSuperior(max: string | null | undefined, hoy: Date = new Date()): string {
  const d = max ? parseISO(max) : null;
  if (d) return toISO(d);
  const hasta = addMonths(hoy, MESES_POR_DEFECTO);
  return isoOf(hasta.getFullYear(), hasta.getMonth(), daysInMonth(hasta.getFullYear(), hasta.getMonth()));
}

/** Meses del rango, del primero al ultimo (`yyyy-mm`). */
export function mesesDelRango(min: string | null | undefined, max: string | null | undefined, hoy: Date = new Date()): string[] {
  const primero = parseISO(limiteInferior(min, hoy));
  const ultimo = parseISO(limiteSuperior(max, hoy));
  if (!primero || !ultimo) return [];
  const lista: string[] = [];
  let cursor = primero;
  while (cursor <= ultimo && lista.length < MESES_MAXIMOS) {
    lista.push(monthKey(cursor));
    cursor = addMonths(cursor, 1);
  }
  return lista;
}

/** Mes al que se desplaza el scroll: el de la seleccion, el del atributo o el de hoy. */
export function mesAncla(value: string | null | undefined, month: string | null | undefined, hoy: Date = new Date()): string {
  const partes = String(value ?? '').split(/\s*[/,|]\s*/).filter(Boolean);
  const deLaSeleccion = parseISO(partes[0] || partes[1] || '');
  if (deLaSeleccion) return monthKey(deLaSeleccion);
  const delAtributo = month ? parseISO(`${month}-01`) : null;
  if (delAtributo) return monthKey(delAtributo);
  return monthKey(hoy);
}
