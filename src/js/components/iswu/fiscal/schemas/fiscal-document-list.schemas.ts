// @contexto INDICE.md · src/components/fiscal/README.md
/**
 * fiscal-document-list.schemas.ts — los tipos de `<iswc-fiscal-document-list>`.
 */

/** Una fila del historial (un documento emitido). */
export type FiscalDocumentFila = {
  /** El identificador del documento. */
  id: string;
  /** El folio del documento. */
  folio: string;
  /** El tipo del documento (factura, nota de crédito...). */
  tipo: string;
  /** El estado de la emisión (emitido, anulado, pendiente...). */
  estado: string;
  /** El CUFE del documento. */
  cufe: string;
  /** La fecha de emisión (el texto que trae la base). */
  emitidaEn: string;
  /** El total del documento (`null` cuando no se sabe). */
  total: number | null;
};

/** Los filtros del historial (la fecha, el tipo y el estado). */
export type FiscalDocumentFiltros = {
  /** La fecha desde la que se ve (YYYY-MM-DD; vacío = desde el principio). */
  desde: string;
  /** La fecha hasta la que se ve (YYYY-MM-DD; vacío = hasta el final). */
  hasta: string;
  /** El tipo que se ve (vacío = todos). */
  tipo: string;
  /** El estado que se ve (vacío = todos). */
  estado: string;
};

/** Los eventos del componente: `declare static events` en la clase. */
export type FiscalDocumentListEventos = {
  /** El historial se cargo (de la base de datos o de la propiedad). */
  'iswc-fiscal-document-list-load': { total: number; visibles: number };
  /** Se aplicaron los filtros (la fecha, el tipo y el estado). */
  'iswc-fiscal-document-filter': { desde: string; hasta: string; tipo: string; estado: string; visibles: number };
  /** Se pico un documento del historial. */
  'iswc-fiscal-document-select': { id: string; folio: string; tipo: string; estado: string; emitidaEn: string };
};
