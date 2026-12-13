// @contexto INDICE.md · src/js/components/iswu/sincronizacion/README.md
/**
 * sync-queue.schemas.ts — los tipos de `<iswc-sync-queue>`.
 */
import type { Pendiente } from '../utils/sync-queue.js';

/** Los eventos del componente: `declare static events` en la clase. */
export type SyncQueueEventos = {
  /** Se cargaron los pendientes (de la base de datos o de la propiedad). */
  'iswc-sync-load': { total: number; reintentables: number };
  /** Se reintentó un pendiente (vuelve a la cola, al final). */
  'iswc-sync-retry': { pendiente: Pendiente; total: number };
};
