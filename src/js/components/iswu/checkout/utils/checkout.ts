// @contexto INDICE.md · src/js/components/checkout/README.md
/**
 * checkout.ts — las reglas del cobro (SIN DOM): los métodos de pago, el descuento, la propina y el resumen.
 *
 * Es la UNICA implementación de estas reglas: el componente las usa y las pruebas las comprueban
 * sin necesidad de un navegador.
 */
import { redondear } from '../../forms/utils/tips.js';
import type { EstadoCobro, MetodoPago, ResumenCobro } from '../schemas/checkout-sheet.schemas.js';

/** Las formas de pago de siempre (si la lista que llega está vacía). */
export const METODOS_POR_DEFECTO: readonly MetodoPago[] = [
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
export function normalizarMetodos(lista: readonly unknown[] | null | undefined): MetodoPago[] {
  const entrada = Array.isArray(lista) ? lista : [];
  const salida: MetodoPago[] = [];
  const vistos = new Set<string>();
  for (const item of entrada) {
    if (!item || typeof item !== 'object') continue;
    const bruto = item as Record<string, unknown>;
    const id = texto(bruto['id']);
    const nombre = texto(bruto['nombre']);
    if (!id || !nombre || vistos.has(id)) continue;
    vistos.add(id);
    const nota = texto(bruto['nota']);
    salida.push({ id, nombre, nota: nota || undefined });
  }
  if (salida.length) return salida;
  return METODOS_POR_DEFECTO.map((metodo) => ({ ...metodo }));
}

/** El método con ese identificador (o `null` si no está en la lista). */
export function metodoDeId(metodos: readonly MetodoPago[], id: string): MetodoPago | null {
  const limpio = texto(id);
  return metodos.find((metodo) => metodo.id === limpio) ?? null;
}

/** El identificador del método elegido: si el que llega no está en la lista, el primero. */
export function normalizarMetodoId(metodos: readonly MetodoPago[], id: string): string {
  const elegido = metodoDeId(metodos, id);
  if (elegido) return elegido.id;
  return metodos[0]?.id ?? '';
}

/** El descuento que se aplica: nunca mayor que el consumo y nunca negativo. */
export function limitarDescuento(consumo: number, descuento: number): number {
  const base = Math.max(0, numero(consumo));
  return Math.min(Math.max(0, numero(descuento)), base);
}

/** La propina de un porcentaje (sobre la base, que nunca es negativa). */
export function calcularPropina(base: number, porcentaje: number): number {
  const pct = Math.max(0, numero(porcentaje));
  return (Math.max(0, numero(base)) * pct) / 100;
}

/**
 * El resumen del cobro: el consumo, el descuento (acotado), la propina (por importe o por porcentaje) y
 * el total. La base de la propina por porcentaje es el consumo menos el descuento, y la propina nunca
 * pasa de esa base (sin consumo no hay propina).
 */
export function calcularResumen(entrada: {
  consumo?: number;
  descuento?: number;
  propina?: number;
  propinaPorcentaje?: number;
  currency?: string;
  decimals?: number;
}): ResumenCobro {
  const consumo = Math.max(0, numero(entrada?.consumo));
  const descuento = limitarDescuento(consumo, numero(entrada?.descuento));
  const base = consumo - descuento;
  const pct = Math.max(0, numero(entrada?.propinaPorcentaje));
  const pedida = pct > 0 ? calcularPropina(base, pct) : Math.max(0, numero(entrada?.propina));
  const decimales = entrada?.decimals === undefined ? 2 : Math.max(0, Math.trunc(numero(entrada.decimals)));
  const propina = redondear(Math.min(pedida, base), decimales);
  const currency = texto(entrada?.currency) || 'USD';
  return { consumo, descuento, propina, total: redondear(base + propina, decimales), base, currency };
}

/** El estado que hay en la base de datos del navegador (una fila del motor de DER). */
export function estadoDesdeFila(fila: Record<string, unknown> | null | undefined): EstadoCobro {
  const bruto = fila ?? {};
  return {
    metodo: texto(bruto['metodo']),
    descuento: Math.max(0, numero(bruto['descuento'])),
    propina: Math.max(0, numero(bruto['propina'])),
    propinaPorcentaje: Math.max(0, numero(bruto['propinaPorcentaje'])),
  };
}

/** La fila que se guarda en la base de datos del navegador. */
export function filaDesdeEstado(estado: EstadoCobro): Record<string, unknown> {
  return {
    id: 'estado',
    metodo: estado.metodo,
    descuento: estado.descuento,
    propina: estado.propina,
    propinaPorcentaje: estado.propinaPorcentaje,
  };
}
