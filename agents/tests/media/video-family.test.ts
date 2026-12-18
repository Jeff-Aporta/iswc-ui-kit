// @contexto INDICE.md · agents/skills/README.md
// video-family.test.ts — el video es UNA pieza (grupo 27 del plan del ecosistema).
// `iswc-video-playlist` (el reproductor con lista) es la unica entrada publica de la familia: el
// reproductor simple (`iswc-video`) es el NUCLEO (el chrome: play, progreso con buffer, volumen,
// velocidad, pantalla completa y picture-in-picture) y la lista lo monta como clip. El tag del
// nucleo sigue enrutando (el puente minimo de los nombres viejos, con fecha) y conserva su ficha
// y su demo, pero ya no es un componente publico.
//
//   W-VID-01  el video tiene una sola entrada publica (iswc-video-playlist)
//   W-VID-02  el nucleo (iswc-video) es interno y conserva su ficha y su demo
//   W-VID-03  el nucleo avisa de la fecha del puente (12-dic-2027)
//   W-VID-04  los controles de reproduccion viven UNA vez (en el nucleo)
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES, TAGS_ALIAS } from '../../../src/js/kit-tags.ts';
import { SOURCES } from '../../../src/utils/sources.ts';

const Root = Deno.cwd();

/** La unica entrada publica de la familia de video. */
const PUBLICA = 'iswc-video-playlist';

/** El nucleo del reproductor (pieza interna). */
const NUCLEO = 'iswc-video';

// La carpeta del componente: la del fuente agrupado por dominio (`SOURCES`).
const Folder = join(Root, 'src', (SOURCES['iswc-video-playlist'] ?? 'js/components/iswm/media/video-playlist').split('/').slice(0, -1).join('/'));

const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(readFileSync(join(Root, 'view/demo/manifest.json'), 'utf8')) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

export default definirPruebas([
  {
    nombre: 'W-VID-01 el video tiene una sola entrada publica',
    categoria: 'what',
    correr({ expect }) {
      expect(`${PUBLICA} es un componente publico`, APP_TAGS.includes(PUBLICA), 'no esta en APP_TAGS');
      expect(`${NUCLEO} no es un componente publico`, !APP_TAGS.includes(NUCLEO), 'sigue en APP_TAGS');
      for (const tag of [PUBLICA, NUCLEO]) {
        expect(`${tag} tiene ruta`, !!ROUTES[tag], 'sin ruta publicada');
      }
    },
  },
  {
    nombre: 'W-VID-02 el nucleo es interno y conserva su ficha y su demo',
    categoria: 'what',
    correr({ expect }) {
      expect(`${NUCLEO} es una pieza interna`, TAGS_ALIAS.includes(NUCLEO), 'no esta en TAGS_ALIAS');
      const inCatalog = new Set(catalogo().map((e) => e.tag));
      expect(`${NUCLEO} en el catalogo de la demo`, inCatalog.has(NUCLEO), 'falta su ficha y su demo');
      expect(`${NUCLEO} en el catalogo de la demo`, inCatalog.has(PUBLICA), 'falta la ficha de la pieza');
      const md = readFileSync(join(Folder, 'video.md'), 'utf8');
      expect(`${NUCLEO}.md dice que es interna`, md.includes('status: internal'), 'la ficha no la marca como interna');
      expect(`${NUCLEO}.md dice que es el nucleo`, md.includes('Nucleo interno'), 'la ficha no dice que es el nucleo');
      expect('el modulo del nucleo existe', existsSync(join(Folder, 'video.ts')), 'falta el modulo del nucleo');
    },
  },
  {
    nombre: 'W-VID-03 el nucleo avisa de la fecha del puente',
    categoria: 'what',
    correr({ expect }) {
      const md = readFileSync(join(Folder, 'video.md'), 'utf8');
      expect(`${NUCLEO}.md avisa de la fecha de retirada`, md.includes('12-dic-2027'), 'la ficha no avisa de la fecha de retirada');
      const ficha = JSON.parse(readFileSync(join(Folder, 'video.json'), 'utf8')) as { description: string };
      expect(`${NUCLEO}.json lo dice`, ficha.description.includes('Nucleo'), `la descripcion dice: ${ficha.description}`);
    },
  },
  {
    nombre: 'W-VID-04 los controles de reproduccion viven UNA vez (en el nucleo)',
    categoria: 'what',
    correr({ expect }) {
      const ts = readFileSync(join(Folder, 'video-playlist.ts'), 'utf8');
      expect('la lista monta el nucleo', ts.includes("import './video.js'"), 'no importa el nucleo');
      expect('la lista no tiene su propio play', !ts.includes('vp-play'), 'la lista se dibuja su propio play');
      expect('la lista no tiene su propia barra de progreso', !ts.includes('vp-seek'), 'la lista se dibuja su propia barra');
      expect('la lista no tiene su propio volumen', !ts.includes('vp-volume'), 'la lista se dibuja su propio volumen');
      expect('la lista no tiene su propio reloj', !ts.includes('vp-time'), 'la lista se dibuja su propio reloj');
      expect('la lista no apaga el chrome del nucleo', !ts.includes('without-controls'), 'la lista apaga el chrome del nucleo');
      const nucleo = readFileSync(join(Folder, 'video.ts'), 'utf8');
      expect('el nucleo tiene el chrome', nucleo.includes('class="seek"') && nucleo.includes('class="volume"'), 'el nucleo no tiene sus controles');
    },
  },
]);
