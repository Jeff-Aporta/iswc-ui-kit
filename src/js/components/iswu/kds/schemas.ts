// @contexto INDICE.md · src/js/components/iswu/kds/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/kds`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */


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

/**
 * prep-checklist.schemas.ts — tipos de `<iswc-prep-checklist>`.
 */

/** Un punto de preparación (un paso de la receta de un plato). */
export type PrepPoint = {
  /** El id del punto (en la base de datos, el de la fila). */
  id: string;
  /** Lo que hay que hacer (el texto del punto). */
  text: string;
  /** Si el punto ya está hecho. */
  done: boolean;
  /** El orden del punto en la receta. */
  order: number;
  /** La nota del punto (el modo de cocción, la cantidad…). */
  note?: string;
};

/** La receta de un plato (sus puntos de preparación). */
export type PrepRecipe = {
  /** El id de la receta. */
  id: string;
  /** El nombre del plato. */
  dish: string;
  /** Los puntos de la receta, en orden. */
  points: PrepPoint[];
};

/** El avance del checklist (lo que viaja en el aviso del cambio). */
export type PrepProgress = {
  /** El id de la receta. */
  recipe: string;
  /** El nombre del plato. */
  dish: string;
  /** El punto que cambió. */
  point: string;
  /** Si el punto quedó hecho (o pendiente). */
  done: boolean;
  /** Cuántos puntos están hechos. */
  doneCount: number;
  /** Cuántos puntos tiene la receta. */
  total: number;
};

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type PrepChecklistEventos = {
  /** Se cargó la receta (la base de datos del navegador). */
  'iswc-prep-checklist-load': { recipe: string; dish: string; points: number };
  /** Cambió un punto de la receta (se marcó o se desmarcó). */
  'iswc-prep-checklist-change': PrepProgress;
};

/**
 * ticket-item-row.schemas.ts — tipos de `<iswc-ticket-item-row>`.
 */

/** El estado de preparación de una línea de la comanda (lo que ve la cocina). */
export type EstadoItem = 'pendiente' | 'preparando' | 'listo';

/** Una línea de la comanda: el plato, cuántas unidades, la nota de cocción y el estado. */
export type LineaComanda = {
  /** El identificador de la línea (la clave con la que se guarda en la base). */
  id: string;
  /** La comanda a la que pertenece (opcional). */
  comandaId?: string;
  /** El nombre del plato (obligatorio: sin nombre la línea no vale). */
  nombre: string;
  /** Cuántas unidades hay (siempre una o más). */
  cantidad: number;
  /** La nota de cocción (término medio, sin cebolla…; opcional). */
  nota?: string;
  /** La estación que prepara el plato (opcional). */
  estacionId?: string;
  /** El estado de preparación (pendiente por defecto). */
  estado?: EstadoItem;
};

/** Eventos del componente (HOW-6): `declare static events` en la clase. */
export type TicketItemRowEventos = {
  /** Se cargó la línea (de la base de datos del navegador o de la propiedad `item`). */
  'iswc-ticket-item-load': { id: string; estado: EstadoItem };
  /** Cambió el estado de preparación de la línea. */
  'iswc-ticket-item-state': { id: string; estado: EstadoItem };
};
