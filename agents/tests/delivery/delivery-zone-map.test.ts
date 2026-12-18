// @contexto INDICE.md · agents/skills/README.md
// delivery-zone-map.test.ts — el mapa de zonas de despacho (`<iswc-delivery-zone-map>`): su registro en la LIB,
// sus cuatro archivos y las reglas del mapa (limpiar zonas y polígonos, dibujar los puntos, el marco del mapa
// y la tarifa).
//
//   W-DZM-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-DZM-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-DZM-03  las zonas y sus puntos sucios se limpian (y el polígono se entiende en los dos formatos).
//   W-DZM-04  el mapa se dibuja: los puntos, el centro, el marco y la zona elegida encima.
//   W-DZM-05  la tarifa se escribe para la gente (con los miles separados).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES } from '../../../src/js/kit-tags.ts';
import {
  EMPTY_VIEWBOX,
  centroid,
  drawableZones,
  formatTariff,
  normalizePoints,
  normalizeZones,
  pointsAttribute,
  viewBoxOf,
  zoneById,
} from '../../../src/js/components/iswu/delivery/utils/zone-map.ts';

const Root = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const Folder = join(Root, 'src', 'js', 'components', 'iswu', 'delivery');

/** El catalogo de la demo (la lista de fichas que la galeria pinta). */
const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(Root, 'view', 'demo', 'manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

export default definirPruebas([
  {
    nombre: 'W-DZM-01 el mapa es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-delivery-zone-map'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', ROUTES['iswc-delivery-zone-map'] === 'js/components/iswu/delivery/delivery-zone-map', `ruta="${ROUTES['iswc-delivery-zone-map'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-delivery-zone-map');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('delivery/delivery-zone-map.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-DZM-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['delivery-zone-map.ts', 'delivery-zone-map.scss', 'delivery-zone-map.md', 'delivery-zone-map.json']) {
        expect(`${nombre} existe`, existsSync(join(Folder, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(Folder, 'delivery-zone-map.json'), 'utf8')) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-delivery-zone-map', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara la carga', ficha.events?.some((e) => e.name === 'iswc-zone-load') ?? false, 'falta iswc-zone-load');
      expect('la ficha declara la eleccion', ficha.events?.some((e) => e.name === 'iswc-zone-select') ?? false, 'falta iswc-zone-select');
    },
  },
  {
    nombre: 'W-DZM-03 las zonas y sus puntos sucios se limpian (y el polígono se entiende en los dos formatos)',
    categoria: 'what',
    correr({ expect }) {
      const zonas = normalizeZones([
        { id: ' Z-1 ', name: ' Norte ', tariff: 4500, points: [{ x: 10, y: 20 }, { x: 30, y: 20 }] },
        { id: '', name: 'Sin identificador' },
        { id: 'Z-2', name: 'Sur', tariff: '7000', points: [[5, 5], [15, 5], [15, 15]] },
      ]);
      expect('la zona sin identificador no vale', zonas.length === 2, `zonas=${zonas.length}`);
      expect('el identificador se limpia', zonas[0]?.id === 'Z-1', `id="${zonas[0]?.id ?? ''}"`);
      expect('el nombre se limpia', zonas[0]?.name === 'Norte', `nombre="${zonas[0]?.name ?? ''}"`);
      expect('la tarifa se lee', zonas[0]?.tariff === 4500, `tarifa=${zonas[0]?.tariff ?? 0}`);
      expect('la tarifa en texto se lee', zonas[1]?.tariff === 7000, `tarifa=${zonas[1]?.tariff ?? 0}`);
      expect('los puntos en pares se entienden', zonas[1]?.points.length === 3, `puntos=${zonas[1]?.points.length ?? 0}`);
      expect('la zona sin nombre usa su identificador', normalizeZones([{ id: 'Z-9' }])[0]?.name === 'Z-9', 'nombre');

      expect('los puntos que no son puntos no valen', normalizePoints([{ x: 'a', y: 2 }, null, 'x']).length === 0, 'puntos');
      expect('los puntos validos se quedan', normalizePoints([{ x: 1, y: 2 }, [3, 4]]).length === 2, 'puntos');
    },
  },
  {
    nombre: 'W-DZM-04 el mapa se dibuja (los puntos, el centro, el marco y la zona elegida encima)',
    categoria: 'what',
    correr({ expect }) {
      const puntos = [{ x: 10, y: 20 }, { x: 30, y: 20 }, { x: 30, y: 40 }];
      expect('los puntos se escriben para el SVG', pointsAttribute(puntos) === '10,20 30,20 30,40', `puntos="${pointsAttribute(puntos)}"`);
      const centro = centroid(puntos);
      expect('el centro es el promedio', centro?.x === 70 / 3 && centro?.y === 80 / 3, `centro=${centro?.x ?? 0},${centro?.y ?? 0}`);
      expect('un polígono sin puntos no tiene centro', centroid([]) === null, 'centro');

      const zonas = normalizeZones([
        { id: 'Z-1', name: 'Norte', tariff: 100, points: [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }] },
        { id: 'Z-2', name: 'Sur', tariff: 200, points: [{ x: 0, y: 20 }, { x: 10, y: 20 }, { x: 10, y: 30 }] },
      ]);
      expect('el marco tiene el margen', viewBoxOf(zonas) === '-2 -2 14 34', `viewBox="${viewBoxOf(zonas)}"`);
      expect('un mapa sin zonas tiene su viewBox', viewBoxOf([]) === EMPTY_VIEWBOX, `viewBox="${viewBoxOf([])}"`);
      expect('la zona se busca por su identificador', zoneById(zonas, 'Z-2')?.name === 'Sur', 'zona');
      expect('una zona que no existe no sale', zoneById(zonas, 'Z-9') === null, 'zona');

      const withChosen = drawableZones(zonas, 'Z-2');
      expect('la zona elegida se dibuja encima', withChosen[withChosen.length - 1]?.id === 'Z-2', `orden=${withChosen.map((z) => z.id).join(',')}`);
      expect('la zona sin polígono no se dibuja', drawableZones([...zonas, { id: 'Z-3', name: 'Sin polígono', tariff: 1, points: [] }]).length === 2, 'zonas');
    },
  },
  {
    nombre: 'W-DZM-05 la tarifa se escribe para la gente (con los miles separados)',
    categoria: 'what',
    correr({ expect }) {
      expect('la tarifa de 4500 se escribe con el punto de miles', formatTariff(4500) === '4.500', `tarifa="${formatTariff(4500)}"`);
      expect('la tarifa de 800 se escribe tal cual', formatTariff(800) === '800', `tarifa="${formatTariff(800)}"`);
      expect('lo que no es numero es cero', formatTariff('hola') === '0', `tarifa="${formatTariff('hola')}"`);
    },
  },
]);
