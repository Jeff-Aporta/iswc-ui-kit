// @contexto INDICE.md · src/components/forms/README.md
/**
 * tips.ts — la aritmética de la propina (SIN DOM): el porcentaje sobre el consumo, el importe
 * que le corresponde y el porcentaje que representa un importe escrito.
 *
 * Es la UNICA implementación de estas reglas: el componente las usa y las pruebas las comprueban
 * sin necesidad de un navegador.
 */

/** El modo de la propina: por porcentaje sobre el consumo o por importe escrito. */
export const MODO_PORCENTAJE = 'percent';

/** El modo de la propina por importe escrito. */
export const MODO_IMPORTE = 'amount';

/** Los modos admitidos (en el orden en que se ofrecen). */
export const MODOS = [MODO_PORCENTAJE, MODO_IMPORTE] as const;

/** Los porcentajes sugeridos por defecto (los botones rápidos). */
export const SUGERENCIAS_DEFECTO = '5,10,15,20';

/** El porcentaje por defecto (el que se aplica cuando no se dice otro). */
export const PORCENTAJE_DEFECTO = 10;

/**
 * Redondea a los decimales del importe (los decimales de la moneda).
 */
export function redondear(valor: number, decimales: number): number {
  const limite = Math.max(0, Math.min(6, Math.trunc(Number(decimales))));
  const numero = Number.isFinite(valor) ? valor : 0;
  if (limite === 0) return Math.round(numero);
  return Number(numero.toFixed(limite));
}

/**
 * El importe de la propina que sale del consumo y del porcentaje (con los decimales del importe).
 */
export function propinaDesdePorcentaje(consumo: number, percent: number, decimales: number): number {
  const base = Number.isFinite(consumo) ? consumo : 0;
  const pct = limitarPorcentaje(percent);
  return redondear((base * pct) / 100, decimales);
}

/**
 * El porcentaje que representa un importe sobre el consumo (0 si no hay consumo).
 * El resultado tiene un decimal (10.5 %).
 */
export function porcentajeDesdeImporte(consumo: number, importe: number): number {
  const base = Number.isFinite(consumo) ? consumo : 0;
  const monto = Number.isFinite(importe) ? importe : 0;
  if (base <= 0) return 0;
  return Math.round((monto / base) * 1000) / 10;
}

/**
 * Acota un porcentaje al rango util (0 a 100). Lo que no es numero, 0.
 */
export function limitarPorcentaje(percent: number): number {
  const numero = Number(percent);
  if (!Number.isFinite(numero)) return 0;
  if (numero < 0) return 0;
  if (numero > 100) return 100;
  return numero;
}

/**
 * Los porcentajes sugeridos de una lista separada por comas ("5,10,15,20").
 * Se descartan los que no son numeros y se repiten los que se repiten.
 */
export function parsearSugerencias(texto: string): number[] {
  const partes = String(texto ?? '').split(',');
  const salida: number[] = [];
  for (const parte of partes) {
    const limpio = parte.trim();
    if (!limpio) continue;
    const numero = Number(limpio);
    if (!Number.isFinite(numero)) continue;
    const pct = limitarPorcentaje(numero);
    if (!salida.includes(pct)) salida.push(pct);
  }
  return salida;
}

/**
 * El texto escrito como porcentaje: solo digitos y un separador decimal (coma o punto),
 * con el valor acotado al rango util (0 a 100).
 */
export function analizarPorcentaje(texto: string): { texto: string; valor: number } {
  const limpio = String(texto ?? '').replace(/[^\d,.]/g, '');
  if (!limpio) return { texto: '', valor: 0 };
  const ultima = limpio.lastIndexOf(',') > limpio.lastIndexOf('.') ? limpio.lastIndexOf(',') : limpio.lastIndexOf('.');
  const cuerpo = ultima >= 0 ? limpio.slice(0, ultima) : limpio;
  const fraccion = ultima >= 0 ? limpio.slice(ultima + 1) : '';
  const digitos = cuerpo.replace(/\D/g, '');
  if (!digitos) return { texto: '', valor: 0 };
  const valorFraccion = fraccion.replace(/\D/g, '').slice(0, 2);
  const valor = limitarPorcentaje(Number(`${digitos}.${valorFraccion || '0'}`));
  const textoNormalizado = valorFraccion ? `${digitos}.${valorFraccion}` : digitos;
  return { texto: textoNormalizado, valor };
}

/**
 * El texto del porcentaje con un decimal (para el resumen: "10 %" o "10,5 %").
 */
export function textoPorcentaje(percent: number): string {
  const valor = limitarPorcentaje(percent);
  return Number.isInteger(valor) ? String(valor) : String(valor).replace('.', ',');
}
