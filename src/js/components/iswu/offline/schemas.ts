// @contexto INDICE.md · src/js/components/iswu/offline/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/offline`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */


/**
 * offline-indicator.schemas.ts — los tipos de `<iswc-offline-indicator>`.
 */

/** El detalle del evento de cambio de estado. */
import type { EstadoConexion } from './utils/offline-indicator.js';
export type OfflineChangeDetail = {
  /** El estado de conexion que se ve ahora. */
  estado: EstadoConexion;
  /** Los cambios que aun no se han sincronizado. */
  pendientes: number;
  /** `true` cuando hay riesgo de perder informacion. */
  riesgo: boolean;
};

/** Los eventos del componente: `declare static events` en la clase. */
export type OfflineIndicatorEventos = {
  /** El estado de conexion cambio (o se forzo el modo avion). */
  'iswc-offline-change': OfflineChangeDetail;
  /** Secargo el estado de conexion (de la base de datos o de las propiedades). */
  'iswc-offline-load': OfflineChangeDetail;
};
