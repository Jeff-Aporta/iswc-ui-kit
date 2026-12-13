// @contexto INDICE.md · src/components/delivery/README.md
/**
 * zone-map.ts — the rules of the dispatch zone map (NO DOM): clean the zones and their polygons, draw the
 * points of a polygon, find its center and the frame of the map, and write the tariff.
 *
 * These rules live here (and not in the component) so the tests can check them without a browser.
 */
import type { DeliveryZone, ZonePoint } from '../schemas/delivery-zone-map.schemas.js';

/** The default browser database the map reads. */
export const DEFAULT_BASE = 'iswc-delivery-zone-map';

/** The margin of the map (in map units) around the polygons. */
export const MAP_PADDING = 2;

/** The frame of the map when there is nothing to draw. */
export const EMPTY_VIEWBOX = '0 0 100 100';

/** A finite number (or zero). */
function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/** A clean text (without the extra spaces). */
function str(value: unknown): string {
  return String(value ?? '').trim();
}

/** The points of a polygon that arrive dirty, clean: only the ones that are really points. */
export function normalizePoints(value: unknown): ZonePoint[] {
  if (!Array.isArray(value)) return [];
  const salida: ZonePoint[] = [];
  for (const punto of value) {
    if (Array.isArray(punto)) {
      const x = Number(punto[0]);
      const y = Number(punto[1]);
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      salida.push({ x, y });
      continue;
    }
    if (!punto || typeof punto !== 'object') continue;
    const par = punto as { x?: unknown; y?: unknown };
    const x = Number(par.x);
    const y = Number(par.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    salida.push({ x, y });
  }
  return salida;
}

/** The zones that arrive dirty, clean: with an id, a name, a tariff and their points. */
export function normalizeZones(zones: readonly Partial<DeliveryZone>[] | null | undefined): DeliveryZone[] {
  const lista = Array.isArray(zones) ? zones : [];
  const salida: DeliveryZone[] = [];
  for (const zone of lista) {
    if (!zone || typeof zone !== 'object') continue;
    const id = str(zone.id);
    if (!id) continue;
    salida.push({
      id,
      name: str(zone.name) || id,
      tariff: num(zone.tariff),
      points: normalizePoints(zone.points),
    });
  }
  return salida;
}

/** The points of a polygon as the attribute of SVG (`x,y x,y …`). */
export function pointsAttribute(points: readonly ZonePoint[] | null | undefined): string {
  const lista = Array.isArray(points) ? points : [];
  return lista.map((punto) => `${punto.x},${punto.y}`).join(' ');
}

/** The center of a polygon (the average of its points); `null` when it has no points. */
export function centroid(points: readonly ZonePoint[] | null | undefined): ZonePoint | null {
  const lista = Array.isArray(points) ? points : [];
  if (!lista.length) return null;
  let x = 0;
  let y = 0;
  for (const punto of lista) {
    x += punto.x;
    y += punto.y;
  }
  return { x: x / lista.length, y: y / lista.length };
}

/** The frame that holds every polygon of the map (with its margin); `null` when there is no polygon. */
export function frameOf(zones: readonly DeliveryZone[] | null | undefined): { minX: number; minY: number; width: number; height: number } | null {
  const lista = Array.isArray(zones) ? zones : [];
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  let hay = false;
  for (const zona of lista) {
    for (const punto of zona.points) {
      hay = true;
      if (punto.x < minX) minX = punto.x;
      if (punto.y < minY) minY = punto.y;
      if (punto.x > maxX) maxX = punto.x;
      if (punto.y > maxY) maxY = punto.y;
    }
  }
  if (!hay) return null;
  return { minX, minY, width: Math.max(maxX - minX, 1), height: Math.max(maxY - minY, 1) };
}

/** The `viewBox` of the map (the frame of the polygons with its margin). */
export function viewBoxOf(zones: readonly DeliveryZone[] | null | undefined, padding = MAP_PADDING): string {
  const marco = frameOf(zones);
  if (!marco) return EMPTY_VIEWBOX;
  const minX = marco.minX - padding;
  const minY = marco.minY - padding;
  return `${minX} ${minY} ${marco.width + padding * 2} ${marco.height + padding * 2}`;
}

/** The tariff of a zone, written for la gente (the thousands separated). */
export function formatTariff(value: unknown): string {
  const n = num(value);
  return new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 }).format(n);
}

/** The zone with that identifier (or `null`). */
export function zoneById(zones: readonly DeliveryZone[] | null | undefined, id: string): DeliveryZone | null {
  const lista = Array.isArray(zones) ? zones : [];
  const limpio = str(id);
  if (!limpio) return null;
  return lista.find((zona) => zona.id === limpio) ?? null;
}

/** The zones that can be drawn (the ones with polygon); the chosen one goes the last (so it is on top). */
export function drawableZones(zones: readonly DeliveryZone[] | null | undefined, selected = ''): DeliveryZone[] {
  const lista = Array.isArray(zones) ? zones : [];
  const conPoligono = lista.filter((zona) => zona.points.length >= 3);
  const elegida = str(selected);
  const primero = conPoligono.filter((zona) => zona.id !== elegida);
  const ultima = conPoligono.filter((zona) => zona.id === elegida);
  return [...primero, ...ultima];
}
