// @contexto INDICE.md · src/components/fiscal/README.md
/**
 * fiscal-document.ts — las reglas del documento fiscal (SIN DOM): limpiar lo que llega, leer los campos
 * fiscales de una fila de la base de datos, calcular los totales de las lineas y saber si el documento
 * esta anulado.
 *
 * Es la UNICA implementacion de estas reglas: el componente las usa y las pruebas las comprueban sin
 * necesidad de un navegador.
 */
import type { FiscalDocument, FiscalDocumentCrudo, FiscalEmisor, FiscalItem, FiscalItemCrudo, FiscalReceptor } from '../schemas/fiscal-document-view.schemas.js';

/**
 * La entidad de los documentos fiscales (la que siembran las paginas de prueba).
 * Es la MISMA para el documento (`iswc-fiscal-document-view`) y para el historial (`iswc-fiscal-document-list`):
 * una sola definicion, un solo sitio.
 */
export const ENTIDAD_DOCUMENTOS_FISCALES = {
  plural: 'documento_fiscal',
  singular: 'documento_fiscal',
  schema: {
    columns: {
      id: { type: 'string', pk: true, length: 40 },
      comanda_id: { type: 'string', length: 40 },
      tipo: { type: 'string', length: 20 },
      folio: { type: 'string', length: 40 },
      estado: { type: 'string', length: 20 },
      cufe: { type: 'string', length: 64 },
      xml_url: { type: 'string', length: 240 },
      emitida_en: { type: 'string', length: 40 },
      total: { type: 'int' },
    },
  },
} as const;

/** El documento vacio (el que se ve cuando no hay ninguno). */
export const DOCUMENTO_VACIO: FiscalDocument = {
  id: '',
  comandaId: '',
  tipo: '',
  folio: '',
  cufe: '',
  estado: '',
  emitidaEn: '',
  xmlUrl: '',
  emisor: { nombre: '', nit: '', direccion: '', telefono: '', correo: '' },
  receptor: { nombre: '', nit: '' },
  items: [],
  subtotal: 0,
  impuesto: 0,
  total: 0,
};

/** El texto limpio (lo que llega como texto o como numero). */
export function texto(valor: unknown): string {
  if (valor === null || valor === undefined) return '';
  return String(valor).trim();
}

/** El numero (0 si no se entiende). */
export function numero(valor: unknown): number {
  const n = Number(valor);
  return Number.isFinite(n) ? n : 0;
}

/** El emisor limpio (lo que hay, sin huecos raro). */
export function normalizarEmisor(emisor: Partial<FiscalEmisor> | undefined | null): FiscalEmisor {
  return {
    nombre: texto(emisor?.nombre),
    nit: texto(emisor?.nit),
    direccion: texto(emisor?.direccion),
    telefono: texto(emisor?.telefono),
    correo: texto(emisor?.correo),
  };
}

/** El receptor limpio. */
export function normalizarReceptor(receptor: Partial<FiscalReceptor> | undefined | null): FiscalReceptor {
  return {
    nombre: texto(receptor?.nombre),
    nit: texto(receptor?.nit),
  };
}

/** Una linea limpia (con su total calculado si no viene). */
export function normalizarItem(item: FiscalItemCrudo, indice: number): FiscalItem {
  const cantidad = numero(item.cantidad);
  const valorUnitario = numero(item.valorUnitario);
  const impuesto = numero(item.impuesto);
  const total = item.total === undefined || item.total === null ? valorUnitario * cantidad + impuesto : numero(item.total);
  return {
    id: texto(item.id) || `L${indice + 1}`,
    descripcion: texto(item.descripcion),
    cantidad,
    valorUnitario,
    impuesto,
    total,
  };
}

/** Las lineas limpias (las que no tienen descripcion se descartan). */
export function normalizarItems(items: FiscalItemCrudo[] | undefined | null): FiscalItem[] {
  if (!Array.isArray(items)) return [];
  return items
    .map((item, indice) => normalizarItem(item ?? {}, indice))
    .filter((item) => item.descripcion !== '');
}

/** Los totales que salen de las lineas (el subtotal, el impuesto y el total). */
export function totalesDesdeItems(items: FiscalItem[]): { subtotal: number; impuesto: number; total: number } {
  let subtotal = 0;
  let impuesto = 0;
  for (const item of items) {
    subtotal += item.valorUnitario * item.cantidad;
    impuesto += item.impuesto;
  }
  return {
    subtotal,
    impuesto,
    total: subtotal + impuesto,
  };
}

/** El documento limpio (con sus totales calculados si no vienen). */
export function normalizarDocumento(documento: FiscalDocumentCrudo | undefined | null): FiscalDocument {
  const items = normalizarItems(documento?.items);
  const calculados = totalesDesdeItems(items);
  return {
    id: texto(documento?.id),
    comandaId: texto(documento?.comandaId),
    tipo: texto(documento?.tipo),
    folio: texto(documento?.folio),
    cufe: texto(documento?.cufe),
    estado: texto(documento?.estado),
    emitidaEn: texto(documento?.emitidaEn),
    xmlUrl: texto(documento?.xmlUrl),
    emisor: normalizarEmisor(documento?.emisor),
    receptor: normalizarReceptor(documento?.receptor),
    items,
    subtotal: documento?.subtotal === undefined || documento?.subtotal === null ? calculados.subtotal : numero(documento?.subtotal),
    impuesto: documento?.impuesto === undefined || documento?.impuesto === null ? calculados.impuesto : numero(documento?.impuesto),
    total: documento?.total === undefined || documento?.total === null ? calculados.total : numero(documento?.total),
  };
}

/** Los campos fiscales de una fila de la base de datos (los que la base manda). */
export function camposFiscalesDeFila(fila: Record<string, unknown>): Partial<FiscalDocument> {
  const campos: Partial<FiscalDocument> = {};
  const folio = texto(fila['folio']);
  const cufe = texto(fila['cufe']);
  const tipo = texto(fila['tipo']);
  const estado = texto(fila['estado']);
  const xmlUrl = texto(fila['xml_url']);
  const emitidaEn = texto(fila['emitida_en']);
  const comandaId = texto(fila['comanda_id']);
  if (folio) campos.folio = folio;
  if (cufe) campos.cufe = cufe;
  if (tipo) campos.tipo = tipo;
  if (estado) campos.estado = estado;
  if (xmlUrl) campos.xmlUrl = xmlUrl;
  if (emitidaEn) campos.emitidaEn = emitidaEn;
  if (comandaId) campos.comandaId = comandaId;
  return campos;
}

/** El documento final: el de la propiedad con los campos fiscales de la base encima. */
export function fusionarDocumento(documento: FiscalDocumentCrudo, campos: Partial<FiscalDocument>): FiscalDocument {
  return normalizarDocumento({ ...documento, ...campos });
}

/** `true` cuando el documento esta anulado (o cancelado). */
export function estadoAnulado(estado: string): boolean {
  const limpio = texto(estado).toLowerCase();
  return limpio === 'anulado' || limpio === 'anulada' || limpio === 'cancelado' || limpio === 'cancelada';
}

/** El texto que va en el QR: el que le pone el consumidor, o el XML, o el CUFE. */
export function payloadQr(documento: FiscalDocument, override: string): string {
  const propio = texto(override);
  if (propio) return propio;
  if (documento.xmlUrl) return documento.xmlUrl;
  return documento.cufe;
}

/** `true` cuando no hay documento que mostrar. */
export function documentoVacio(documento: FiscalDocument): boolean {
  return !documento.id && !documento.folio && !documento.cufe && documento.items.length === 0;
}
