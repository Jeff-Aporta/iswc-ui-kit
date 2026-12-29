// @contexto INDICE.md · src/js/components/iswu/navigation/shortcut-bar.md
// shortcut-bar.test.ts — salud de la barra de accesos y su editor: el registro y las cuentas, sin navegador.
//
//   W-SHB-F1  las dos piezas están registradas y tienen sus cuatro archivos.
//   W-SHB-F2  lo que llega se lee sin romperse: sin clave o repetido no entra.
//   W-SHB-F3  la lista queda con los fijos primero, sin repetir, sin inventados y con tope.
//   W-SHB-F4  fijar, quitar y mover respetan a los fijos y el tope.
//   W-SHB-F5  la barra se reparte: «Más» sale solo si hace falta y ocupa un puesto.
//   W-SHB-F6  lo que la persona no ve se conserva y gasta puestos.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import { fit, moveKey, normalize, pinKey, readItems, readKeys, splitKeys, unpinKey } from '../../../src/js/components/iswu/navigation/utils/shortcuts.ts';

const CARPETA = 'js/components/iswu/navigation';

export default definirPruebas([
  {
    nombre: 'W-SHB-F1 las dos piezas están registradas y tienen los cuatro archivos',
    categoria: 'what',
    async correr({ expect }) {
      const galeria = await Deno.readTextFile('view/demo/manifest.json');
      for (const nombre of ['shortcut-bar', 'shortcut-editor']) {
        const tag = `iswc-${nombre}`;
        expect(`${tag} está en APP_TAGS`, APP_TAGS.includes(tag));
        expect(`${tag} tiene ruta`, RUTAS[tag] === `${CARPETA}/${nombre}`, String(RUTAS[tag]));
        expect(`${tag} está en la galería`, galeria.includes(`"${tag}"`));
        for (const ext of ['ts', 'scss', 'md', 'json']) expect(`${nombre}.${ext}`, existsSync(join('src', CARPETA, `${nombre}.${ext}`)), 'no existe');
      }
    },
  },
  {
    nombre: 'W-SHB-F2 la lista que llega se lee sin romperse',
    categoria: 'what',
    async correr({ expect }) {
      const items = readItems([{ key: 'a', title: 'A' }, { title: 'sin clave' }, null, { key: 'a', title: 'repetida' }, { key: 'b', title: 3, badge: 4 }, 'x']);
      expect('quedan las dos válidas', items.map((i) => i.key).join() === 'a,b', items.map((i) => i.key).join());
      expect('un título que no es texto queda vacío', items[1]?.title === '', String(items[1]?.title));
      expect('el aviso se conserva', items[1]?.badge === 4);
      expect('lo que no es lista es una lista vacía', readItems('x').length === 0 && readKeys(undefined).length === 0);
      expect('las claves se leen sin repetir ni vacías', readKeys(['a', 'a', '', 3, 'b']).join() === 'a,b');
    },
  },
  {
    nombre: 'W-SHB-F3 la lista queda con los fijos primero, sin repetir, sin inventados y con tope',
    categoria: 'what',
    async correr({ expect }) {
      const known = ['chat', 'a', 'b', 'c', 'd'];
      expect('el fijo se pone primero si falta', normalize(known, ['a', 'b'], ['chat'], 12).join() === 'chat,a,b');
      expect('el fijo se pone primero si venía después', normalize(known, ['a', 'chat'], ['chat'], 12).join() === 'chat,a');
      expect('sin repetir y sin inventados', normalize(known, ['a', 'a', 'zzz', 'b'], ['chat'], 12).join() === 'chat,a,b');
      expect('el tope corta lo que sobra', normalize(known, ['a', 'b', 'c', 'd'], ['chat'], 3).join() === 'chat,a,b');
      expect('el tope no quita un fijo', normalize(known, ['a'], ['chat'], 0).join() === 'chat');
    },
  },
  {
    nombre: 'W-SHB-F4 fijar, quitar y mover respetan a los fijos y el tope',
    categoria: 'what',
    async correr({ expect }) {
      const bar = ['chat', 'a', 'b', 'c'];
      expect('quitar un fijo no hace nada', unpinKey(bar, 'chat', ['chat']) === bar);
      expect('quitar uno suelto lo quita', unpinKey(bar, 'b', ['chat']).join() === 'chat,a,c');
      expect('fijar no pasa por delante de un fijo', pinKey(bar, 'd', ['chat'], 12, 0).join() === 'chat,d,a,b,c');
      expect('fijar con el tope lleno no hace nada', pinKey(bar, 'd', ['chat'], 4) === bar);
      expect('fijar uno ya fijado no hace nada', pinKey(bar, 'a', ['chat'], 12) === bar);
      expect('mover no pasa de los fijos', moveKey(bar, 'c', 0, ['chat']).join() === 'chat,c,a,b');
      expect('mover al final', moveKey(bar, 'a', 99, ['chat']).join() === 'chat,b,c,a');
      expect('un fijo no se mueve', moveKey(bar, 'chat', 2, ['chat']) === bar);
      expect('sin cambio devuelve la misma lista', moveKey(bar, 'a', 1, ['chat']) === bar && moveKey(bar, 'zz', 1, ['chat']) === bar);
    },
  },
  {
    nombre: 'W-SHB-F5 la barra se reparte y «Más» solo sale si hace falta',
    categoria: 'what',
    async correr({ expect }) {
      expect('cinco fijados y nada más: salen todos', JSON.stringify(fit(5, 0, 5)) === '{"shown":5,"more":false}');
      expect('seis fijados en cinco puestos: cuatro y «Más»', JSON.stringify(fit(6, 0, 5)) === '{"shown":4,"more":true}');
      expect('algo sin fijar saca «Más» aunque quepa todo', JSON.stringify(fit(3, 2, 5)) === '{"shown":3,"more":true}');
      expect('«Más» ocupa un puesto', JSON.stringify(fit(5, 1, 5)) === '{"shown":4,"more":true}');
      expect('un solo elemento', JSON.stringify(fit(1, 0, 5)) === '{"shown":1,"more":false}');
      expect('doce en una ventana baja', JSON.stringify(fit(12, 0, 7)) === '{"shown":6,"more":true}');
      expect('nunca menos de uno', fit(3, 0, 0).shown === 1);
    },
  },
  {
    nombre: 'W-SHB-F6 lo que la persona no ve se conserva y gasta puestos',
    categoria: 'what',
    async correr({ expect }) {
      const parts = splitKeys(['chat', 'a', 'b'], ['chat', 'oculto', 'a', 'b'], ['chat'], 3);
      expect('lo que no existe se separa', parts.extra.join() === 'oculto', parts.extra.join());
      expect('gasta un puesto del tope', parts.kept.join() === 'chat,a', parts.kept.join());
    },
  },
]);
