// @contexto INDICE.md · src/components/fiscal/README.md
/**
 * fiscal-document-list.ts — las reglas del historial de documentos fiscales (SIN DOM): limpiar las filas que
 * llegan (de la base de datos o de la propiedad), saber el dia de emision, filtrar por fecha, tipo y estado, y
 * ordenar el historial del mas reciente al mas viejo.
 *
 * Es la UNICA implementacion de estas reglas: el componente las usa y las pruebas las comprueban sin
 * necesidad de un navegador.
 */
import { numero, texto } from './fiscal-document.js';
import { type FiscalDocumentRow, type FiscalDocumentFilter } from '../schemas.ts';

/** Los filtros de siempre (los que no filtran nada). */
export const FILTER_EMPTY: FiscalDocumentFilter = { desde: '', hasta: '', tipo: '', estado: '' };

/** El numero que se sabe (o `null` cuando no viene). */
export function numberOptional(valor: unknown): number | null {
  if (valor === null || valor === undefined || valor === '') return null;
  const n = Number(valor);
  if (!Number.isFinite(n)) return null;
  return n;
}

/** La fila limpia (de la base de datos o de la propiedad: se leen los dos nombres). */
export function normalizeRow(fila: Record<string, unknown> | null | undefined): FiscalDocumentRow {
  const datos = fila ?? {};
  return {
    id: texto(datos['id']),
    folio: texto(datos['folio']),
    tipo: texto(datos['tipo']),
    estado: texto(datos['estado']),
    cufe: texto(datos['cufe']),
    emitidaEn: texto(datos['emitida_en'] ?? datos['emitidaEn']),
    total: numberOptional(datos['total']),
  };
}

/** Las filas limpias (las que no son objetos se descartan). */
export function normalizeRows(filas: readonly (Record<string, unknown> | null | undefined)[] | null | undefined): FiscalDocumentRow[] {
  if (!Array.isArray(filas)) return [];
  const salida: FiscalDocumentRow[] = [];
  for (const fila of filas) {
    if (!fila || typeof fila !== 'object') continue;
    salida.push(normalizeRow(fila));
  }
  return salida;
}

/** El dia de emision (YYYY-MM-DD; vacio cuando el texto no es una fecha). */
export function dayOf(emitidaEn: string): string {
  const limpio = texto(emitidaEn);
  const coincidencia = /^(\d{4})-(\d{2})-(\d{2})/.exec(limpio);
  if (!coincidencia) return '';
  return `${coincidencia[1]}-${coincidencia[2]}-${coincidencia[3]}`;
}

/** Los filtros limpios (los espacios sobrantes fuera y el texto en minúsculas donde va). */
export function normalizeFilter(filtros: Partial<FiscalDocumentFilter> | null | undefined): FiscalDocumentFilter {
  const dados = filtros ?? {};
  return {
    desde: dayOf(texto(dados.desde)),
    hasta: dayOf(texto(dados.hasta)),
    tipo: texto(dados.tipo),
    estado: texto(dados.estado),
  };
}

/** `true` cuando hay algun filtro puesto (la fecha, el tipo o el estado). */
export function filterActive(filtros: Partial<FiscalDocumentFilter> | null | undefined): boolean {
  const limpio = normalizeFilter(filtros);
  return limpio.desde !== '' || limpio.hasta !== '' || limpio.tipo !== '' || limpio.estado !== '';
}

/** La fila que pasa los filtros (la fecha va por dia; el tipo y el estado no distinguen mayusculas). */
export function passesFilters(fila: FiscalDocumentRow, filtros: Partial<FiscalDocumentFilter> | null | undefined): boolean {
  const limpio = normalizeFilter(filtros);
  if (limpio.desde !== '' || limpio.hasta !== '') {
    const dia = dayOf(fila.emitidaEn);
    if (!dia) return false;
    if (limpio.desde !== '' && dia < limpio.desde) return false;
    if (limpio.hasta !== '' && dia > limpio.hasta) return false;
  }
  if (limpio.tipo !== '' && fila.tipo.toLowerCase() !== limpio.tipo.toLowerCase()) return false;
  if (limpio.estado !== '' && fila.estado.toLowerCase() !== limpio.estado.toLowerCase()) return false;
  return true;
}

/** Las filas que pasan los filtros (el historial que se ve). */
export function filterDocuments(filas: readonly FiscalDocumentRow[] | null | undefined, filtros: Partial<FiscalDocumentFilter> | null | undefined): FiscalDocumentRow[] {
  const lista = Array.isArray(filas) ? filas : [];
  return lista.filter((fila) => passesFilters(fila, filtros));
}

/** El historial ordenado (del mas reciente al mas viejo; los que no tienen fecha, al final). */
export function sortByDate(filas: readonly FiscalDocumentRow[] | null | undefined): FiscalDocumentRow[] {
  const lista = Array.isArray(filas) ? [...filas] : [];
  return lista.sort((uno, otro) => {
    const dayOne = dayOf(uno.emitidaEn);
    const dayOther = dayOf(otro.emitidaEn);
    if (dayOne && dayOther && dayOne !== dayOther) return dayOther.localeCompare(dayOne);
    if (dayOne && !dayOther) return -1;
    if (!dayOne && dayOther) return 1;
    return 0;
  });
}

/** Los tipos que hay en el historial (los que se pueden filtrar). */
export function typesOf(filas: readonly FiscalDocumentRow[] | null | undefined): string[] {
  const lista = Array.isArray(filas) ? filas : [];
  const types = new Set<string>();
  for (const fila of lista) {
    if (fila.tipo) types.add(fila.tipo);
  }
  return [...types].sort((a, b) => a.localeCompare(b));
}

/** Los estados que hay en el historial (los que se pueden filtrar). */
export function statesOf(filas: readonly FiscalDocumentRow[] | null | undefined): string[] {
  const lista = Array.isArray(filas) ? filas : [];
  const estados = new Set<string>();
  for (const fila of lista) {
    if (fila.estado) estados.add(fila.estado);
  }
  return [...estados].sort((a, b) => a.localeCompare(b));
}

/** El total del historial que se ve (la suma de los importes que se saben). */
export function totalOf(filas: readonly FiscalDocumentRow[] | null | undefined): number {
  const lista = Array.isArray(filas) ? filas : [];
  let total = 0;
  for (const fila of lista) total += numero(fila.total);
  return total;
}
