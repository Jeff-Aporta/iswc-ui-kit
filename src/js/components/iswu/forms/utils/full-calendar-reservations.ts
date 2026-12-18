// @contexto INDICE.md · src/components/forms/README.md
/**
 * full-calendar-reservations.ts — las reservas del calendario: su ficha, su estado y la mesa que marcan.
 *
 * Las reservas viven en la base de datos del navegador (el motor de DER, por CDN con el SHA pinado):
 * una fila por reserva.
 *
 *   id        el código de la reserva (la clave primaria).
 *   fecha     el día de la reserva (`YYYY-MM-DD`).
 *   hora      la hora (`HH:MM`).
 *   mesa      la mesa reservada (el código de la mesa).
 *   cliente   el nombre del cliente.
 *   estado    el estado de la reserva (`pendiente`, `confirmada`, `cancelada`…).
 *   turno     el turno (comida, cena…).
 *   personas  los comensales.
 *   notas     las notas de la reserva.
 *
 * Aquí vive también la lógica pura (la que se prueba sin navegador): qué reserva sigue viva, qué evento
 * pinta el calendario y qué mesas quedan reservadas en una fecha.
 */
import { engineDer } from '../../../../base/der-browser.js';
import { type CalEvent, type Reservation } from '../schemas.ts';

/** Los estados que ANNULAN la reserva: una mesa anulada no queda reservada. */
export const STATES_VOIDED = ['cancelada', 'cancelado', 'anulada', 'anulado'];

/** Las columnas de la fila de una reserva. */
const Columns = {
  id: { type: 'string', pk: true, length: 40 },
  fecha: { type: 'string', length: 10 },
  hora: { type: 'string', length: 5 },
  mesa: { type: 'string', length: 20 },
  cliente: { type: 'string', length: 80 },
  estado: { type: 'string', length: 20 },
  turno: { type: 'string', length: 20 },
  personas: { type: 'int' },
  notas: { type: 'string', length: 200 },
};

/** La entidad DER de las reservas. */
export const ENTITIES_RESERVATIONS = [
  { plural: 'reservas', singular: 'reserva', schema: { columns: { ...Columns } } },
];

/** La reserva sigue viva (no está anulada): su mesa sigue reservada. */
export function isReservationActive(reserva: Reservation): boolean {
  const estado = (reserva.estado ?? '').trim().toLowerCase();
  return !STATES_VOIDED.includes(estado);
}

/** El evento que pinta el calendario por una reserva. */
export function reservationAEvent(reserva: Reservation): CalEvent {
  return {
    id: `reserva:${reserva.id}`,
    title: reserva.cliente || '',
    date: reserva.fecha,
    start: reserva.hora,
    tipo: 'reserva',
    mesa: reserva.mesa,
    cliente: reserva.cliente,
    estado: reserva.estado,
    turno: reserva.turno,
    personas: reserva.personas,
    notas: reserva.notas,
  };
}

/** Las mesas que quedan reservadas en una fecha (las de las reservas vivas, sin repetir). */
export function tablesReservedOf(reservas: Reservation[], fecha: string): string[] {
  const mesas: string[] = [];
  for (const reserva of reservas) {
    if (reserva.fecha !== fecha) continue;
    if (!isReservationActive(reserva)) continue;
    const mesa = (reserva.mesa ?? '').trim();
    if (!mesa) continue;
    if (!mesas.includes(mesa)) mesas.push(mesa);
  }
  return mesas;
}

/** La reserva que hay en una lista por su código (`null` si no está). */
export function reservationById(reservas: Reservation[], id: string): Reservation | null {
  return reservas.find((r) => r.id === id) ?? null;
}

/** Lee las reservas de la base de datos del navegador (vacío si no hay base o si el motor falla). */
export async function readReservations(base: string): Promise<Reservation[]> {
  if (!base) return [];
  const motor = await engineDer(base, ENTITIES_RESERVATIONS);
  const filas = await motor.listar('reservas');
  return filas.map((fila) => ({
    id: String(fila['id'] ?? ''),
    fecha: String(fila['fecha'] ?? ''),
    hora: fila['hora'] == null ? undefined : String(fila['hora']),
    mesa: fila['mesa'] == null ? undefined : String(fila['mesa']),
    cliente: fila['cliente'] == null ? undefined : String(fila['cliente']),
    estado: fila['estado'] == null ? undefined : String(fila['estado']),
    turno: fila['turno'] == null ? undefined : String(fila['turno']),
    personas: fila['personas'] == null ? undefined : Number(fila['personas']),
    notas: fila['notas'] == null ? undefined : String(fila['notas']),
  }));
}

/** Guarda una reserva en la base de datos del navegador (la crea si no estaba, la actualiza si estaba). */
export async function saveReservation(base: string, reserva: Reservation): Promise<void> {
  if (!base) return;
  const motor = await engineDer(base, ENTITIES_RESERVATIONS);
  const fila = await motor.obtener('reservas', reserva.id);
  const datos = {
    id: reserva.id,
    fecha: reserva.fecha ?? '',
    hora: reserva.hora ?? '',
    mesa: reserva.mesa ?? '',
    cliente: reserva.cliente ?? '',
    estado: reserva.estado ?? 'pendiente',
    turno: reserva.turno ?? '',
    personas: reserva.personas ?? 0,
    notas: reserva.notas ?? '',
  };
  if (fila) {
    await motor.actualizar('reservas', reserva.id, datos);
    return;
  }
  await motor.insertar('reservas', datos);
}

/** Cambia el estado de una reserva en la base de datos del navegador (la crea si no estaba). */
export async function saveStateReservation(base: string, id: string, estado: string): Promise<void> {
  if (!base || !id) return;
  const motor = await engineDer(base, ENTITIES_RESERVATIONS);
  const fila = await motor.obtener('reservas', id);
  if (fila) {
    await motor.actualizar('reservas', id, { estado });
    return;
  }
  await motor.insertar('reservas', { id, fecha: '', estado });
}
