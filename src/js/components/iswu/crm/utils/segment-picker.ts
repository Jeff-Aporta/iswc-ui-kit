// @contexto INDICE.md · src/js/components/iswu/crm/README.md
/**
 * segment-picker.ts — the rules of the audience picker (NO DOM): clean the groups and the segments, keep the
 * criterion that is at hand, filter by text and resolve the audience that is chosen.
 *
 * These rules live here (and not in the component) so the tests can check them without a browser.
 */
import type { SegmentCriterion, SegmentGroup, SegmentSegment, SegmentSelection } from '../schemas/segment-picker.schemas.js';

/** The kinds of audience the picker offers (in the order they are shown). */
export const CRITERIOS = ['grupo', 'segmento', 'no-inclusivo'] as const;

/** The audience that includes nobody. */
export const NO_INCLUSIVO: SegmentCriterion = 'no-inclusivo';

/** A clean text (without the extra spaces). */
function str(value: unknown): string {
  return String(value ?? '').trim();
}

/** A number (zero when it is not a number). */
function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/** The criterion of a value (the one that is not in the list does not exist). */
export function criterionOf(value: unknown): SegmentCriterion {
  const texto = str(value) as SegmentCriterion;
  return CRITERIOS.includes(texto) ? texto : 'grupo';
}

/** `true` when the audience includes nobody. */
export function isNoInclusivo(value: unknown): boolean {
  return criterionOf(value) === NO_INCLUSIVO;
}

/**
 * The groups, clean: they come as an array or as the JSON text of an array.
 * A group without a name and without an id does not exist and the repeated one keeps only the first.
 */
export function normalizeGroups(raw: unknown): SegmentGroup[] {
  let lista = raw;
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
  const out: SegmentGroup[] = [];
  const vistos = new Set<string>();
  for (const item of lista) {
    if (!item || typeof item !== 'object') continue;
    const fila = item as Record<string, unknown>;
    const id = str(fila['id']);
    const name = str(fila['name'] ?? fila['nombre']);
    if (!id && !name) continue;
    if (id && vistos.has(id)) continue;
    if (id) vistos.add(id);
    out.push({
      id,
      name,
      description: str(fila['description'] ?? fila['descripcion']),
      clients: num(fila['clients'] ?? fila['clientes']),
    });
  }
  return out;
}

/**
 * The segments, clean: they come as an array or as the JSON text of an array.
 * A segment without a name and without an id does not exist and the repeated one keeps only the first.
 */
export function normalizeSegments(raw: unknown): SegmentSegment[] {
  let lista = raw;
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
  const out: SegmentSegment[] = [];
  const vistos = new Set<string>();
  for (const item of lista) {
    if (!item || typeof item !== 'object') continue;
    const fila = item as Record<string, unknown>;
    const id = str(fila['id']);
    const name = str(fila['name'] ?? fila['nombre']);
    if (!id && !name) continue;
    if (id && vistos.has(id)) continue;
    if (id) vistos.add(id);
    out.push({
      id,
      name,
      criterion: str(fila['criterion'] ?? fila['criterio']),
    });
  }
  return out;
}

/** The group of a row of the database. */
export function groupOfRow(fila: Record<string, unknown>): SegmentGroup {
  return {
    id: str(fila['id']),
    name: str(fila['nombre']),
    description: str(fila['descripcion']),
    clients: num(fila['clientes']),
  };
}

/** The segment of a row of the database. */
export function segmentOfRow(fila: Record<string, unknown>): SegmentSegment {
  return {
    id: str(fila['id']),
    name: str(fila['nombre']),
    criterion: str(fila['criterio']),
  };
}

/** The group with that id (or none). */
export function findGroup(groups: readonly SegmentGroup[], id: string): SegmentGroup | null {
  const clave = str(id);
  if (!clave) return null;
  return groups.find((grupo) => grupo.id === clave) ?? null;
}

/** The segment with that id (or none). */
export function findSegment(segments: readonly SegmentSegment[], id: string): SegmentSegment | null {
  const clave = str(id);
  if (!clave) return null;
  return segments.find((segmento) => segmento.id === clave) ?? null;
}

/** The groups whose name or description has the text (the search). */
export function filterGroups(groups: readonly SegmentGroup[], text: string): SegmentGroup[] {
  const busca = str(text).toLowerCase();
  if (!busca) return [...groups];
  return groups.filter((grupo) => `${grupo.name} ${grupo.description}`.toLowerCase().includes(busca));
}

/** The segments whose name or criterion has the text (the search). */
export function filterSegments(segments: readonly SegmentSegment[], text: string): SegmentSegment[] {
  const busca = str(text).toLowerCase();
  if (!busca) return [...segments];
  return segments.filter((segmento) => `${segmento.name} ${segmento.criterion}`.toLowerCase().includes(busca));
}

/**
 * The audience that is chosen: the group or the segment with that id (according to the criterion).
 * With the criterion «no inclusivo» nobody is included (there is no id).
 */
export function selectionOf(
  criterion: unknown,
  value: unknown,
  groups: readonly SegmentGroup[],
  segments: readonly SegmentSegment[],
): SegmentSelection | null {
  const tipo = criterionOf(criterion);
  const id = str(value);
  if (tipo === NO_INCLUSIVO) {
    return { type: NO_INCLUSIVO, id: '', name: '', criterion: '' };
  }
  if (!id) return null;
  if (tipo === 'grupo') {
    const grupo = findGroup(groups, id);
    if (!grupo) return null;
    return { type: 'grupo', id: grupo.id, name: grupo.name, criterion: grupo.description };
  }
  const segmento = findSegment(segments, id);
  if (!segmento) return null;
  return { type: 'segmento', id: segmento.id, name: segmento.name, criterion: segmento.criterion };
}
