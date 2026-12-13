// @contexto INDICE.md · src/components/layout/README.md
/**
 * seat-panel.schemas.ts — tipos de `<iswc-seat-panel>`.
 */

/** Los estados de una mesa en el panel (los del ciclo del salón). */
export type EstadoMesaPanel = 'libre' | 'ocupada';

/** La mesa del panel: su número, su sector, su estado y el garzón que la atiende. */
export type MesaPanel = {
  id: string;
  numero: string;
  capacidad: number;
  sector: string;
  estado: EstadoMesaPanel;
  garzonId: string;
};

/** Un comensal sentado en la mesa. */
export type ComensalPanel = {
  id: string;
  nombre: string;
};

/** Una línea de la cuenta de un comensal (la misma forma que una línea del carrito). */
export type LineaCuenta = {
  id: string;
  comensalId: string;
  nombre: string;
  precio: number;
  cantidad: number;
  descuento: number;
};

/** Un garzón (a quien se le puede asignar la mesa). */
export type Garzon = {
  id: string;
  nombre: string;
};

/** La cuenta de un comensal: sus líneas y lo que suman. */
export type CuentaComensal = {
  id: string;
  nombre: string;
  lineas: number;
  importe: number;
};

/** Eventos del componente (HOW-6): `declare static events` en la clase. */
export type SeatPanelEventos = {
  /** La mesa se abrió. */
  'iswc-seat-panel-open': { mesa: string; garzon: string };
  /** La mesa se cerró (con lo que había que cobrar). */
  'iswc-seat-panel-close': { mesa: string; total: number };
  /** La mesa cambió de garzón. */
  'iswc-seat-panel-garzon': { mesa: string; garzon: string };
  /** El panel cambió (la mesa, el garzón, los comensales o la cuenta). */
  'iswc-seat-panel-change': {
    mesa: string;
    estado: EstadoMesaPanel;
    garzon: string;
    comensales: number;
    total: number;
  };
};
