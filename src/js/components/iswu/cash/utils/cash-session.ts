// @contexto INDICE.md · src/js/components/iswu/cash/README.md
/**
 * cash-session.ts — las reglas del turno y la caja (SIN DOM): abrir el turno con su efectivo
 * inicial, sumar los movimientos del turno, calcular lo que se espera en caja y cerrar (X y Z).
 *
 * Es la UNICA implementación de estas reglas: el componente las usa y las pruebas las comprueban
 * sin necesidad de un navegador.
 */
import type { CashMovement, CashSessionSummary } from '../schemas/cash-session.schemas.js';

/** Los tipos de movimiento que el turno entiende. */
export const TIPOS_MOVIMIENTO = ['sale', 'payment', 'in', 'out'] as const;

/** Los estados de la sesión de caja. */
export const ESTADOS_SESION = ['closed', 'open', 'counting', 'closedX', 'closedZ'] as const;

/** Un importe que sea un número de verdad (ni NaN, ni infinito). */
export function numero(valor: unknown): number {
  const n = Number(valor);
  return Number.isFinite(n) ? n : 0;
}

/** El estado de la sesión, limpio (uno de los que el turno entiende). */
export function normalizarEstado(valor: unknown): (typeof ESTADOS_SESION)[number] {
  const texto = String(valor ?? '').trim().toLowerCase();
  const encontrado = ESTADOS_SESION.find((e) => e.toLowerCase() === texto);
  return encontrado ?? 'closed';
}

/**
 * Los movimientos del turno, limpios: sin id repetido, con el importe en número y el tipo
 * reconocido (lo que no se reconoce es un ingreso de caja, que siempre suma).
 */
export function normalizarMovimientos(movimientos: readonly unknown[] | null | undefined): CashMovement[] {
  const salida: CashMovement[] = [];
  const vistos = new Set<string>();
  for (const crudo of movimientos ?? []) {
    if (!crudo || typeof crudo !== 'object') continue;
    const fila = crudo as Record<string, unknown>;
    const id = String(fila['id'] ?? '').trim();
    if (!id || vistos.has(id)) continue;
    vistos.add(id);
    const tipo = String(fila['type'] ?? '').trim().toLowerCase();
    salida.push({
      id,
      type: (TIPOS_MOVIMIENTO as readonly string[]).includes(tipo) ? tipo : 'in',
      amount: numero(fila['amount']),
      note: String(fila['note'] ?? '').trim(),
    });
  }
  return salida;
}

/**
 * El resumen del turno: lo que entró, lo que salió y lo que se espera en caja.
 *
 * El efectivo esperado es el inicial MAS las ventas en efectivo, los ingresos de caja, MENOS los
 * egresos de caja. Los pagos de otros medios (tarjeta o transferencia) NO cuentan: no son efectivo.
 */
export function resumenTurno(entrada: {
  opening: number;
  movements: readonly CashMovement[];
  counted?: number;
}): CashSessionSummary {
  const opening = numero(entrada.opening);
  let sales = 0;
  let payments = 0;
  let cashIn = 0;
  let cashOut = 0;
  for (const mov of entrada.movements) {
    const importe = numero(mov.amount);
    if (mov.type === 'sale') sales += importe;
    else if (mov.type === 'payment') payments += importe;
    else if (mov.type === 'out') cashOut += importe;
    else cashIn += importe;
  }
  const expected = opening + sales + cashIn - cashOut;
  const counted = numero(entrada.counted);
  return {
    opening,
    sales,
    payments,
    cashIn,
    cashOut,
    expected,
    counted,
    difference: counted - expected,
  };
}

/** `true` cuando el turno está abierto (se puede abrir el arqueo y cerrar). */
export function estaAbierto(estado: string): boolean {
  const limpio = normalizarEstado(estado);
  return limpio === 'open' || limpio === 'counting';
}

/**
 * `true` cuando el turno ya se cerró con X o con Z (no se puede volver a abrir ni a cerrar).
 * El estado `closed` es el de un turno que aun no se ha abierto: ese SI se puede abrir.
 */
export function estaCerrado(estado: string): boolean {
  const limpio = normalizarEstado(estado);
  return limpio === 'closedX' || limpio === 'closedZ';
}

/** El motivo por el que no se puede abrir el turno (o `null` si se puede). */
export function motivoDeAbrir(estado: string, yaAbierto: boolean): string | null {
  if (yaAbierto) return 'El turno ya está abierto';
  if (estaCerrado(estado)) return 'El turno ya está cerrado';
  return null;
}

/** El motivo por el que no se puede cerrar el turno (o `null` si se puede). */
export function motivoDeCerrar(estado: string, hayMovimientos: boolean): string | null {
  if (estaCerrado(estado)) return 'El turno ya está cerrado';
  if (!estaAbierto(estado)) return 'El turno no está abierto';
  if (!hayMovimientos) return 'El turno no tiene movimientos';
  return null;
}
