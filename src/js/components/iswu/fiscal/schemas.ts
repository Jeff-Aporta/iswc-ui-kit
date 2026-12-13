// @contexto INDICE.md · src/js/components/iswu/fiscal/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/fiscal`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */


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

/**
 * fiscal-document-view.schemas.ts — los tipos de `<iswc-fiscal-document-view>`.
 */

/** Como esta el documento fiscal (el estado de la emision). */
export type FiscalEstado = 'emitido' | 'anulado' | 'pendiente';

/** Los datos del emisor (quien emite el documento). */
export type FiscalEmisor = {
  /** El nombre (o la razon social) del emisor. */
  nombre: string;
  /** El NIT (o el identificacion fiscal que corresponda). */
  nit: string;
  /** La direccion del emisor. */
  direccion: string;
  /** El telefono del emisor. */
  telefono: string;
  /** El correo del emisor. */
  correo: string;
};

/** Los datos del receptor (quien recibe el documento). */
export type FiscalReceptor = {
  /** El nombre (o la razon social) del receptor. */
  nombre: string;
  /** El NIT (o el identificacion fiscal) del receptor. */
  nit: string;
};

/** Una linea del documento fiscal (un producto o un servicio). */
export type FiscalItem = {
  /** El identificador de la linea. */
  id: string;
  /** Lo que se factura. */
  descripcion: string;
  /** Cuantas unidades se facturan. */
  cantidad: number;
  /** El valor de una unidad. */
  valorUnitario: number;
  /** El impuesto de la linea (0 si no hay). */
  impuesto: number;
  /** El total de la linea (lo que se cobra). */
  total: number;
};

/** El documento fiscal que se ve. */
export type FiscalDocument = {
  /** El identificador del documento. */
  id: string;
  /** La comanda de la que sale (la que se esta facturando). */
  comandaId: string;
  /** El tipo de documento (factura, nota de credito…). */
  tipo: string;
  /** El folio (el numero del documento). */
  folio: string;
  /** El CUFE (el codigo de la emision). */
  cufe: string;
  /** El estado de la emision (`emitido`, `anulado`…). */
  estado: string;
  /** Cuando se emitio (ISO 8601 o texto). */
  emitidaEn: string;
  /** La URL del XML (la que va en el QR). */
  xmlUrl: string;
  /** El emisor. */
  emisor: FiscalEmisor;
  /** El receptor. */
  receptor: FiscalReceptor;
  /** Las lineas del documento. */
  items: FiscalItem[];
  /** El subtotal (la base imponible). */
  subtotal: number;
  /** El impuesto (el total de los impuestos). */
  impuesto: number;
  /** El total (lo que se cobra). */
  total: number;
};

/** Una linea como puede llegar (a medio hacer): los importes tambien en texto. */
export type FiscalItemCrudo = Partial<Omit<FiscalItem, 'cantidad' | 'valorUnitario' | 'impuesto' | 'total'>> & {
  /** Cuantas unidades se facturan (en texto tambien). */
  cantidad?: number | string;
  /** El valor de una unidad (en texto tambien). */
  valorUnitario?: number | string;
  /** El impuesto de la linea (en texto tambien). */
  impuesto?: number | string;
  /** El total de la linea (en texto tambien). */
  total?: number | string;
};

/** El documento como puede llegar (a medio hacer): el que normaliza la pieza. */
export type FiscalDocumentCrudo = Partial<Omit<FiscalDocument, 'emisor' | 'receptor' | 'items'>> & {
  /** El emisor (a medio hacer: los datos que falten se quedan vacios). */
  emisor?: Partial<FiscalEmisor>;
  /** El receptor (a medio hacer). */
  receptor?: Partial<FiscalReceptor>;
  /** Las lineas (a medio hacer). */
  items?: FiscalItemCrudo[];
};

/** Los eventos del componente: `declare static events` en la clase. */
export type FiscalDocumentEventos = {
  /** Se cargo el documento fiscal. */
  'iswc-fiscal-document-load': {
    id: string;
    folio: string;
    cufe: string;
    estado: string;
    tipo: string;
  };
  /** Se pidio imprimir el documento (o reimprimirlo). */
  'iswc-fiscal-document-print': {
    id: string;
    folio: string;
    cufe: string;
    tipo: string;
  };
};
