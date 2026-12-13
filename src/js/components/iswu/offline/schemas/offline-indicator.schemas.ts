// @contexto INDICE.md · src/components/offline/README.md
/**
 * offline-indicator.schemas.ts — los tipos de `<iswc-offline-indicator>`.
 */
import type { EstadoConexion } from '../utils/offline-indicator.js';

/** El detalle del evento de cambio de estado. */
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
