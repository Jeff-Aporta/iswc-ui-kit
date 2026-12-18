// @contexto INDICE.md · src/components/reservas/README.md
/**
 * reservation-form.ts — las reglas del formulario de reservas (SIN DOM): los campos de la reserva, su
 * limpieza, la validacion y las listas de opciones (las mesas, los turnos y los clientes).
 *
 * Es la UNICA implementacion de estas reglas: el componente las usa y las pruebas las comprueban sin
 * necesidad de un navegador.
 *
 * La entidad de la reserva (la tabla `reservas` del motor de DER) NO vive aqui: es la que ya usa el
 * calendario (`forms/utils/full-calendar-reservations.ts`). Una sola definicion para las dos piezas.
 */
import { type Reservation } from '../../forms/schemas.ts';

/** Los campos que escribe la persona (los del formulario). */
export type FieldReservation = 'fecha' | 'hora' | 'mesa' | 'turno' | 'cliente' | 'personas' | 'notas';

/** El codigo del error de un campo (la pieza lo traduce con `t()`). */
export type CodeError = 'obligatorio' | 'fecha' | 'hora' | 'personas' | 'notas';

/** Los errores de la reserva (un campo por cada error). */
export type ErrorsReservation = Partial<Record<FieldReservation, CodeError>>;

/** Una opcion de una lista (la mesa, el turno o el cliente). */
export type OptionReservation = { /** El identificador de la opcion (lo que se guarda). */ id: string; /** El texto que se ve. */ texto: string; /** El detalle (el sector de la mesa, el telefono del cliente). */ detalle: string; };

/** Los campos del formulario, en el orden en que se ven. */
export const FIELDS_RESERVATION: readonly FieldReservation[] = ['fecha', 'hora', 'mesa', 'turno', 'cliente', 'personas', 'notas'];

/** La reserva vacia (la que se ve cuando no hay ninguna). */
export const RESERVATION_EMPTY: Reservation = {
  id: '',
  fecha: '',
  hora: '',
  mesa: '',
  turno: '',
  cliente: '',
  estado: 'pendiente',
  personas: 0,
  notas: '',
};

/** El texto limpio (lo que llega como texto o como numero). */
export function texto(valor: unknown): string {
  if (valor === null || valor === undefined) return '';
  return String(valor).trim();
}

/** La reserva limpia (de la base de datos o de la propiedad: se leen los dos nombres). */
export function normalizeReservation(crudo: Partial<Reservation> | Record<string, unknown> | null | undefined): Reservation {
  const datos = (crudo ?? {}) as Record<string, unknown>;
  const personas = Number(datos['personas']);
  return {
    id: texto(datos['id']),
    fecha: texto(datos['fecha']),
    hora: texto(datos['hora']),
    mesa: texto(datos['mesa']),
    turno: texto(datos['turno']),
    cliente: texto(datos['cliente']),
    estado: texto(datos['estado']) || 'pendiente',
    personas: Number.isFinite(personas) && personas > 0 ? personas : 0,
    notas: texto(datos['notas']),
  };
}

/** `true` cuando la fecha es un dia real (`YYYY-MM-DD`). */
export function dateValid(valor: string): boolean {
  const limpio = texto(valor);
  const coincidencia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(limpio);
  if (!coincidencia) return false;
  const anio = Number(coincidencia[1]);
  const mes = Number(coincidencia[2]);
  const dia = Number(coincidencia[3]);
  if (mes < 1 || mes > 12) return false;
  if (dia < 1 || dia > 31) return false;
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia;
}

/** `true` cuando la hora es real (`HH:MM`). */
export function timeValid(valor: string): boolean {
  const coincidencia = /^(\d{2}):(\d{2})$/.exec(texto(valor));
  if (!coincidencia) return false;
  const horas = Number(coincidencia[1]);
  const minutos = Number(coincidencia[2]);
  return horas >= 0 && horas <= 23 && minutos >= 0 && minutos <= 59;
}

/** Los errores de la reserva (los campos que faltan o que estan mal). */
export function validateReservation(reserva: Partial<Reservation> | null | undefined): ErrorsReservation {
  const limpio = normalizeReservation(reserva ?? {});
  const errores: ErrorsReservation = {};
  if (!limpio.fecha) errores.fecha = 'obligatorio';
  else if (!dateValid(limpio.fecha)) errores.fecha = 'fecha';
  if (!limpio.hora) errores.hora = 'obligatorio';
  else if (!timeValid(limpio.hora)) errores.hora = 'hora';
  if (!limpio.mesa) errores.mesa = 'obligatorio';
  if (!limpio.turno) errores.turno = 'obligatorio';
  if (!limpio.cliente) errores.cliente = 'obligatorio';
  const personas = limpio.personas ?? 0;
  if (personas > 0 && !Number.isInteger(personas)) errores.personas = 'personas';
  if ((limpio.notas ?? '').length > 200) errores.notas = 'notas';
  return errores;
}

/** `true` cuando la reserva no tiene errores. */
export function reservationValid(reserva: Partial<Reservation> | null | undefined): boolean {
  return Object.keys(validateReservation(reserva)).length === 0;
}

/** Los campos con error (en el orden del formulario). */
export function fieldsWithError(errores: ErrorsReservation | null | undefined): FieldReservation[] {
  const lista = errores ?? {};
  return FIELDS_RESERVATION.filter((campo) => lista[campo] !== undefined);
}

/** La mesa que se escribe (la que se elige o la que se teclea). */
export function tablesOptions(lista: readonly Record<string, unknown>[] | null | undefined): OptionReservation[] {
  return opciones(lista, ['numero', 'id'], ['sector']);
}

/** El turno que se escribe (el que se elige o el que se teclea). */
export function shiftsOptions(lista: readonly Record<string, unknown>[] | null | undefined): OptionReservation[] {
  return opciones(lista, ['nombre', 'id'], []);
}

/** El cliente que se escribe (el que se elige o el que se teclea). */
export function clientsOptions(lista: readonly Record<string, unknown>[] | null | undefined): OptionReservation[] {
  return opciones(lista, ['nombre', 'id'], ['telefono']);
}

/** Las opciones de una lista (el texto sale del primer campo que exista). */
function opciones(lista: readonly Record<string, unknown>[] | null | undefined, textos: string[], detalles: string[]): OptionReservation[] {
  if (!Array.isArray(lista)) return [];
  const salida: OptionReservation[] = [];
  for (const item of lista) {
    if (!item || typeof item !== 'object') continue;
    const id = texto(item['id']);
    const nombre = textos.map((campo) => texto(item[campo])).find((valor) => valor !== '') ?? '';
    if (!id && !nombre) continue;
    const detalle = detalles.map((campo) => texto(item[campo])).find((valor) => valor !== '') ?? '';
    salida.push({ id: id || nombre, texto: nombre || id, detalle });
  }
  return salida;
}

/** El identificador de una reserva nueva (el que se guarda). */
export function newIdReservation(): string {
  const marca = Date.now().toString(36);
  const azar = Math.random().toString(36).slice(2, 6);
  return `res-${marca}-${azar}`;
}
