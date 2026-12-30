// @contexto INDICE.md · src/js/components/iswu/actions/README.md
/** batch-bar.ts — la lógica sin DOM de `<iswc-batch-bar>`: qué botones salen y cuáles se apagan. */
import { BatchActionSchema, type BatchButton } from '../schemas.ts';

/** Los botones para `count` elegidos. Una acción mal formada no entra; fuera de `minimo`/`maximo` se apaga. */
export function botonesDe(acciones: unknown, count: number): BatchButton[] {
  if (!Array.isArray(acciones)) return [];
  return acciones.flatMap((cruda) => {
    const r = BatchActionSchema.safeParse(cruda);
    if (!r.success) return [];
    const { id, titulo, icono, minimo, maximo } = r.data;
    return [{ id, titulo, icono, apagada: count < (minimo ?? 0) || count > (maximo ?? Infinity) }];
  });
}
