// @contexto INDICE.md · src/components/kds/README.md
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
