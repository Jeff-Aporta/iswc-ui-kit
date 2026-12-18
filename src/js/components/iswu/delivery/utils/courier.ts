// @contexto INDICE.md · src/components/delivery/README.md
/**
 * courier.ts — las reglas de la lista de repartidores (NO DOM): limpiar los repartidores que llegan sucios, saber el
 * estado de uno (lo puede decir en español), filtrarlos por estado y ordenarlos para la lista.
 *
 * Estas reglas viven aquí (y no en el componente) para que las pruebas puedan comprobarlas sin navegador.
 */
import { sentAt } from '../../_shared/time.js';
import { type Courier, type CourierFilter, type CourierState } from '../schemas.ts';

/** Los estados de un repartidor (el orden de la lista: primero los libres). */
export const COURIER_STATES: readonly CourierState[] = ['available', 'busy', 'resting', 'offline'];

/** Los filtros de la lista (todos los repartidores, o solo un estado). */
export const COURIER_FILTERS: readonly CourierFilter[] = ['all', ...COURIER_STATES];

/** Un número finito (o cero). */
function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/** Un texto limpio (sin los espacios de sobra). */
function str(value: unknown): string {
  return String(value ?? '').trim();
}

/**
 * El estado de un repartidor (lo puede decir en español: «libre», «ocupado», «en descanso», «fuera de línea»).
 * Lo que no se conoce es «libre».
 */
export function stateOf(value: unknown): CourierState {
  const estado = str(value).toLowerCase();
  if (estado === 'busy' || estado === 'ocupado' || estado === 'en camino' || estado === 'entregando' || estado === 'cargado') return 'busy';
  if (estado === 'resting' || estado === 'descanso' || estado === 'en descanso' || estado === 'descansando') return 'resting';
  if (estado === 'offline' || estado === 'fuera de línea' || estado === 'fuera de linea' || estado === 'inactivo' || estado === 'no disponible') return 'offline';
  return 'available';
}

/** El estado que dice un repartidor en la base de datos del navegador (el nombre de la columna). */
export function stateName(state: CourierState): string {
  if (state === 'busy') return 'ocupado';
  if (state === 'resting') return 'descanso';
  if (state === 'offline') return 'fuera de línea';
  return 'libre';
}

/** Los repartidores que llegan sucios, limpios: con un id, un nombre y un estado. */
export function normalizeCouriers(couriers: readonly Partial<Courier>[] | null | undefined): Courier[] {
  const lista = Array.isArray(couriers) ? couriers : [];
  const salida: Courier[] = [];
  for (const courier of lista) {
    if (!courier || typeof courier !== 'object') continue;
    const id = str(courier.id);
    if (!id) continue;
    const carga = Math.max(0, Math.trunc(num(courier.load)));
    const entregas = Math.max(0, Math.trunc(num(courier.deliveries)));
    salida.push({
      id,
      name: str(courier.name) || id,
      state: stateOf(courier.state),
      phone: str(courier.phone) || undefined,
      zone: str(courier.zone) || undefined,
      load: carga,
      lastPoint: str(courier.lastPoint) || undefined,
      lastPointAt: courier.lastPointAt ?? undefined,
      deliveries: entregas,
      note: str(courier.note) || undefined,
    });
  }
  return salida;
}

/** Los repartidores de un estado (el filtro de la lista; `all` deja a todos). */
export function filterCouriers(couriers: readonly Courier[] | null | undefined, filter: CourierFilter = 'all'): Courier[] {
  const lista = Array.isArray(couriers) ? couriers : [];
  if (!filter || filter === 'all') return [...lista];
  return lista.filter((courier) => (courier.state ?? 'available') === filter);
}

/**
 * El orden de la lista: primero los repartidores libres, luego los ocupados, los que descansan y los que están
 * fuera de línea; dentro del mismo estado, va primero el que tiene más carga asignada y después el nombre.
 */
export function sortCouriers(couriers: readonly Courier[] | null | undefined): Courier[] {
  const lista = Array.isArray(couriers) ? couriers : [];
  return [...lista].sort((a, b) => {
    const uno = COURIER_STATES.indexOf(a.state ?? 'available');
    const dos = COURIER_STATES.indexOf(b.state ?? 'available');
    if (uno !== dos) return uno - dos;
    const carga = (b.load ?? 0) - (a.load ?? 0);
    if (carga !== 0) return carga;
    return a.name.localeCompare(b.name);
  });
}

/** Los minutos que han pasado desde el último punto (nunca menos de cero). */
export function minutesSince(value: unknown, now: number): number {
  const sent = sentAt(value);
  if (!sent) return 0;
  const minutes = Math.floor((now - sent) / 60000);
  return minutes > 0 ? minutes : 0;
}
