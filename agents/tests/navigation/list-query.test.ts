// @contexto INDICE.md · src/js/components/iswu/navigation/list-query.md
// list-query.test.ts — salud de la consulta de una lista: el registro y sus cuentas, sin DOM.
//
//   W-LQ-F1  la pieza está registrada y tiene sus cuatro archivos.
//   W-LQ-F2  elegir enciende el filtro, vaciarlo lo apaga y apagarlo a mano conserva su valor.
//   W-LQ-F3  se cuentan los filtros encendidos con valor y el orden; lo buscado no.
//   W-LQ-F4  siempre hay al menos una página.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import { activeCount, EMPTY_QUERY, pageCount, withFilter } from '../../../src/js/components/iswu/navigation/utils/list-query.ts';

const ROUTE = 'js/components/iswu/navigation/list-query';

export default definirPruebas([
  {
    nombre: 'W-LQ-F1 la consulta de una lista esta registrada y tiene los cuatro archivos',
    categoria: 'what',
    correr({ expect, eq }) {
      expect('en el catálogo', APP_TAGS.includes('iswc-list-query'));
      eq('su ruta', RUTAS['iswc-list-query'], ROUTE);
      for (const ext of ['ts', 'scss', 'md', 'json']) expect(ext, existsSync(join(Deno.cwd(), 'src', `${ROUTE}.${ext}`)));
    },
  },
  {
    nombre: 'W-LQ-F2 elegir enciende el filtro, vaciarlo lo apaga y apagarlo conserva su valor',
    categoria: 'what',
    correr({ eq }) {
      const on = withFilter({}, 'price', { value: '5' });
      eq('encendido', JSON.stringify(on), '{"price":{"active":true,"value":"5","to":""}}');
      eq('vaciado', withFilter(on, 'price', { value: '' })['price']?.active, false);
      eq('apagado a mano', JSON.stringify(withFilter(on, 'price', { active: false })), '{"price":{"active":false,"value":"5","to":""}}');
    },
  },
  {
    nombre: 'W-LQ-F3 se cuentan los filtros encendidos con valor y el orden',
    categoria: 'what',
    correr({ eq }) {
      eq('sin nada', activeCount({ ...EMPTY_QUERY, q: 'algo' }), 0);
      const filters = { a: { active: true, value: '1', to: '' }, b: { active: false, value: '1', to: '' }, c: { active: true, value: '', to: '' } };
      eq('uno y el orden', activeCount({ ...EMPTY_QUERY, filters, sort: '-a' }), 2);
    },
  },
  {
    nombre: 'W-LQ-F4 siempre hay al menos una pagina',
    categoria: 'what',
    correr({ eq }) {
      eq('vacía', pageCount(0, 30), 1);
      eq('justa', pageCount(30, 30), 1);
      eq('una más', pageCount(31, 30), 2);
    },
  },
]);
