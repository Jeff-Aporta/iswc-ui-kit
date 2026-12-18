// @contexto INDICE.md · src/components/delivery/README.md
/**
 * zone-map.ts — las reglas del mapa de zonas de reparto (NO DOM): limpiar las zonas y sus polígonos, dibujar los
 * puntos de un polígono, encontrar su centro y el marco del mapa, y escribir la tarifa.
 *
 * Estas reglas viven aquí (y no en el componente) para que las pruebas puedan comprobarlas sin navegador.
 */
import { type DeliveryZone, type ZonePoint } from '../schemas.ts';

/** La base de datos del navegador por defecto que lee el mapa. */
export const DEFAULT_BASE = 'iswc-delivery-zone-map';

/** El margen del mapa (en unidades del mapa) alrededor de los polígonos. */
export const MAP_PADDING = 2;

/** El marco del mapa cuando no hay nada que dibujar. */
export const EMPTY_VIEWBOX = '0 0 100 100';

/** Un número finito (o cero). */
function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/** Un texto limpio (sin los espacios de sobra). */
function str(value: unknown): string {
  return String(value ?? '').trim();
}

/** Los puntos de un polígono que llegan sucios, limpios: solo los que son puntos de verdad. */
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

/** Las zonas que llegan sucias, limpias: con un id, un nombre, una tarifa y sus puntos. */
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

/** Los puntos de un polígono como atributo de SVG (`x,y x,y …`). */
export function pointsAttribute(points: readonly ZonePoint[] | null | undefined): string {
  const lista = Array.isArray(points) ? points : [];
  return lista.map((punto) => `${punto.x},${punto.y}`).join(' ');
}

/** El centro de un polígono (la media de sus puntos); `null` cuando no tiene puntos. */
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

/** El marco que contiene todos los polígonos del mapa (con su margen); `null` cuando no hay ningún polígono. */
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

/** El `viewBox` del mapa (el marco de los polígonos con su margen). */
export function viewBoxOf(zones: readonly DeliveryZone[] | null | undefined, padding = MAP_PADDING): string {
  const marco = frameOf(zones);
  if (!marco) return EMPTY_VIEWBOX;
  const minX = marco.minX - padding;
  const minY = marco.minY - padding;
  return `${minX} ${minY} ${marco.width + padding * 2} ${marco.height + padding * 2}`;
}

/** La tarifa de una zona, escrita para la gente (los miles separados). */
export function formatTariff(value: unknown): string {
  const n = num(value);
  return new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 }).format(n);
}

/** La zona con ese identificador (o `null`). */
export function zoneById(zones: readonly DeliveryZone[] | null | undefined, id: string): DeliveryZone | null {
  const lista = Array.isArray(zones) ? zones : [];
  const limpio = str(id);
  if (!limpio) return null;
  return lista.find((zona) => zona.id === limpio) ?? null;
}

/** Las zonas que se pueden dibujar (las que tienen polígono); la elegida va la última (para que quede encima). */
export function drawableZones(zones: readonly DeliveryZone[] | null | undefined, selected = ''): DeliveryZone[] {
  const lista = Array.isArray(zones) ? zones : [];
  const withPolygon = lista.filter((zona) => zona.points.length >= 3);
  const elegida = str(selected);
  const primero = withPolygon.filter((zona) => zona.id !== elegida);
  const ultima = withPolygon.filter((zona) => zona.id === elegida);
  return [...primero, ...ultima];
}
