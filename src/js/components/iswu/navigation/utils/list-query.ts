// @contexto INDICE.md · src/js/components/iswu/navigation/list-query.md
// list-query.ts — las cuentas de `<iswc-list-query>`, sin DOM.
import type { ListQueryFilter, ListQueryValue } from '../schemas.ts';

export const EMPTY_FILTER: ListQueryFilter = { active: false, value: '', to: '' };
export const EMPTY_QUERY: ListQueryValue = { q: '', filters: {}, sort: '', page: 1 };

/** Elegir un valor enciende el filtro y vaciarlo lo apaga; apagarlo a mano conserva su valor. */
export function withFilter(filters: ListQueryValue['filters'], id: string, change: Partial<ListQueryFilter>): ListQueryValue['filters'] {
  const next = { ...EMPTY_FILTER, ...filters[id], ...change };
  if (change.active === undefined) next.active = !!(next.value || next.to);
  return { ...filters, [id]: next };
}

/** Cuántas cosas estrechan o mueven la lista: los filtros encendidos con valor y el orden. */
export function activeCount({ filters, sort }: ListQueryValue): number {
  return Object.values(filters).filter((f) => f.active && (f.value || f.to)).length + (sort ? 1 : 0);
}

export function pageCount(total: number, size: number): number {
  return Math.max(1, Math.ceil(total / Math.max(1, size)));
}
