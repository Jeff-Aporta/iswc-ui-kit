// @contexto INDICE.md · agents/skills/README.md
// fiscal-document-view.test.ts — el documento fiscal (`<iswc-fiscal-document-view>`): su registro en la LIB,
// sus cuatro archivos y las reglas del dominio (limpiar el documento, leer los campos fiscales de la base,
// calcular los totales de las lineas y saber si el documento esta anulado).
//
//   W-FDV-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-FDV-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-FDV-03  el documento sucio se limpia (el emisor, el receptor y las lineas).
//   W-FDV-04  los campos fiscales se leen de la fila de la base (y la base manda sobre la propiedad).
//   W-FDV-05  los totales salen de las lineas, el anulado se avisa y el QR tiene texto.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  camposFiscalesDeFila,
  documentoVacio,
  estadoAnulado,
  fusionarDocumento,
  normalizarDocumento,
  normalizarItems,
  payloadQr,
  totalesDesdeItems,
} from '../../../src/js/components/iswu/fiscal/utils/fiscal-document.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswu', 'fiscal');

/** El catalogo de la demo (la lista de fichas que la galeria pinta). */
const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(RAIZ, 'view', 'demo', 'manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

export default definirPruebas([
  {
    nombre: 'W-FDV-01 el componente es publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-fiscal-document-view'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-fiscal-document-view'] === 'js/components/iswu/fiscal/fiscal-document-view', `ruta="${RUTAS['iswc-fiscal-document-view'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-fiscal-document-view');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('fiscal/fiscal-document-view.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-FDV-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['fiscal-document-view.ts', 'fiscal-document-view.scss', 'fiscal-document-view.md', 'fiscal-document-view.json']) {
        expect(`${nombre} existe`, existsSync(join(CARPETA, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'fiscal-document-view.json'))) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-fiscal-document-view', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara la carga', ficha.events?.some((e) => e.name === 'iswc-fiscal-document-load') ?? false, 'falta iswc-fiscal-document-load');
      expect('la ficha declara la impresion', ficha.events?.some((e) => e.name === 'iswc-fiscal-document-print') ?? false, 'falta iswc-fiscal-document-print');
    },
  },
  {
    nombre: 'W-FDV-03 el documento sucio se limpia (el emisor, el receptor y las lineas)',
    categoria: 'what',
    correr({ expect }) {
      const documento = normalizarDocumento({
        id: ' DOC-1 ',
        folio: ' F-001 ',
        cufe: ' CUFE-1 ',
        emisor: { nombre: ' La Mesa ', nit: ' 900123456-1 ' },
        receptor: { nombre: ' Ana ', nit: ' CC 1.234.567 ' },
        items: [
          { id: 'I-1', descripcion: ' Almuerzo ', cantidad: '2', valorUnitario: '25000', impuesto: '19000' },
          { descripcion: '', cantidad: 1, valorUnitario: 100 },
        ],
      });
      expect('el identificador se limpia', documento.id === 'DOC-1', `id="${documento.id}"`);
      expect('el folio se limpia', documento.folio === 'F-001', `folio="${documento.folio}"`);
      expect('el CUFE se limpia', documento.cufe === 'CUFE-1', `cufe="${documento.cufe}"`);
      expect('el nombre del emisor se limpia', documento.emisor.nombre === 'La Mesa', `nombre="${documento.emisor.nombre}"`);
      expect('el NIT del emisor se limpia', documento.emisor.nit === '900123456-1', `nit="${documento.emisor.nit}"`);
      expect('el receptor se limpia', documento.receptor.nombre === 'Ana', `nombre="${documento.receptor.nombre}"`);
      expect('queda una sola linea', documento.items.length === 1, `lineas=${documento.items.length}`);
      expect('la cantidad en texto se lee', documento.items[0]?.cantidad === 2, `cantidad=${documento.items[0]?.cantidad ?? 0}`);
      expect('el valor unitario en texto se lee', documento.items[0]?.valorUnitario === 25000, `valor=${documento.items[0]?.valorUnitario ?? 0}`);
      expect('el total de la linea se calcula', documento.items[0]?.total === 69000, `total=${documento.items[0]?.total ?? 0}`);
      expect('la linea sin descripcion se descarta', normalizarItems([{ descripcion: '' }]).length === 0, 'lineas');
    },
  },
  {
    nombre: 'W-FDV-04 los campos fiscales se leen de la fila de la base (y la base manda sobre la propiedad)',
    categoria: 'what',
    correr({ expect }) {
      const campos = camposFiscalesDeFila({
        id: 'DOC-1',
        comanda_id: 'C-100',
        tipo: 'Factura electronica',
        folio: 'F-001',
        estado: 'emitido',
        cufe: 'CUFE-1234',
        xml_url: 'https://ejemplo.test/xml/F-001.xml',
        emitida_en: '2026-12-12 18:40',
      });
      expect('el folio sale de la fila', campos.folio === 'F-001', `folio="${campos.folio ?? ''}"`);
      expect('el CUFE sale de la fila', campos.cufe === 'CUFE-1234', `cufe="${campos.cufe ?? ''}"`);
      expect('el tipo sale de la fila', campos.tipo === 'Factura electronica', `tipo="${campos.tipo ?? ''}"`);
      expect('el estado sale de la fila', campos.estado === 'emitido', `estado="${campos.estado ?? ''}"`);
      expect('el XML sale de la fila', campos.xmlUrl === 'https://ejemplo.test/xml/F-001.xml', `xml="${campos.xmlUrl ?? ''}"`);
      expect('la fecha sale de la fila', campos.emitidaEn === '2026-12-12 18:40', `fecha="${campos.emitidaEn ?? ''}"`);

      const fusionado = fusionarDocumento(
        { folio: 'F-999', cufe: 'CUFE-9999', emisor: { nombre: 'La Mesa' } },
        campos,
      );
      expect('la base manda en el folio', fusionado.folio === 'F-001', `folio="${fusionado.folio}"`);
      expect('la base manda en el CUFE', fusionado.cufe === 'CUFE-1234', `cufe="${fusionado.cufe}"`);
      expect('la propiedad manda en el emisor', fusionado.emisor.nombre === 'La Mesa', `nombre="${fusionado.emisor.nombre}"`);

      const vacio = camposFiscalesDeFila({ id: 'DOC-2', folio: '' });
      expect('el folio vacio no pisa el de la propiedad', vacio.folio === undefined, `folio="${vacio.folio ?? ''}"`);
    },
  },
  {
    nombre: 'W-FDV-05 los totales salen de las lineas, el anulado se avisa y el QR tiene texto',
    categoria: 'what',
    correr({ expect }) {
      const items = normalizarItems([
        { id: 'I-1', descripcion: 'Almuerzo', cantidad: 2, valorUnitario: 25000, impuesto: 19000 },
        { id: 'I-2', descripcion: 'Postre', cantidad: 1, valorUnitario: 8000, impuesto: 6080 },
      ]);
      const totales = totalesDesdeItems(items);
      expect('el subtotal es la base', totales.subtotal === 58000, `subtotal=${totales.subtotal}`);
      expect('el impuesto se suma', totales.impuesto === 25080, `impuesto=${totales.impuesto}`);
      expect('el total es la base mas el impuesto', totales.total === 83080, `total=${totales.total}`);

      expect('el estado emitido no esta anulado', estadoAnulado('emitido') === false, 'estado');
      expect('el estado anulado se avisa', estadoAnulado('anulado') === true, 'estado');
      expect('el estado cancelado se avisa', estadoAnulado('CANCELADO') === true, 'estado');

      const documento = normalizarDocumento({ cufe: 'CUFE-1', items });
      expect('el QR usa el XML cuando lo hay', payloadQr({ ...documento, xmlUrl: 'https://ejemplo.test/x.xml' }, '') === 'https://ejemplo.test/x.xml', 'qr');
      expect('el QR usa el CUFE cuando no hay XML', payloadQr(documento, '') === 'CUFE-1', 'qr');
      expect('el QR del consumidor manda', payloadQr(documento, 'texto-propio') === 'texto-propio', 'qr');

      expect('un documento sin datos esta vacio', documentoVacio(normalizarDocumento({})) === true, 'vacio');
      expect('un documento con folio no esta vacio', documentoVacio(normalizarDocumento({ folio: 'F-1' })) === false, 'vacio');
    },
  },
]);
