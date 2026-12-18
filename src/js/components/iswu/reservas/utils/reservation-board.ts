// @contexto INDICE.md · src/js/components/iswu/reservas/README.md
/**
 * reservation-board.ts — la lógica pura de la agenda de reservas: qué reservas son del día, cómo se
 * ordenan, qué dice el filtro y cómo se cambia el estado de una.
 *
 * Aquí no hay DOM ni base de datos: la lógica se prueba sola.
 */
import { type Reservation } from '../../forms/schemas.ts';

/** La fecha de hoy (ISO, `YYYY-MM-DD`) en la zona local. */
export function TodayDate(): string {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${hoy.getFullYear()}-${mes}-${dia}`;
}

/** Las reservas del día (las vacías si el día no tiene). */
export function DateReservations(reservas: readonly Reservation[], fecha: string): Reservation[] {
  if (!fecha) return [...reservas];
  return reservas.filter((reserva) => (reserva.fecha ?? '') === fecha);
}

/** Las reservas ordenadas por hora (y, a la misma hora, por cliente). */
export function sortByTime(reservas: readonly Reservation[]): Reservation[] {
  return [...reservas].sort((a, b) => {
    const timeA = (a.hora ?? '').trim();
    const timeB = (b.hora ?? '').trim();
    if (timeA !== timeB) return timeA < timeB ? -1 : 1;
    return (a.cliente ?? '').localeCompare(b.cliente ?? '', 'es');
  });
}

/** Las reservas que pasan el filtro de estado (vacío = todas). */
export function filterByState(reservas: readonly Reservation[], estado: string): Reservation[] {
  const pedido = estado.trim().toLowerCase();
  if (!pedido) return [...reservas];
  return reservas.filter((reserva) => (reserva.estado ?? '').trim().toLowerCase() === pedido);
}

/** Las reservas que pasan el filtro de turno (vacío = todas). */
export function filterByShift(reservas: readonly Reservation[], turno: string): Reservation[] {
  const pedido = turno.trim().toLowerCase();
  if (!pedido) return [...reservas];
  return reservas.filter((reserva) => (reserva.turno ?? '').trim().toLowerCase() === pedido);
}

/** Los estados que hay en las reservas (sin repetir, ordenados). */
export function statesPresent(reservas: readonly Reservation[]): string[] {
  const estados: string[] = [];
  for (const reserva of reservas) {
    const estado = (reserva.estado ?? '').trim();
    if (!estado) continue;
    if (!estados.includes(estado)) estados.push(estado);
  }
  return estados.sort((a, b) => a.localeCompare(b, 'es'));
}

/** Los turnos que hay en las reservas (sin repetir, ordenados). */
export function shiftsPresent(reservas: readonly Reservation[]): string[] {
  const shifts: string[] = [];
  for (const reserva of reservas) {
    const turno = (reserva.turno ?? '').trim();
    if (!turno) continue;
    if (!shifts.includes(turno)) shifts.push(turno);
  }
  return shifts.sort((a, b) => a.localeCompare(b, 'es'));
}

/** La etiqueta de un estado (la primera letra en mayúscula). */
export function StateLabel(estado: string): string {
  const texto = estado.trim();
  if (!texto) return '';
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** La fecha en texto (el día de la semana y el día del mes). */
export function formatsDate(fecha: string, locale: string): string {
  if (!fecha) return '';
  const moment = new Date(`${fecha}T00:00:00`);
  if (Number.isNaN(moment.getTime())) return fecha;
  return moment.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
}

/** La lista de reservas con el estado de una cambiado (una copia: la original no se toca). */
export function withState(reservas: readonly Reservation[], id: string, estado: string): Reservation[] {
  return reservas.map((reserva) => (reserva.id === id ? { ...reserva, estado } : reserva));
}
