// @contexto INDICE.md · src/js/components/iswu/reservas/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/reservas`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */


/**
 * reservation-board.schemas.ts — los tipos de `<iswc-reservation-board>`.
 *
 * La reserva es la de las reservas (la MISMA que usa el calendario): no hay una copia del tipo.
 */

/** Los eventos del componente: `declare static events` en la clase. */
import type { Reservation } from '../forms/schemas.ts';
import type { FieldReservation } from './utils/reservation-form.js';
export type ReservationBoardEvents = { /** Las reservas del día se cargaron: el día y cuántas hay. */ 'iswc-reservation-load': { fecha: string; total: number }; /** Se eligió una reserva: su id y la reserva. */ 'iswc-reservation-open': { id: string; reserva: Reservation }; /** Se cerró la ficha de una reserva: su id. */ 'iswc-reservation-close': { id: string }; /** Cambió el estado de una reserva: su id y el estado nuevo. */ 'iswc-reservation-change': { id: string; estado: string }; };

/**
 * reservation-form.schemas.ts — los tipos de `<iswc-reservation-form>`.
 */

/** El modo del formulario: alta de una reserva nueva o edicion de una que ya existe. */
export type ModeReservation = 'alta' | 'edicion';

/** Los eventos del componente: `declare static events` en la clase. */
export type ReservationFormEvents = { /** Se envio el formulario y la reserva es valida. */ 'iswc-reservation-submit': { reserva: Reservation; modo: ModeReservation }; /** Se cancelo el formulario (la reserva vuelve a como estaba). */ 'iswc-reservation-cancel': { id: string }; /** Cambio un campo del formulario. */ 'iswc-reservation-change': { campo: FieldReservation; valor: string; reserva: Reservation }; /** La reserva se guardo en la base de datos del navegador. */ 'iswc-reservation-save': { reserva: Reservation }; /** Se quiso enviar el formulario con campos que faltan o estan mal. */ 'iswc-reservation-invalid': { campos: FieldReservation[] }; };
