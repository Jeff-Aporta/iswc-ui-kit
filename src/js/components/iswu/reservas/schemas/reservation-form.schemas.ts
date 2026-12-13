// @contexto INDICE.md · src/components/reservas/README.md
/**
 * reservation-form.schemas.ts — los tipos de `<iswc-reservation-form>`.
 */
import type { Reserva } from '../../forms/schemas/full-calendar.schemas.js';
import type { CampoReserva } from '../utils/reservation-form.js';

/** El modo del formulario: alta de una reserva nueva o edicion de una que ya existe. */
export type ModoReserva = 'alta' | 'edicion';

/** Los eventos del componente: `declare static events` en la clase. */
export type ReservationFormEventos = {
  /** Se envio el formulario y la reserva es valida. */
  'iswc-reservation-submit': { reserva: Reserva; modo: ModoReserva };
  /** Se cancelo el formulario (la reserva vuelve a como estaba). */
  'iswc-reservation-cancel': { id: string };
  /** Cambio un campo del formulario. */
  'iswc-reservation-change': { campo: CampoReserva; valor: string; reserva: Reserva };
  /** La reserva se guardo en la base de datos del navegador. */
  'iswc-reservation-save': { reserva: Reserva };
  /** Se quiso enviar el formulario con campos que faltan o estan mal. */
  'iswc-reservation-invalid': { campos: CampoReserva[] };
};
