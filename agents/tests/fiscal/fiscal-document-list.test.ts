// @contexto INDICE.md · agents/skills/README.md
// fiscal-document-list.test.ts — el historial de documentos (`<iswc-fiscal-document-list>`): su registro en la LIB,
// sus cuatro archivos y las reglas del dominio (limpiar las filas, el dia de emision, el filtro por fecha, por
// tipo y por estado, y el orden del historial).
//
//   W-FDL-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-FDL-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-FDL-03  las filas sucias se limpian (de la base y de la propiedad) y el dia se saca de la fecha.
//   W-FDL-04  el filtro de fecha va por dia (desde y hasta) y el que no tiene fecha no sale.
//   W-FDL-05  el filtro de tipo y el de estado no distinguen mayusculas.
//   W-FDL-06  el historial va del mas reciente al mas viejo y el pie suma lo que se ve.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  diaDe,
  estadosDe,
  filtrarDocumentos,
  filtrosActivos,
  normalizarFila,
  normalizarFilas,
  normalizarFiltros,
  ordenarPorFecha,
  pasaFiltros,
  totalDe,
  tiposDe,
} from '../../../src/js/components/iswu/fiscal/utils/fiscal-document-list.ts';
import { ENTIDAD_DOCUMENTOS_FISCALES } from '../../../src/js/components/iswu/fiscal/utils/fiscal-document.ts';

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

/** Las filas de ejemplo (las de la pagina de prueba). */
const FILAS = [
  { id: 'DOC-1', tipo: 'Factura electronica', folio: 'F-001', estado: 'emitido', cufe: 'CUFE-1', emitida_en: '2026-12-10 10:00', total: 83080 },
  { id: 'DOC-2', tipo: 'Nota de credito', folio: 'F-002', estado: 'anulado', cufe: 'CUFE-2', emitida_en: '2026-12-11 12:30', total: 45000 },
  { id: 'DOC-3', tipo: 'Factura electronica', folio: 'F-003', estado: 'emitido', cufe: 'CUFE-3', emitida_en: '2026-12-12 18:40', total: 61000 },
];

