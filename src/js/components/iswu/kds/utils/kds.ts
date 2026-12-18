// @contexto INDICE.md · src/components/kds/README.md
/**
 * kds.ts — las reglas de la pantalla de la cocina (SIN DOM): limpiar las estaciones, las comandas y los
 * ítems, agruparlos por estación y medir el tiempo transcurrido y el retraso.
 *
 * Estas reglas viven aquí (y no en el componente) para que las pruebas puedan comprobarlas sin navegador.
 */
import { elapsedMinutes, elapsedSeconds, formatStopwatch, sentAt } from '../../_shared/time.js';
import { type Order, type OrderItem, type Station, type Ticket } from '../schemas.ts';

/** Los minutos a partir de los cuales una comanda está tarde (cuando la estación no dice otra cosa). */
export const DEFAULT_WARNING_MINUTES = 10;

/** Un número finito (o cero). */
function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/** Un texto limpio (sin los espacios de más). */
function str(value: unknown): string {
  return String(value ?? '').trim();
}

/** `true` cuando el estado dice que la comanda (o el ítem) está lista (lo puede decir en español). */
function isReady(value: unknown): boolean {
  const estado = str(value).toLowerCase();
  return estado === 'ready' || estado === 'listo';
}

/** `true` cuando la prioridad es alta (lo puede decir en español). */
function isHigh(value: unknown): boolean {
  const prioridad = str(value).toLowerCase();
  return prioridad === 'high' || prioridad === 'alta';
}

/** Las estaciones que llegan sucias, limpias: con un nombre, ordenadas por orden y con el umbral de retraso. */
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

/** Las comandas que llegan sucias, limpias: con un id, un estado y una prioridad. */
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

/** Los ítems que llegan sucios, limpios: con un nombre, una estación y un estado. */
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

/** El instante en que se envió una comanda (milésegundos desde la época; 0 cuando no se puede leer). */
export { sentAt };

/** Los segundos que han pasado desde que se envió la comanda (nunca menos de cero). */
export { elapsedSeconds };

/** Los minutos que han pasado desde que se envió la comanda (nunca menos de cero). */
export { elapsedMinutes };

/** El cronómetro tal como se muestra (mm:ss; más de una hora deja fuera las horas). */
export { formatStopwatch };

/**
 * Los tickets del tablero: para cada estación, las comandas pendientes que tienen ítems de esa estación,
 * con el tiempo transcurrido y el retraso.
 */
export function ticketsByStation(
  orders: readonly Order[] | null | undefined,
  items: readonly OrderItem[] | null | undefined,
  stations: readonly Station[] | null | undefined,
  now: number,
  warningMinutes: number = DEFAULT_WARNING_MINUTES,
): Ticket[] {
  const listOrders = Array.isArray(orders) ? orders : [];
  const listItems = Array.isArray(items) ? items : [];
  const listStations = Array.isArray(stations) ? stations : [];
  const salida: Ticket[] = [];
  for (const station of listStations) {
    for (const order of listOrders) {
      if (order.state === 'ready') continue;
      const propios = listItems.filter((item) => item.orderId === order.id && item.stationId === station.id && item.state !== 'ready');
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

/** Los tickets de una estación (la columna). */
export function ticketsOfStation(tickets: readonly Ticket[] | null | undefined, stationId: string): Ticket[] {
  const lista = Array.isArray(tickets) ? tickets : [];
  return lista.filter((ticket) => ticket.station.id === stationId);
}
