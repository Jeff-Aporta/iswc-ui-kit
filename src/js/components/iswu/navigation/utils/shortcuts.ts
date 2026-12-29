// @contexto INDICE.md · src/js/components/iswu/navigation/README.md
/**
 * shortcuts.ts — las cuentas de la barra de accesos, sin DOM: leer, ordenar, fijar y repartir lo que cabe.
 */
import { ShortcutItemSchema, type ShortcutFit, type ShortcutItem } from '../schemas.ts';

/** Lee la lista de accesos que llega de fuera: sin clave o repetido no entra. */
export function readItems(value: unknown): ShortcutItem[] {
  const seen = new Set<string>();
  const items: ShortcutItem[] = [];
  for (const raw of Array.isArray(value) ? value : []) {
    const read = ShortcutItemSchema.safeParse(raw);
    if (!read.success || seen.has(read.data.key)) continue;
    seen.add(read.data.key);
    items.push(read.data);
  }
  return items;
}

/** Lee una lista de claves: solo textos, sin repetir. */
export function readKeys(value: unknown): string[] {
  const list = Array.isArray(value) ? value : [];
  return [...new Set(list.filter((k): k is string => typeof k === 'string' && k !== ''))];
}

/**
 * La lista fijada como debe quedar: los fijos primero y en su orden, luego el resto sin repetir,
 * solo claves que existen, y hasta `max`. Lo que sobra al final se descarta.
 */
export function normalize(known: readonly string[], pinned: readonly string[], locked: readonly string[], max: number): string[] {
  const exists = new Set(known);
  const first = locked.filter((k) => exists.has(k));
  const rest = pinned.filter((k) => exists.has(k) && !first.includes(k));
  return [...new Set([...first, ...rest])].slice(0, Math.max(first.length, max));
}

/** Cuántos fijos hay: ocupan el principio y no se mueven. */
export function lockedCount(pinned: readonly string[], locked: readonly string[]): number {
  return pinned.filter((k) => locked.includes(k)).length;
}

/** Agrega una clave en un puesto (o al final). Devuelve la misma lista si no se puede. */
export function pinKey(pinned: readonly string[], key: string, locked: readonly string[], max: number, at = pinned.length): readonly string[] {
  if (pinned.includes(key) || pinned.length >= max) return pinned;
  const next = [...pinned];
  next.splice(Math.min(next.length, Math.max(lockedCount(pinned, locked), at)), 0, key);
  return next;
}

/** Quita una clave. Un fijo no se quita. */
export function unpinKey(pinned: readonly string[], key: string, locked: readonly string[]): readonly string[] {
  if (locked.includes(key) || !pinned.includes(key)) return pinned;
  return pinned.filter((k) => k !== key);
}

/** Lleva una clave a otro puesto sin pasar de los fijos. Devuelve la misma lista si no hay nada que mover. */
export function moveKey(pinned: readonly string[], key: string, to: number, locked: readonly string[]): readonly string[] {
  const from = pinned.indexOf(key);
  if (from < 0 || locked.includes(key)) return pinned;
  const target = Math.min(pinned.length - 1, Math.max(lockedCount(pinned, locked), to));
  if (target === from) return pinned;
  const next = pinned.filter((k) => k !== key);
  next.splice(target, 0, key);
  return next;
}

/**
 * Reparte la barra. `capacity` son los puestos que hay (con «Más» incluido si sale).
 * «Más» sale si hay algo sin fijar o si lo fijado no cabe; si sale, ocupa un puesto.
 * En el teléfono, si todo cabe en `capacity`, salen todos y «Más» no aparece.
 */
export function fit(pinned: number, unpinned: number, capacity: number): ShortcutFit {
  const room = Math.max(1, Math.floor(capacity));
  if (unpinned === 0 && pinned <= room) return { shown: pinned, more: false };
  return { shown: Math.min(pinned, Math.max(1, room - 1)), more: true };
}

/**
 * Separa lo fijado en lo que se ve y lo que no existe para esta persona (sin permiso o módulo apagado).
 * Lo segundo se conserva aparte, por si vuelve, y gasta puestos del tope.
 */
export function splitKeys(known: readonly string[], pinned: readonly string[], locked: readonly string[], max: number): { kept: string[]; extra: string[] } {
  const exists = new Set(known);
  const extra = [...new Set(pinned.filter((k) => !exists.has(k)))];
  return { kept: normalize(known, pinned, locked, max - extra.length), extra };
}