export default definirPruebas([
  {
    nombre: 'W-FDL-01 el componente es publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-fiscal-document-list'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-fiscal-document-list'] === 'js/components/iswu/fiscal/fiscal-document-list', `ruta="${RUTAS['iswc-fiscal-document-list'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-fiscal-document-list');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('fiscal/fiscal-document-list.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-FDL-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['fiscal-document-list.ts', 'fiscal-document-list.scss', 'fiscal-document-list.md', 'fiscal-document-list.json']) {
        expect(`${nombre} existe`, existsSync(join(CARPETA, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'fiscal-document-list.json'))) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-fiscal-document-list', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara la carga', ficha.events?.some((e) => e.name === 'iswc-fiscal-document-list-load') ?? false, 'falta iswc-fiscal-document-list-load');
      expect('la ficha declara el filtro', ficha.events?.some((e) => e.name === 'iswc-fiscal-document-filter') ?? false, 'falta iswc-fiscal-document-filter');
      expect('la ficha declara la seleccion', ficha.events?.some((e) => e.name === 'iswc-fiscal-document-select') ?? false, 'falta iswc-fiscal-document-select');
    },
  },
  {
    nombre: 'W-FDL-03 las filas sucias se limpian (de la base y de la propiedad) y el dia se saca de la fecha',
    categoria: 'what',
    correr({ expect }) {
      const deLaBase = normalizarFila({ id: ' DOC-1 ', comanda_id: 'C-100', tipo: ' Factura electronica ', folio: ' F-001 ', estado: 'emitido', cufe: ' CUFE-1 ', emitida_en: '2026-12-10 10:00', total: '83080' });
      expect('el identificador se limpia', deLaBase.id === 'DOC-1', `id="${deLaBase.id}"`);
      expect('el folio se limpia', deLaBase.folio === 'F-001', `folio="${deLaBase.folio}"`);
      expect('el tipo se limpia', deLaBase.tipo === 'Factura electronica', `tipo="${deLaBase.tipo}"`);
      expect('el estado se limpia', deLaBase.estado === 'emitido', `estado="${deLaBase.estado}"`);
      expect('el CUFE se limpia', deLaBase.cufe === 'CUFE-1', `cufe="${deLaBase.cufe}"`);
      expect('la fecha sale de la base', deLaBase.emitidaEn === '2026-12-10 10:00', `fecha="${deLaBase.emitidaEn}"`);
      expect('el importe en texto se lee', deLaBase.total === 83080, `total="${deLaBase.total ?? 0}"`);

      const deLaPropiedad = normalizarFila({ id: 'DOC-9', folio: 'F-900', tipo: 'Factura electronica', estado: 'emitido', emitidaEn: '2026-12-14 08:00', total: 12000 });
      expect('la fecha sale de la propiedad', deLaPropiedad.emitidaEn === '2026-12-14 08:00', `fecha="${deLaPropiedad.emitidaEn}"`);
      expect('el importe de la propiedad se lee', deLaPropiedad.total === 12000, `total="${deLaPropiedad.total ?? 0}"`);

      const sinImporte = normalizarFila({ id: 'DOC-8', folio: 'F-800' });
      expect('sin importe no hay numero', sinImporte.total === null, `total="${sinImporte.total ?? 'null'}"`);

      expect('el dia sale de la fecha con hora', diaDe('2026-12-12 18:40') === '2026-12-12', `dia="${diaDe('2026-12-12 18:40')}"`);
      expect('el dia sale de la fecha ISO', diaDe('2026-12-12T18:40:00') === '2026-12-12', `dia="${diaDe('2026-12-12T18:40:00')}"`);
      expect('una fecha que no es fecha no tiene dia', diaDe('ayer') === '', `dia="${diaDe('ayer')}"`);

      expect('las filas que no son objetos se descartan', normalizarFilas([null, undefined, { id: 'DOC-1' }]).length === 1, 'filas');
    },
  },
  {
    nombre: 'W-FDL-04 el filtro de fecha va por dia (desde y hasta) y el que no tiene fecha no sale',
    categoria: 'what',
    correr({ expect }) {
      const filas = normalizarFilas(FILAS);
      const desde = filtrarDocumentos(filas, { desde: '2026-12-12' });
      expect('el filtro desde deja los del dia y los de despues', desde.length === 1, `filas=${desde.length}`);
      expect('el que queda es el del dia', desde[0]?.folio === 'F-003', `folio="${desde[0]?.folio ?? ''}"`);

      const hasta = filtrarDocumentos(filas, { hasta: '2026-12-11' });
      expect('el filtro hasta deja los de antes', hasta.length === 2, `filas=${hasta.length}`);

      const rango = filtrarDocumentos(filas, { desde: '2026-12-11', hasta: '2026-12-12' });
      expect('el rango deja los del medio', rango.length === 2, `filas=${rango.length}`);

      const conHora = filtrarDocumentos(filas, { desde: '2026-12-12 18:40' });
      expect('la hora del filtro se recorta al dia', conHora.length === 1, `filas=${conHora.length}`);

      const sinFecha = normalizarFilas([{ id: 'DOC-9', folio: 'F-900', emitida_en: '' }]);
      expect('un documento sin fecha no sale con filtro de fecha', filtrarDocumentos(sinFecha, { desde: '2026-12-01' }).length === 0, 'filas');
      expect('un documento sin fecha sale sin filtro', filtrarDocumentos(sinFecha, {}).length === 1, 'filas');
    },
  },
  {
    nombre: 'W-FDL-05 el filtro de tipo y el de estado no distinguen mayusculas',
    categoria: 'what',
    correr({ expect }) {
      const filas = normalizarFilas(FILAS);
      const porTipo = filtrarDocumentos(filas, { tipo: 'factura electronica' });
      expect('el filtro de tipo encuentra las facturas', porTipo.length === 2, `filas=${porTipo.length}`);
      const porEstado = filtrarDocumentos(filas, { estado: 'ANULADO' });
      expect('el filtro de estado encuentra el anulado', porEstado.length === 1, `filas=${porEstado.length}`);
      expect('el que queda es el anulado', porEstado[0]?.folio === 'F-002', `folio="${porEstado[0]?.folio ?? ''}"`);
      const dos = filtrarDocumentos(filas, { tipo: 'Factura electronica', estado: 'emitido' });
      expect('los dos filtros se juntan', dos.length === 2, `filas=${dos.length}`);
      expect('un tipo que no hay deja la lista vacia', filtrarDocumentos(filas, { tipo: 'recibo' }).length === 0, 'filas');
      expect('los filtros se limpian (sin espacios)', normalizarFiltros({ tipo: '  Factura  ' }).tipo === 'Factura', 'tipo');
      expect('un filtro puesto se nota', filtrosActivos({ desde: '2026-12-01' }) === true, 'filtros');
      expect('sin filtros no hay filtro', filtrosActivos({}) === false, 'filtros');
      expect('la fila que no pasa el filtro no pasa', pasaFiltros(normalizarFila({ id: 'X', folio: 'F-1', estado: 'emitido' }), { estado: 'anulado' }) === false, 'filtro');
    },
  },
  {
    nombre: 'W-FDL-06 el historial va del mas reciente al mas viejo y el pie suma lo que se ve',
    categoria: 'what',
    correr({ expect }) {
      const filas = normalizarFilas(FILAS);
      const orden = ordenarPorFecha(filas);
      expect('el primero es el mas reciente', orden[0]?.folio === 'F-003', `folio="${orden[0]?.folio ?? ''}"`);
      expect('el ultimo es el mas viejo', orden[2]?.folio === 'F-001', `folio="${orden[2]?.folio ?? ''}"`);
      const conSinFecha = ordenarPorFecha(normalizarFilas([{ id: 'A', folio: 'F-000', emitida_en: '' }, ...FILAS]));
      expect('el que no tiene fecha se queda al final', conSinFecha[conSinFecha.length - 1]?.folio === 'F-000', 'folio');
      expect('el pie suma lo que se ve', totalDe(filas) === 189080, `total=${totalDe(filas)}`);
      expect('el pie suma solo lo filtrado', totalDe(filtrarDocumentos(filas, { estado: 'emitido' })) === 144080, `total=${totalDe(filtrarDocumentos(filas, { estado: 'emitido' }))}`);
      expect('los tipos del filtro son los que hay', tiposDe(filas).join(',') === 'Factura electronica,Nota de credito', `tipos=${tiposDe(filas).join(',')}`);
      expect('los estados del filtro son los que hay', estadosDe(filas).join(',') === 'anulado,emitido', `estados=${estadosDe(filas).join(',')}`);
    },
  },
  {
    nombre: 'W-FDL-07 el documento y el historial comparten la misma entidad (una sola definicion)',
    categoria: 'what',
    correr({ expect }) {
      expect('la entidad es la de los documentos fiscales', ENTIDAD_DOCUMENTOS_FISCALES.plural === 'documento_fiscal', `plural="${ENTIDAD_DOCUMENTOS_FISCALES.plural}"`);
      expect('la entidad tiene el folio', ENTIDAD_DOCUMENTOS_FISCALES.schema.columns.folio !== undefined, 'folio');
      expect('la entidad tiene la fecha de emision', ENTIDAD_DOCUMENTOS_FISCALES.schema.columns.emitida_en !== undefined, 'emitida_en');
      expect('la entidad tiene el importe', ENTIDAD_DOCUMENTOS_FISCALES.schema.columns.total !== undefined, 'total');
    },
  },
]);
