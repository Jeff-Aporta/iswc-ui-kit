// @contexto INDICE.md · src/components/integraciones/README.md
/**
 * integration-catalog.schemas.ts — los tipos de `<iswc-integration-catalog>`.
 */
import type { FiltroIntegraciones, Integracion } from '../utils/integration-catalog.js';

/** Los eventos del componente: `declare static events` en la clase. */
export type IntegrationCatalogEventos = {
  /** Cambió uno de los filtros (país, categoría o estado). */
  'iswc-integration-filter': FiltroIntegraciones;
  /** Se eligió una integración (su ficha). */
  'iswc-integration-select': { integracion: Integracion };
  /** Las integraciones se cargaron (de la base de datos o de la propiedad). */
  'iswc-integration-load': { total: number };
};
