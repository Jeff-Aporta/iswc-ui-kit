// @contexto INDICE.md · src/components/kds/README.md
/**
 * kds.ts — the rules of the kitchen display (NO DOM): clean the stations, the orders and the items, group
 * them by station and measure the elapsed time and the delay.
 *
 * These rules live here (and not in the component) so the tests can check them without a browser.
 */
import type { Order, OrderItem, Station, Ticket } from '../schemas/kds-board.schemas.js';

/** The minutes after which an order is late (when the station does not say otherwise). */
export const DEFAULT_WARNING_MINUTES = 10;

/** A finite number (or zero). */
function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/** A clean text (without the extra spaces). */
function str(value: unknown): string {
  return String(value ?? '').trim();
}

/** `true` when the state says the order (or the item) is ready (it can say it in Spanish). */
function isReady(value: unknown): boolean {
  const estado = str(value).toLowerCase();
  return estado === 'ready' || estado === 'listo';
}

/** `true` when the priority is high (it can say it in Spanish). */
function isHigh(value: unknown): boolean {
  const prioridad = str(value).toLowerCase();
  return prioridad === 'high' || prioridad === 'alta';
}

/** The stations that arrive dirty, clean: with a name, sorted by order and with the delay threshold. */
export function normalizeStations(stations: readonly Partial<Station>[] | null | undefined): Station[] {
  const list = Array.isArray(stations) ? stations : [];
  const salida: Station[] = [];
  for (const station of list) {
    if (!station || typeof station !== 'object') continue;
    const id = str(station.id);
    if (!id) continue;
    const warning = Math.trunc(num(station.warningMinutes));
    salida.push({
      id,
      name: str(station.name) || id,
      order: Math.trunc(num(station.order)),
      warningMinutes: warning > 0 ? warning : DEFAULT_WARNING_MINUTES,
    });
  }
  return salida.sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.id.localeCompare(b.id));
}

/** The orders that arrive dirty, clean: with an id, a state and a priority. */
export function normalizeOrders(orders: readonly Partial<Order>[] | null | undefined): Order[] {
  const list = Array.isArray(orders) ? orders : [];
  const salida: Order[] = [];
  for (const order of list) {
    if (!order || typeof order !== 'object') continue;
    const id = str(order.id);
    if (!id) continue;
    salida.push({
      id,
      table: str(order.table) || undefined,
      channel: str(order.channel) || undefined,
      guest: str(order.guest) || undefined,
      note: str(order.note) || undefined,
      state: isReady(order.state) ? 'ready' : 'pending',
      priority: isHigh(order.priority) ? 'high' : 'normal',
      sentAt: order.sentAt ?? undefined,
    });
  }
  return salida;
}

/** The items that arrive dirty, clean: with a name, a station and a state. */
export function normalizeItems(items: readonly Partial<OrderItem>[] | null | undefined): OrderItem[] {
  const list = Array.isArray(items) ? items : [];
  const salida: OrderItem[] = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const name = str(item.name);
    if (!name) continue;
    const orderId = str(item.orderId);
    if (!orderId) continue;
    const quantity = Math.trunc(num(item.quantity));
    salida.push({
      id: str(item.id) || `item-${salida.length + 1}`,
      orderId,
      name,
      stationId: str(item.stationId),
      quantity: quantity > 0 ? quantity : 1,
      note: str(item.note) || undefined,
      state: isReady(item.state) ? 'ready' : 'pending',
    });
  }
  return salida;
}

/** The instant an order was sent (milliseconds since the epoch; 0 when it cannot be read). */
export function sentAt(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  const text = str(value);
  if (!text) return 0;
  const time = Date.parse(text);
  return Number.isFinite(time) ? time : 0;
}

/** The seconds that have passed since the order was sent (never less than zero). */
export function elapsedSeconds(sent: number, now: number): number {
  if (!sent) return 0;
  const seconds = Math.floor((now - sent) / 1000);
  return seconds > 0 ? seconds : 0;
}

/** The minutes that have passed since the order was sent (never less than zero). */
export function elapsedMinutes(sent: number, now: number): number {
  return Math.floor(elapsedSeconds(sent, now) / 60);
}

/** The stopwatch as it is shown (mm:ss; more than an hour keeps the hours out). */
export function formatStopwatch(seconds: number): string {
  const total = Math.max(0, Math.trunc(num(seconds)));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
}

/**
 * The tickets of the board: for each station, the pending orders that have items of that station, with
 * the elapsed time and the delay.
 */
export function ticketsByStation(
  orders: readonly Order[] | null | undefined,
  items: readonly OrderItem[] | null | undefined,
  stations: readonly Station[] | null | undefined,
  now: number,
  warningMinutes: number = DEFAULT_WARNING_MINUTES,
): Ticket[] {
  const listaOrdenes = Array.isArray(orders) ? orders : [];
  const listaItems = Array.isArray(items) ? items : [];
  const listaEstaciones = Array.isArray(stations) ? stations : [];
  const salida: Ticket[] = [];
  for (const station of listaEstaciones) {
    for (const order of listaOrdenes) {
      if (order.state === 'ready') continue;
      const propios = listaItems.filter((item) => item.orderId === order.id && item.stationId === station.id && item.state !== 'ready');
      if (!propios.length) continue;
      const sent = sentAt(order.sentAt);
      const minutes = elapsedMinutes(sent, now);
      const limit = station.warningMinutes ?? warningMinutes;
      salida.push({
        station,
        order,
        items: propios,
        sentAt: sent,
        seconds: elapsedSeconds(sent, now),
        minutes,
        delayed: sent > 0 && minutes > limit,
        high: order.priority === 'high',
      });
    }
  }
  return salida;
}

/** The tickets of one station (the column). */
export function ticketsOfStation(tickets: readonly Ticket[] | null | undefined, stationId: string): Ticket[] {
  const lista = Array.isArray(tickets) ? tickets : [];
  return lista.filter((ticket) => ticket.station.id === stationId);
}
