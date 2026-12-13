// @contexto INDICE.md · src/components/ventas/README.md
/**
 * order-void.ts — las reglas de la anulacion de una orden (SIN DOM): los estados, el motivo, cuando se
 * puede anular y que pasa con los pagos.
 *
 * Es la UNICA implementacion de estas reglas: el componente las usa y las pruebas las comprueban sin
 * necesitar un navegador.
 */
import type { EstadoOrden, Pago } from '../schemas/order-void.schemas.js';

/** Los estados de la orden. */
export const ESTADOS_ORDEN = ['abierta', 'cerrada', 'anulada'] as const;

/** Los estados de un pago. */
export const ESTADOS_PAGO = ['pagado', 'pendiente', 'anulado', 'revertido'] as const;

/** El estado al que vuelven los pagos cuando se anula la orden. */
export const ESTADO_REINICIO = 'pendiente';

/** Los motivos que se aceptan en espanol (la app y el catalogo los usan). */
const ALIAS_ESTADO: Record<string, EstadoOrden> = {
  abierta: 'abierta',
  open: 'abierta',
  cerrada: 'cerrada',
  closed: 'cerrada',
  anulada: 'anulada',
  anulado: 'anulada',
  void: 'anulada',
  cancelada: 'anulada',
};

/** El estado de la orden (lo que no se conoce es `abierta`). */
export function normalizarEstado(estado: unknown): EstadoOrden {
  const clave = String(estado ?? '').trim().toLowerCase();
  return ALIAS_ESTADO[clave] ?? 'abierta';
}

/** El motivo limpio (sin espacios de sobra). */
export function limpiarMotivo(motivo: unknown): string {
  return String(motivo ?? '').replace(/\s+/g, ' ').trim();
}

/** El motivo minimo que se acepta (cinco caracteres: el motivo dice algo). */
export const MOTIVO_MINIMO = 5;

/** `true` cuando el motivo sirve para anular (no esta vacio y dice algo). */
export function motivoValido(motivo: unknown): boolean {
  return limpiarMotivo(motivo).length >= MOTIVO_MINIMO;
}

/** `true` cuando la orden se puede anular (esta cerrada y no esta anulada todavia). */
export function puedeAnular(estado: EstadoOrden, anulada: boolean): boolean {
  if (anulada) return false;
  return estado === 'cerrada';
}

/** Los pagos de la lista (limpios: los que no tienen datos no cuentan). */
export function normalizarPagos(pagos: unknown): Pago[] {
  if (!Array.isArray(pagos)) return [];
  const salida: Pago[] = [];
  for (const bruto of pagos) {
    if (!bruto || typeof bruto !== 'object') continue;
    const pago = bruto as Record<string, unknown>;
    const id = String(pago['id'] ?? '').trim();
    if (!id) continue;
    const monto = Number(pago['monto'] ?? 0);
    salida.push({
      id,
      metodo: String(pago['metodo'] ?? '').trim(),
      monto: Number.isFinite(monto) ? monto : 0,
      estado: String(pago['estado'] ?? 'pagado').trim().toLowerCase(),
    });
  }
  return salida;
}

/** Los pagos que se reinician (vuelven a `pendiente`: se pueden cobrar otra vez). */
export function reiniciarPagos(pagos: Pago[]): Pago[] {
  return pagos.map((pago) => ({ ...pago, estado: ESTADO_REINICIO }));
}

/** Lo que ya se ha cobrado (los pagos `pagado`: los anulados y los pendientes no cuentan). */
export function totalPagado(pagos: Pago[]): number {
  let total = 0;
  for (const pago of pagos) {
    if (pago.estado !== 'pagado') continue;
    total += pago.monto;
  }
  return total;
}

/** El total de los pagos (los que cuentan, sin los anulados). */
export function totalPagos(pagos: Pago[]): number {
  let total = 0;
  for (const pago of pagos) {
    if (pago.estado === 'anulado') continue;
    total += pago.monto;
  }
  return total;
}

/** `true` cuando el pago ya esta pagado (para pintarlo distinto). */
export function pagoPagado(pago: Pago): boolean {
  return pago.estado === 'pagado';
}
