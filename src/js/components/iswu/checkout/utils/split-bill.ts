// @contexto INDICE.md · src/components/checkout/README.md
/**
 * split-bill.ts — las reglas de la división de la cuenta (SIN DOM): el reparto en partes iguales (que
 * suma EXACTAMENTE el total), el reparto por monto (lo que escribe cada persona) y el reparto de lo que
 * falta.
 *
 * Es la UNICA implementación de estas reglas: el componente las usa y las pruebas las comprueban
 * sin necesidad de un navegador.
 */
import { redondear } from '../../forms/utils/tips.js';

/** El reparto en partes iguales (la parte le toca a cada persona por igual). */
export const MODO_IGUAL = 'equal';

/** El reparto por monto (cada persona escribe lo que paga). */
export const MODO_MONTO = 'amount';

/** Los modos admitidos (en el orden en que se ofrecen). */
export const MODOS = [MODO_IGUAL, MODO_MONTO] as const;

/** El número de personas por defecto (si no se dice otro). */
export const PERSONAS_DEFECTO = 2;

/** El máximo de personas de un reparto. */
export const PERSONAS_MAXIMO = 20;

/** Un número finito (o cero). */
function numero(valor: unknown): number {
  const n = Number(valor);
  return Number.isFinite(n) ? n : 0;
}

/**
 * El número de personas de un reparto: un entero entre 1 y el máximo (lo que no es número, el defecto).
 */
export function normalizarPersonas(valor: unknown): number {
  const crudo = Number(valor);
  if (!Number.isFinite(crudo)) return PERSONAS_DEFECTO;
  const n = Math.trunc(crudo);
  if (n < 1) return 1;
  return Math.min(PERSONAS_MAXIMO, n);
}

/**
 * El reparto en partes iguales: las partes suman EXACTAMENTE el total (el resto se reparte, una unidad
 * decimal, entre las primeras personas). Con decimales 0, un total de 85000 entre 3 personas es
 * 28334, 28333 y 28333 (no 28333.33).
 */
export function repartirIgual(total: number, personas: number, decimales: number): number[] {
  const limite = Math.max(0, Math.min(6, Math.trunc(numero(decimales))));
  const gente = normalizarPersonas(personas);
  const factor = 10 ** limite;
  const unidades = Math.round(numero(total) * factor);
  const base = Math.floor(unidades / gente);
  const resto = unidades - base * gente;
  const partes: number[] = [];
  for (let i = 0; i < gente; i++) partes.push((base + (i < resto ? 1 : 0)) / factor);
  return partes;
}

/** Los importes de una lista de texto ("10000,25000"): los que no son número, cero. */
export function parsearMontos(texto: string): number[] {
  const partes = String(texto ?? '').split(',');
  const salida: number[] = [];
  for (const parte of partes) {
    const limpio = parte.trim();
    if (!limpio) continue;
    const n = Number(limpio);
    salida.push(Number.isFinite(n) ? n : 0);
  }
  return salida;
}

/** Los importes de una lista, como texto ("10000,25000"): la lista vacía, texto vacío. */
export function textoMontos(montos: readonly number[]): string {
  return montos.map((monto) => String(numero(monto))).join(',');
}

/**
 * Los importes de una lista, con el número de personas: si sobran, se recortan; si faltan, se
 * completan con cero (la persona que entra todavia no paga nada).
 */
export function ajustarMontos(montos: readonly number[], personas: number): number[] {
  const gente = normalizarPersonas(personas);
  const salida: number[] = [];
  for (let i = 0; i < gente; i++) salida.push(numero(montos[i]));
  return salida;
}

/** La suma de los importes (con los decimales del importe). */
export function sumaMontos(montos: readonly number[], decimales: number): number {
  let suma = 0;
  for (const monto of montos) suma += numero(monto);
  return redondear(suma, decimales);
}

/**
 * El reparto por monto: lo que ya está asignado y lo que falta por asignar (si sobra, lo que sobra es
 * negativo). Con `pendiente` en cero, el total queda repartido entero.
 */
export function repartoPorMonto(montos: readonly number[], total: number, decimales: number): { asignado: number; pendiente: number } {
  const asignado = sumaMontos(montos, decimales);
  const pendiente = redondear(numero(total) - asignado, decimales);
  return { asignado, pendiente };
}

/**
 * Completa el reparto: lo que falta se reparte en partes iguales entre los que NO han puesto nada (si
 * todos han puesto algo, se reparte entre todos). Si no falta nada, los importes no cambian.
 */
export function completarReparto(montos: readonly number[], total: number, decimales: number): number[] {
  const salida = montos.map((monto) => numero(monto));
  const { pendiente } = repartoPorMonto(salida, total, decimales);
  if (pendiente <= 0) return salida;
  let candidatos = salida.map((monto, i) => (monto <= 0 ? i : -1)).filter((i) => i >= 0);
  if (!candidatos.length) candidatos = salida.map((_, i) => i);
  const partes = repartirIgual(pendiente, candidatos.length, decimales);
  for (let i = 0; i < candidatos.length; i++) {
    const indice = candidatos[i]!;
    salida[indice] = redondear(salida[indice]! + partes[i]!, decimales);
  }
  return salida;
}

/**
 * Los nombres de las personas (de una lista separada por comas): los que sobran, fuera; los que faltan,
 * se dejan vacíos (el componente les pone su nombre por defecto).
 */
export function parsearNombres(texto: string): string[] {
  const partes = String(texto ?? '').split(',');
  const salida: string[] = [];
  for (const parte of partes) salida.push(parte.trim());
  return salida;
}
