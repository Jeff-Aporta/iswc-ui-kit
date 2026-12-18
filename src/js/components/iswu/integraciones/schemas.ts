// @contexto INDICE.md · src/js/components/iswu/integraciones/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/integraciones`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */


/**
 * integration-catalog.schemas.ts — los tipos de `<iswc-integration-catalog>`.
 */

/** Los eventos del componente: `declare static events` en la clase. */
import type { FilterIntegrations, Integration } from './utils/integration-catalog.js';
export type IntegrationCatalogEvents = { /** Cambió uno de los filtros (país, categoría o estado). */ 'iswc-integration-filter': FilterIntegrations; /** Se eligió una integración (su ficha). */ 'iswc-integration-select': { integracion: Integration }; /** Las integraciones se cargaron (de la base de datos o de la propiedad). */ 'iswc-integration-load': { total: number }; };
