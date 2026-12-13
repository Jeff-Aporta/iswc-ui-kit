// @contexto INDICE.md · src/js/components/iswu/reservas/README.md
/**
 * reservation-board.schemas.ts — los tipos de `<iswc-reservation-board>`.
 *
 * La reserva es la de las reservas (la MISMA que usa el calendario): no hay una copia del tipo.
 */
import type { Reserva } from '../../forms/schemas/full-calendar.schemas.js';

/** Los eventos del componente: `declare static events` en la clase. */
export type ReservationBoardEventos = {
  /** Las reservas del día se cargaron: el día y cuántas hay. */
  'iswc-reservation-load': { fecha: string; total: number };
  /** Se eligió una reserva: su id y la reserva. */
  'iswc-reservation-open': { id: string; reserva: Reserva };
  /** Se cerró la ficha de una reserva: su id. */
  'iswc-reservation-close': { id: string };
  /** Cambió el estado de una reserva: su id y el estado nuevo. */
  'iswc-reservation-change': { id: string; estado: string };
};
