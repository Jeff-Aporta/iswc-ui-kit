// @contexto INDICE.md · src/js/components/iswu/sincronizacion/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/sincronizacion`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */


/**
 * sync-queue.schemas.ts — los tipos de `<iswc-sync-queue>`.
 */

/** Los eventos del componente: `declare static events` en la clase. */
import type { Pendiente } from './utils/sync-queue.js';
export type SyncQueueEventos = {
  /** Se cargaron los pendientes (de la base de datos o de la propiedad). */
  'iswc-sync-load': { total: number; reintentables: number };
  /** Se reintentó un pendiente (vuelve a la cola, al final). */
  'iswc-sync-retry': { pendiente: Pendiente; total: number };
};
