// @contexto INDICE.md · src/components/delivery/README.md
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
