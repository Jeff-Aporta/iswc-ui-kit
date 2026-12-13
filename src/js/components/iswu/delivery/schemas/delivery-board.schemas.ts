// @contexto INDICE.md · src/components/delivery/README.md
/**
 * delivery-board.schemas.ts — the types of `<iswc-delivery-board>`.
 */

/** The states of a delivery order (the columns of the tray). */
export type DeliveryState = 'received' | 'preparing' | 'onway' | 'delivered';

/** How the tray accepts the orders (automatically when they arrive, or by hand). */
export type AcceptMode = 'auto' | 'manual';

/** A delivery order (the parcel that leaves the kitchen). */
export type DeliveryOrder = {
  /** The identifier of the order. */
  id: string;
  /** The channel the order came from (web, app, own, phone…; optional). */
  channel?: string;
  /** The client (optional). */
  client?: string;
  /** The address of the delivery (optional). */
  address?: string;
  /** The zone of the delivery (optional). */
  zone?: string;
  /** The courier that takes it (optional). */
  courier?: string;
  /** The state of the order (received by default). */
  state?: DeliveryState;
  /** The note of the order (optional). */
  note?: string;
  /** The total of the order (optional). */
  total?: number;
  /** The code the client gives to confirm the delivery (optional). */
  deliveryCode?: string;
  /** The instant the order was placed (ISO string or milliseconds). */
  orderedAt?: string | number;
  /** The instant the order was accepted (ISO string or milliseconds). */
  acceptedAt?: string | number;
  /** The instant the order left for the client (ISO string or milliseconds). */
  dispatchedAt?: string | number;
  /** The instant the order was delivered (ISO string or milliseconds). */
  deliveredAt?: string | number;
};

/** An item of a delivery order (a dish that leaves in the parcel). */
export type DeliveryItem = {
  /** The identifier of the item. */
  id: string;
  /** The order the item belongs to. */
  orderId: string;
  /** The name of the dish. */
  name: string;
  /** How many units (one by default). */
  quantity?: number;
  /** The note of the item (without onion, hot…; optional). */
  note?: string;
};

/** The events of the component: `declare static events` in the class. */
export type DeliveryBoardEventos = {
  /** The tray was loaded (from the browser database or from the properties). */
  'iswc-delivery-load': { orders: number };
  /** An order was accepted (by hand or automatically). */
  'iswc-delivery-accepted': { order: string; channel: string; auto: boolean };
  /** An order changed of state. */
  'iswc-delivery-moved': { order: string; from: DeliveryState; to: DeliveryState };
  /** An order was delivered. */
  'iswc-delivery-delivered': { order: string; code: string };
};
