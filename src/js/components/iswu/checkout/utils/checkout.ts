// @contexto INDICE.md · src/js/components/checkout/README.md
/**
 * checkout.ts — las reglas del cobro (SIN DOM): los métodos de pago, el descuento, la propina y el resumen.
 *
 * Es la UNICA implementación de estas reglas: el componente las usa y las pruebas las comprueban
 * sin necesidad de un navegador.
 */
import { redondear } from '../../forms/utils/tips.js';
import { type ChargeState, type MethodPayment, type SummaryCharge } from '../schemas.ts';

/** Las formas de pago de siempre (si la lista que llega está vacía). */
export const METHODS_BY_DEFAULT: readonly MethodPayment[] = [
  { id: 'efectivo', nombre: 'Efectivo' },
  { id: 'tarjeta', nombre: 'Tarjeta' },
  { id: 'transferencia', nombre: 'Transferencia' },
];

/** Un número finito (o cero). */
function numero(valor: unknown): number {
  const n = Number(valor);
  return Number.isFinite(n) ? n : 0;
}

/** El texto limpio de un valor (nunca `undefined`). */
function texto(valor: unknown): string {
  return String(valor ?? '').trim();
}

/**
 * Los métodos de pago que llegan, ya en forma: los que no tienen identificador o nombre, fuera; los que
 * repiten identificador, fuera; si no queda ninguno, se usan los de siempre.
 */
export function normalizeMethods(lista: readonly unknown[] | null | undefined): MethodPayment[] {
  const entrada = Array.isArray(lista) ? lista : [];
  const salida: MethodPayment[] = [];
  const vistos = new Set<string>();
  for (const item of entrada) {
    if (!item || typeof item !== 'object') continue;
    const gross = item as Record<string, unknown>;
    const id = texto(gross['id']);
    const nombre = texto(gross['nombre']);
    if (!id || !nombre || vistos.has(id)) continue;
    vistos.add(id);
    const nota = texto(gross['nota']);
    salida.push({ id, nombre, nota: nota || undefined });
  }
  if (salida.length) return salida;
  return METHODS_BY_DEFAULT.map((metodo) => ({ ...metodo }));
}

/** El método con ese identificador (o `null` si no está en la lista). */
export function IdMethod(metodos: readonly MethodPayment[], id: string): MethodPayment | null {
  const limpio = texto(id);
  return metodos.find((metodo) => metodo.id === limpio) ?? null;
}

/** El identificador del método elegido: si el que llega no está en la lista, el primero. */
export function normalizeMethodId(metodos: readonly MethodPayment[], id: string): string {
  const elegido = IdMethod(metodos, id);
  if (elegido) return elegido.id;
  return metodos[0]?.id ?? '';
}

/** El descuento que se aplica: nunca mayor que el consumo y nunca negativo. */
export function limitDiscount(consumo: number, descuento: number): number {
  const base = Math.max(0, numero(consumo));
  return Math.min(Math.max(0, numero(descuento)), base);
}

/** La propina de un porcentaje (sobre la base, que nunca es negativa). */
export function calculateTip(base: number, porcentaje: number): number {
  const pct = Math.max(0, numero(porcentaje));
  return (Math.max(0, numero(base)) * pct) / 100;
}

/**
 * El resumen del cobro: el consumo, el descuento (acotado), la propina (por importe o por porcentaje) y
 * el total. La base de la propina por porcentaje es el consumo menos el descuento, y la propina nunca
 * pasa de esa base (sin consumo no hay propina).
 */
export function calculateSummary(entrada: {
  consumo?: number;
  descuento?: number;
  propina?: number;
  propinaPorcentaje?: number;
  currency?: string;
  decimals?: number;
}): SummaryCharge {
  const consumo = Math.max(0, numero(entrada?.consumo));
  const descuento = limitDiscount(consumo, numero(entrada?.descuento));
  const base = consumo - descuento;
  const pct = Math.max(0, numero(entrada?.propinaPorcentaje));
  const pedida = pct > 0 ? calculateTip(base, pct) : Math.max(0, numero(entrada?.propina));
  const decimales = entrada?.decimals === undefined ? 2 : Math.max(0, Math.trunc(numero(entrada.decimals)));
  const propina = redondear(Math.min(pedida, base), decimales);
  const currency = texto(entrada?.currency) || 'USD';
  return { consumo, descuento, propina, total: redondear(base + propina, decimales), base, currency };
}

/** El estado que hay en la base de datos del navegador (una fila del motor de DER). */
export function fromRowState(fila: Record<string, unknown> | null | undefined): ChargeState {
  const gross = fila ?? {};
  return {
    metodo: texto(gross['metodo']),
    descuento: Math.max(0, numero(gross['descuento'])),
    propina: Math.max(0, numero(gross['propina'])),
    propinaPorcentaje: Math.max(0, numero(gross['propinaPorcentaje'])),
  };
}

/** La fila que se guarda en la base de datos del navegador. */
export function rowFromState(estado: ChargeState): Record<string, unknown> {
  return {
    id: 'estado',
    metodo: estado.metodo,
    descuento: estado.descuento,
    propina: estado.propina,
    propinaPorcentaje: estado.propinaPorcentaje,
  };
}
