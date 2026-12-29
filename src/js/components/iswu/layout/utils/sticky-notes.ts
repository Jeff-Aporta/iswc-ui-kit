// @contexto INDICE.md · src/js/components/iswu/layout/README.md
/**
 * sticky-notes.ts — las cuentas del tablero de notas, sin DOM: leer los datos, ordenar y mover.
 */
import { StickyNoteDataSchema, type StickyNoteData } from '../schemas.ts';

/** Lee la lista que llega de fuera: descarta lo que no tiene id y las repetidas. */
export function readNotes(value: unknown): StickyNoteData[] {
  const seen = new Set<string>();
  const notes: StickyNoteData[] = [];
  for (const item of Array.isArray(value) ? value : []) {
    const read = StickyNoteDataSchema.safeParse(item);
    if (!read.success || seen.has(read.data.id)) continue;
    seen.add(read.data.id);
    notes.push(read.data);
  }
  return pinnedFirst(notes);
}

/** Las fijadas van primero; dentro de cada grupo se respeta el orden que traían. */
export function pinnedFirst(notes: readonly StickyNoteData[]): StickyNoteData[] {
  return [...notes.filter((n) => n.pinned), ...notes.filter((n) => !n.pinned)];
}

/** Lleva una nota a otro puesto sin salir de su grupo. Devuelve la misma lista si no hay nada que mover. */
export function moveNote(notes: readonly StickyNoteData[], id: string, to: number): readonly StickyNoteData[] {
  const from = notes.findIndex((n) => n.id === id);
  const note = notes[from];
  if (!note) return notes;
  const pinned = notes.filter((n) => n.pinned).length;
  const [first, last] = note.pinned ? [0, pinned - 1] : [pinned, notes.length - 1];
  const target = Math.min(last, Math.max(first, to));
  if (target === from) return notes;
  const next = notes.filter((n) => n.id !== id);
  next.splice(target, 0, note);
  return next;
}
