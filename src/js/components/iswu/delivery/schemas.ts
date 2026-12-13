// @contexto INDICE.md · src/js/components/iswu/delivery/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/delivery`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */


/**
 * courier-list.schemas.ts — the types of `<iswc-courier-list>`.
 */

/** The state of a courier (free, busy, resting or offline). */
export type CourierState = 'available' | 'busy' | 'resting' | 'offline';

/** The filter of the list (every courier, or only one state). */
export type CourierFilter = 'all' | CourierState;

/** A courier (the person who takes the parcels). */
export type Courier = {
  /** The identifier of the courier. */
  id: string;
  /** The name of the courier. */
  name: string;
  /** The state of the courier (free by default). */
  state?: CourierState;
  /** The phone of the courier (optional). */
  phone?: string;
  /** The zone the courier works (optional). */
  zone?: string;
  /** How many deliveries are assigned to the courier (the assigned load). */
  load?: number;
  /** The last point the courier reached (optional). */
  lastPoint?: string;
  /** The instant of the last point (ISO string or milliseconds). */
  lastPointAt?: string | number;
  /** How many deliveries are already done (optional). */
  deliveries?: number;
  /** The note of the courier (optional). */
  note?: string;
};

/** The events of the component: `declare static events` in the class. */
export type CourierListEventos = {
  /** The list was loaded (from the browser database or from the properties). */
  'iswc-courier-load': { couriers: number };
  /** A courier was picked (the row of the list). */
  'iswc-courier-select': { courier: string; state: CourierState };
};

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

/**
 * delivery-zone-map.schemas.ts — the types of `<iswc-delivery-zone-map>`.
 */

/** A point of a zone polygon (the map is drawn in its own coordinates). */
export type ZonePoint = {
  /** The horizontal coordinate. */
  x: number;
  /** The vertical coordinate. */
  y: number;
};

/** A dispatch zone (the polygon of the map and its delivery tariff). */
export type DeliveryZone = {
  /** The identifier of the zone. */
  id: string;
  /** The name of the zone (the identifier when it has no name). */
  name: string;
  /** The delivery tariff of the zone. */
  tariff: number;
  /** The points of the polygon (in the coordinates of the map). */
  points: ZonePoint[];
};

/** The events of the component: `declare static events` in the class. */
export type DeliveryZoneMapEventos = {
  /** The map was loaded (from the browser database or from the properties). */
  'iswc-zone-load': { zones: number };
  /** A zone was chosen (and drawn on the map). */
  'iswc-zone-select': { zone: string; name: string; tariff: number };
};

/**
 * proof-of-delivery.schemas.ts — the types of `<iswc-proof-of-delivery>`.
 */

/** How the proof of a delivery stands (waiting, rejected, waiting for the photo or closed). */
export type ProofStatus = 'pending' | 'rejected' | 'waiting-photo' | 'verified';

/** The photo that proves the delivery (the file the courier took). */
export type ProofEvidence = {
  /** The name of the file (or «evidencia» when the photo comes from outside). */
  name: string;
  /** The type of the file (the MIME type; empty when it is not known). */
  type: string;
  /** The size of the file in bytes (zero when it is not known). */
  size: number;
  /** The photo itself (a URL or a data URL). */
  url: string;
};

/** The events of the component: `declare static events` in the class. */
export type ProofOfDeliveryEventos = {
  /** The delivery was closed: the code matched the expected one. */
  'iswc-proof-verified': { order: string; code: string; photo: string };
  /** The code did not match: the delivery stays open. */
  'iswc-proof-rejected': { order: string; code: string };
  /** A photo of evidence was attached. */
  'iswc-proof-photo': { photo: string; name: string };
};
