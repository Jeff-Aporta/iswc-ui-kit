// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// batch-bar.test.ts — guardián de la barra de lote (`iswc-batch-bar`): registro, fichas y qué acciones se ofrecen.
//
//   W-BB-F1  la pieza está registrada (APP_TAGS y RUTAS), tiene los cuatro archivos y está en el catálogo.
//   W-BB-F2  ofrece las acciones con su `minimo` y `maximo`: fuera de rango se ven apagadas.
//   W-BB-F3  rechaza las acciones mal formadas.
//   W-BB-F4  la ficha documenta el API.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';

const RAIZ = Deno.cwd();
const leer = (rel: string): Promise<string> => Deno.readTextFile(join(RAIZ, rel)).catch(() => '');
const logica = () => import('../../../src/js/components/iswu/actions/utils/batch-bar.ts');

export default definirPruebas([
  {
    nombre: 'W-BB-F1 la barra de lote está registrada y tiene los cuatro archivos',
    categoria: 'what',
    async correr({ expect }) {
      expect('el tag está en APP_TAGS', APP_TAGS.includes('iswc-batch-bar'), 'no está en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-batch-bar'] === 'js/components/iswu/actions/batch-bar', `ruta=${RUTAS['iswc-batch-bar']}`);
      for (const ext of ['ts', 'scss', 'md', 'json']) {
        expect(`batch-bar.${ext}`, existsSync(join(RAIZ, 'src/js/components/iswu/actions', `batch-bar.${ext}`)), 'no existe');
      }
      expect('el catálogo de la galería lo lista', (await leer('view/demo/manifest.json')).includes('iswc-batch-bar'), 'falta en view/demo/manifest.json');
    },
  },
  {
    nombre: 'W-BB-F2 la barra apaga la acción que no aplica con esa cantidad',
    categoria: 'what',
    async correr({ expect }) {
      const { botonesDe } = await logica();
      const acciones = [{ id: 'abrir', titulo: 'Abrir', maximo: 1 }, { id: 'unir', titulo: 'Unir', icono: 'mdi:merge', minimo: 2 }, { id: 'borrar', titulo: 'Borrar' }];
      const apagadas = (n: number) => botonesDe(acciones, n).filter((b) => b.apagada).map((b) => b.id).join();
      expect('con uno', apagadas(1) === 'unir', apagadas(1));
      expect('con tres', apagadas(3) === 'abrir', apagadas(3));
      expect('sin icono sigue valiendo', botonesDe(acciones, 1)[0]!.icono === '', 'icono');
    },
  },
  {
    nombre: 'W-BB-F3 la barra rechaza las acciones mal formadas',
    categoria: 'what',
    async correr({ expect }) {
      const { botonesDe } = await logica();
      expect('sin título no entra', botonesDe([{ id: 'x' }], 1).length === 0, 'entró');
      expect('las buenas entran aunque haya una mala', botonesDe([{ id: 'x' }, { id: 'y', titulo: 'Y' }], 1).length === 1, 'se perdió la buena');
      expect('lo que no es lista no rompe', botonesDe('nada', 1).length === 0, 'rompió');
    },
  },
  {
    nombre: 'W-BB-F4 la ficha de la barra de lote documenta su API',
    categoria: 'what',
    async correr({ expect }) {
      const md = await leer('src/js/components/iswu/actions/batch-bar.md');
      for (const algo of ['count', 'actions', 'iswc-batch-action', 'iswc-batch-release', 'seleccion']) {
        expect(`la ficha nombra ${algo}`, md.includes(algo), 'falta');
      }
      const json = await leer('src/js/components/iswu/actions/batch-bar.json');
      expect('la demo apunta al tag', json.includes('"iswc-batch-bar"') && json.includes('"target"'), 'sin playground');
    },
  },
]);
