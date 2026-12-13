// @contexto INDICE.md · src/components/delivery/README.md
/**
 * courier.ts — the rules of the list of couriers (NO DOM): clean the couriers that arrive dirty, know the state
 * of one (it can say it in Spanish), filter them by state and order them for the list.
 *
 * These rules live here (and not in the component) so the tests can check them without a browser.
 */
import { sentAt } from '../../_shared/tiempo.js';
import type { Courier, CourierFilter, CourierState } from '../schemas/courier-list.schemas.js';

/** The states of a courier (the order of the list: the free ones first). */
export const COURIER_STATES: readonly CourierState[] = ['available', 'busy', 'resting', 'offline'];

/** The filters of the list (every courier, or only one state). */
export const COURIER_FILTERS: readonly CourierFilter[] = ['all', ...COURIER_STATES];

/** A finite number (or zero). */
function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/** A clean text (without the extra spaces). */
function str(value: unknown): string {
  return String(value ?? '').trim();
}

/**
 * The state of a courier (it can say it in Spanish: «libre», «ocupado», «en descanso», «fuera de línea»).
 * What is not known is «libre».
 */
export function stateOf(value: unknown): CourierState {
  const estado = str(value).toLowerCase();
  if (estado === 'busy' || estado === 'ocupado' || estado === 'en camino' || estado === 'entregando' || estado === 'cargado') return 'busy';
  if (estado === 'resting' || estado === 'descanso' || estado === 'en descanso' || estado === 'descansando') return 'resting';
  if (estado === 'offline' || estado === 'fuera de línea' || estado === 'fuera de linea' || estado === 'inactivo' || estado === 'no disponible') return 'offline';
  return 'available';
}

/** The state that a courier says in the database of the browser (the name of the column). */
export function stateName(state: CourierState): string {
  if (state === 'busy') return 'ocupado';
  if (state === 'resting') return 'descanso';
  if (state === 'offline') return 'fuera de línea';
  return 'libre';
}

/** The couriers that arrive dirty, clean: with an id, a name and a state. */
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

/** The couriers of one state (the filter of the list; `all` leaves everyone). */
export function filterCouriers(couriers: readonly Courier[] | null | undefined, filter: CourierFilter = 'all'): Courier[] {
  const lista = Array.isArray(couriers) ? couriers : [];
  if (!filter || filter === 'all') return [...lista];
  return lista.filter((courier) => (courier.state ?? 'available') === filter);
}

/**
 * The order of the list: the free couriers first, then the busy ones, the resting ones and the offline ones;
 * inside the same state, the one with more assigned load goes first, and then the name.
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

/** The minutes that have passed since the last point (never less than zero). */
export function minutesSince(value: unknown, now: number): number {
  const sent = sentAt(value);
  if (!sent) return 0;
  const minutes = Math.floor((now - sent) / 60000);
  return minutes > 0 ? minutes : 0;
}
