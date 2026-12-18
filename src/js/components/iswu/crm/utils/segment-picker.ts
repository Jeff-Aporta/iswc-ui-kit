// @contexto INDICE.md · src/js/components/iswu/crm/README.md
/**
 * segment-picker.ts — las reglas del selector de audiencia (SIN DOM): limpiar los grupos y los segmentos,
 * quedarse con el criterio que está a mano, filtrar por texto y resolver la audiencia elegida.
 *
 * Estas reglas viven aquí (y no en el componente) para que las pruebas las comprueben sin navegador.
 */
import { type SegmentCriterion, type SegmentGroup, type SegmentSegment, type SegmentSelection } from '../schemas.ts';

/** Los tipos de audiencia que ofrece el selector (en el orden en que se muestran). */
export const CRITERIOS = ['grupo', 'segmento', 'no-inclusivo'] as const;

/** La audiencia que no incluye a nadie. */
export const NO_INCLUSIVO: SegmentCriterion = 'no-inclusivo';

/** Un texto limpio (sin los espacios de más). */
function str(value: unknown): string {
  return String(value ?? '').trim();
}

/** Un número (cero cuando no es un número). */
function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/** El criterio de un valor (el que no está en la lista no existe). */
export function criterionOf(value: unknown): SegmentCriterion {
  const texto = str(value) as SegmentCriterion;
  return CRITERIOS.includes(texto) ? texto : 'grupo';
}

/** `true` cuando la audiencia no incluye a nadie. */
export function isNoInclusivo(value: unknown): boolean {
  return criterionOf(value) === NO_INCLUSIVO;
}

/**
 * Los grupos, limpios: llegan como un arreglo o como el texto JSON de un arreglo.
 * Un grupo sin nombre y sin id no existe y el repetido se queda solo con el primero.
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
 * Los segmentos, limpios: llegan como un arreglo o como el texto JSON de un arreglo.
 * Un segmento sin nombre y sin id no existe y el repetido se queda solo con el primero.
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

/** El grupo de una fila de la base de datos. */
export function groupOfRow(fila: Record<string, unknown>): SegmentGroup {
  return {
    id: str(fila['id']),
    name: str(fila['nombre']),
    description: str(fila['descripcion']),
    clients: num(fila['clientes']),
  };
}

/** El segmento de una fila de la base de datos. */
export function segmentOfRow(fila: Record<string, unknown>): SegmentSegment {
  return {
    id: str(fila['id']),
    name: str(fila['nombre']),
    criterion: str(fila['criterio']),
  };
}

/** El grupo con ese id (o ninguno). */
export function findGroup(groups: readonly SegmentGroup[], id: string): SegmentGroup | null {
  const clave = str(id);
  if (!clave) return null;
  return groups.find((grupo) => grupo.id === clave) ?? null;
}

/** El segmento con ese id (o ninguno). */
export function findSegment(segments: readonly SegmentSegment[], id: string): SegmentSegment | null {
  const clave = str(id);
  if (!clave) return null;
  return segments.find((segmento) => segmento.id === clave) ?? null;
}

/** Los grupos cuyo nombre o descripción tiene el texto (la búsqueda). */
export function filterGroups(groups: readonly SegmentGroup[], text: string): SegmentGroup[] {
  const busca = str(text).toLowerCase();
  if (!busca) return [...groups];
  return groups.filter((grupo) => `${grupo.name} ${grupo.description}`.toLowerCase().includes(busca));
}

/** Los segmentos cuyo nombre o criterio tiene el texto (la búsqueda). */
export function filterSegments(segments: readonly SegmentSegment[], text: string): SegmentSegment[] {
  const busca = str(text).toLowerCase();
  if (!busca) return [...segments];
  return segments.filter((segmento) => `${segmento.name} ${segmento.criterion}`.toLowerCase().includes(busca));
}

/**
 * La audiencia que está elegida: el grupo o el segmento con ese id (según el criterio).
 * Con el criterio «no inclusivo» no se incluye a nadie (no hay id).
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
