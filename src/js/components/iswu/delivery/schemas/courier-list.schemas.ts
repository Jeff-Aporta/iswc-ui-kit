// @contexto INDICE.md · src/components/delivery/README.md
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
