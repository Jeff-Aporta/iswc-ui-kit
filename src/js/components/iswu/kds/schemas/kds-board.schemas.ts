// @contexto INDICE.md · src/components/kds/README.md
/**
 * kds-board.schemas.ts — the types of `<iswc-kds-board>`.
 */

/** The state of an order in the kitchen (pending or ready). */
export type OrderState = 'pending' | 'ready';

/** The priority of an order (normal or high). */
export type OrderPriority = 'normal' | 'high';

/** A station of the kitchen (the column of the board). */
export type Station = {
  /** The identifier of the station. */
  id: string;
  /** The name that is shown (the grill, the fryer…). */
  name: string;
  /** The order of the column (the first one is the first). */
  order?: number;
  /** The minutes after which the order is late (the delay alert). */
  warningMinutes?: number;
};

/** An order (a comanda) that the kitchen has to make. */
export type Order = {
  /** The identifier of the order. */
  id: string;
  /** The table (optional). */
  table?: string;
  /** The channel (salon, delivery, take away…; optional). */
  channel?: string;
  /** The guest (optional). */
  guest?: string;
  /** The general note of the order (optional). */
  note?: string;
  /** The state of the order (pending by default). */
  state?: OrderState;
  /** The priority (normal by default). */
  priority?: OrderPriority;
  /** The instant the order was sent (ISO string or milliseconds). */
  sentAt?: string | number;
};

/** An item of an order (a dish that a station has to make). */
export type OrderItem = {
  /** The identifier of the item. */
  id: string;
  /** The order the item belongs to. */
  orderId: string;
  /** The name of the dish. */
  name: string;
  /** The station that has to make it. */
  stationId: string;
  /** How many units (one by default). */
  quantity?: number;
  /** The cooking note (without onion, medium…; optional). */
  note?: string;
  /** The state of the item (pending by default). */
  state?: OrderState;
};

/** A ticket of the board: an order with the items of one station. */
export type Ticket = {
  /** The station of the column. */
  station: Station;
  /** The order of the ticket. */
  order: Order;
  /** The pending items of that station. */
  items: OrderItem[];
  /** The instant the order was sent (milliseconds; 0 when it cannot be read). */
  sentAt: number;
  /** The seconds that have passed since the order was sent. */
  seconds: number;
  /** The minutes that have passed since the order was sent. */
  minutes: number;
  /** `true` when the order passed the delay threshold of its station. */
  delayed: boolean;
  /** `true` when the order has high priority. */
  high: boolean;
};

/** The events of the component: `declare static events` in the class. */
export type KdsBoardEventos = {
  /** The board was loaded (from the browser database or from the properties). */
  'iswc-kds-load': { orders: number; stations: number };
  /** An order was marked as ready. */
  'iswc-kds-ready': { order: string; station: string; items: number };
  /** The bell rang (a new order arrived or the station was called). */
  'iswc-kds-bell': { station: string; order: string };
  /** An order passed the delay threshold of its station. */
  'iswc-kds-alert': { order: string; station: string; minutes: number };
};
