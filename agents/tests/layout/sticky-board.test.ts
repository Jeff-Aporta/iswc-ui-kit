// @contexto INDICE.md · src/js/components/iswu/layout/sticky-board.md
// sticky-board.test.ts — salud de las notas adhesivas: el registro y las cuentas del tablero, sin navegador.
//
//   W-STK-F1  las dos piezas están registradas y tienen sus cuatro archivos.
//   W-STK-F2  la lista que llega se lee sin romperse: sin id no entra, repetida tampoco, y un color ajeno cae al primero.
//   W-STK-F3  las fijadas van primero y una nota se mueve solo dentro de su grupo.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import { moveNote, readNotes } from '../../../src/js/components/iswu/layout/utils/sticky-notes.ts';

const CARPETA = 'js/components/iswu/layout';
const ids = (notes: readonly { id: string }[]): string => notes.map((n) => n.id).join();

export default definirPruebas([
  {
    nombre: 'W-STK-F1 las dos piezas están registradas y tienen los cuatro archivos',
    categoria: 'what',
    async correr({ expect }) {
      const galeria = await Deno.readTextFile('view/demo/manifest.json');
      for (const nombre of ['sticky-note', 'sticky-board']) {
        const tag = `iswc-${nombre}`;
        expect(`${tag} está en APP_TAGS`, APP_TAGS.includes(tag));
        expect(`${tag} tiene ruta`, RUTAS[tag] === `${CARPETA}/${nombre}`, String(RUTAS[tag]));
        expect(`${tag} está en la galería`, galeria.includes(`"${tag}"`));
        for (const ext of ['ts', 'scss', 'md', 'json']) expect(`${nombre}.${ext}`, existsSync(join('src', CARPETA, `${nombre}.${ext}`)), 'no existe');
      }
    },
  },
  {
    nombre: 'W-STK-F2 la lista que llega se lee sin romperse',
    categoria: 'what',
    async correr({ expect }) {
      const notes = readNotes([{ id: 7, text: 'a', color: '#ff0000' }, { text: 'sin id' }, null, { id: '7', text: 'repetida' }, { id: 'b', pinned: true, text: 3 }]);
      expect('quedan las dos válidas, la fijada primero', ids(notes) === 'b,7', ids(notes));
      expect('un color ajeno cae al primero', notes[1]?.color === 'amarillo', notes[1]?.color);
      expect('un texto que no es texto queda vacío', notes[0]?.text === '', notes[0]?.text);
      expect('lo que no es lista es una lista vacía', readNotes('x').length === 0 && readNotes(undefined).length === 0);
    },
  },
  {
    nombre: 'W-STK-F3 una nota se mueve solo dentro de su grupo',
    categoria: 'what',
    async correr({ expect }) {
      const notes = readNotes([{ id: 'a', pinned: true }, { id: 'b', pinned: true }, { id: 'c' }, { id: 'd' }, { id: 'e' }]);
      expect('mueve en su grupo', ids(moveNote(notes, 'e', 2)) === 'a,b,e,c,d', ids(moveNote(notes, 'e', 2)));
      expect('una suelta no pasa de las fijadas', ids(moveNote(notes, 'e', 0)) === 'a,b,e,c,d', ids(moveNote(notes, 'e', 0)));
      expect('una fijada no baja con las sueltas', ids(moveNote(notes, 'a', 9)) === 'b,a,c,d,e', ids(moveNote(notes, 'a', 9)));
      expect('sin cambio devuelve la misma lista', moveNote(notes, 'c', 2) === notes && moveNote(notes, 'zz', 1) === notes);
    },
  },
]);
