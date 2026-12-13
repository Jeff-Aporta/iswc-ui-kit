// @contexto INDICE.md · src/js/components/iswu/reservas/README.md
/**
 * reservation-board.ts — la lógica pura de la agenda de reservas: qué reservas son del día, cómo se
 * ordenan, qué dice el filtro y cómo se cambia el estado de una.
 *
 * Aquí no hay DOM ni base de datos: la lógica se prueba sola.
 */
import type { Reserva } from '../../forms/schemas/full-calendar.schemas.js';

/** La fecha de hoy (ISO, `YYYY-MM-DD`) en la zona local. */
export function fechaDeHoy(): string {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${hoy.getFullYear()}-${mes}-${dia}`;
}

/** Las reservas del día (las vacías si el día no tiene). */
export function reservasDeFecha(reservas: readonly Reserva[], fecha: string): Reserva[] {
  if (!fecha) return [...reservas];
  return reservas.filter((reserva) => (reserva.fecha ?? '') === fecha);
}

/** Las reservas ordenadas por hora (y, a la misma hora, por cliente). */
export function ordenarPorHora(reservas: readonly Reserva[]): Reserva[] {
  return [...reservas].sort((a, b) => {
    const horaA = (a.hora ?? '').trim();
    const horaB = (b.hora ?? '').trim();
    if (horaA !== horaB) return horaA < horaB ? -1 : 1;
    return (a.cliente ?? '').localeCompare(b.cliente ?? '', 'es');
  });
}

/** Las reservas que pasan el filtro de estado (vacío = todas). */
export function filtrarPorEstado(reservas: readonly Reserva[], estado: string): Reserva[] {
  const pedido = estado.trim().toLowerCase();
  if (!pedido) return [...reservas];
  return reservas.filter((reserva) => (reserva.estado ?? '').trim().toLowerCase() === pedido);
}

/** Las reservas que pasan el filtro de turno (vacío = todas). */
export function filtrarPorTurno(reservas: readonly Reserva[], turno: string): Reserva[] {
  const pedido = turno.trim().toLowerCase();
  if (!pedido) return [...reservas];
  return reservas.filter((reserva) => (reserva.turno ?? '').trim().toLowerCase() === pedido);
}

/** Los estados que hay en las reservas (sin repetir, ordenados). */
export function estadosPresentes(reservas: readonly Reserva[]): string[] {
  const estados: string[] = [];
  for (const reserva of reservas) {
    const estado = (reserva.estado ?? '').trim();
    if (!estado) continue;
    if (!estados.includes(estado)) estados.push(estado);
  }
  return estados.sort((a, b) => a.localeCompare(b, 'es'));
}

/** Los turnos que hay en las reservas (sin repetir, ordenados). */
export function turnosPresentes(reservas: readonly Reserva[]): string[] {
  const turnos: string[] = [];
  for (const reserva of reservas) {
    const turno = (reserva.turno ?? '').trim();
    if (!turno) continue;
    if (!turnos.includes(turno)) turnos.push(turno);
  }
  return turnos.sort((a, b) => a.localeCompare(b, 'es'));
}

/** La etiqueta de un estado (la primera letra en mayúscula). */
export function etiquetaDeEstado(estado: string): string {
  const texto = estado.trim();
  if (!texto) return '';
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** La fecha en texto (el día de la semana y el día del mes). */
export function formateaFecha(fecha: string, locale: string): string {
  if (!fecha) return '';
  const momento = new Date(`${fecha}T00:00:00`);
  if (Number.isNaN(momento.getTime())) return fecha;
  return momento.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
}

/** La lista de reservas con el estado de una cambiado (una copia: la original no se toca). */
export function conEstado(reservas: readonly Reserva[], id: string, estado: string): Reserva[] {
  return reservas.map((reserva) => (reserva.id === id ? { ...reserva, estado } : reserva));
}
