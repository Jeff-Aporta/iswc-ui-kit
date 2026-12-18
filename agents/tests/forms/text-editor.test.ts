// @contexto INDICE.md · agents/skills/README.md
// text-editor.test.ts — editar texto tiene UNA sola implementacion (grupo 16 del plan del ecosistema):
// `iswc-inline-edit` (contexto en linea) e `iswc-txt-edit` (contexto de fichero) son el mismo editor:
// el contexto es el parametro de la fabrica.
//
//   W-TXT-01  los dos tags usan la misma fabrica (una sola implementacion)
//   W-TXT-02  el nucleo de la pieza es el modulo canonico (el contexto, el parametro)
//   W-TXT-03  ningun modulo copia el nucleo (la logica vive solo en la fabrica)
//   W-TXT-04  la pieza y sus contextos estan documentados
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES } from '../../../src/js/kit-tags.ts';

const Root = Deno.cwd();

/** Los dos tags del editor de texto (cada uno con su contexto). */
const TAGS = ['iswc-inline-edit', 'iswc-txt-edit'];

/** La fabrica: el modulo con la implementacion. */
const NUCLEO = 'src/js/components/iswu/forms/utils/text-editor-core.ts';

export default definirPruebas([
  {
    nombre: 'W-TXT-01 los dos tags usan la misma fabrica (una sola implementacion)',
    categoria: 'what',
    correr({ expect }) {
      const inline = readFileSync(join(Root, 'src/js/components/iswu/forms/editors/inline-edit.ts'), 'utf8');
      const txt = readFileSync(join(Root, 'src/js/components/iswm/files/editors/txt-edit.ts'), 'utf8');
      expect('iswc-inline-edit usa la fabrica', inline.includes('defineTextEditor'), 'no usa la fabrica del editor');
      expect('iswc-txt-edit usa la fabrica', txt.includes('defineTextEditor'), 'no usa la fabrica del editor');
      expect('el contexto en linea es el parametro', inline.includes("context: 'inline'"), 'el contexto no es el parametro');
      expect('el contexto de fichero es el parametro', txt.includes("context: 'file'"), 'el contexto no es el parametro');
    },
  },
  {
    nombre: 'W-TXT-02 los dos tags siguen siendo componentes publicos con su ruta',
    categoria: 'what',
    correr({ expect }) {
      for (const tag of TAGS) {
        expect(`${tag} es un componente publico`, APP_TAGS.includes(tag), 'no esta en APP_TAGS');
        expect(`${tag} tiene ruta publicada`, !!ROUTES[tag], 'sin ruta publicada');
      }
    },
  },
  {
    nombre: 'W-TXT-03 ningun modulo copia el nucleo (la logica vive solo en la fabrica)',
    categoria: 'what',
    correr({ expect }) {
      expect('la fabrica existe', existsSync(join(Root, NUCLEO)), `falta ${NUCLEO}`);
      const nucleo = readFileSync(join(Root, NUCLEO), 'utf8');
      expect('la fabrica declara los dos contextos', nucleo.includes("'inline'") && nucleo.includes("'file'"), 'faltan los contextos');
      expect('la fabrica tiene la logica del editor', nucleo.includes('iswc-save') && nucleo.includes('iswc-change'), 'la logica no esta en la fabrica');
      for (const modulo of ['src/js/components/iswu/forms/editors/inline-edit.ts', 'src/js/components/iswm/files/editors/txt-edit.ts']) {
        const texto = readFileSync(join(Root, modulo), 'utf8');
        expect(`${modulo} no emite los eventos del editor`, !texto.includes("emit(this, 'iswc-save'") && !texto.includes("emit(this, 'iswc-cancel'"), 'el modulo copia la logica del editor');
      }
    },
  },
  {
    nombre: 'W-TXT-04 la pieza y sus contextos estan documentados',
    categoria: 'what',
    correr({ expect }) {
      const inline = readFileSync(join(Root, 'src/js/components/iswu/forms/editors/inline-edit.md'), 'utf8');
      const txt = readFileSync(join(Root, 'src/js/components/iswm/files/editors/txt-edit.md'), 'utf8');
      expect('el contexto en linea esta documentado', inline.includes('en linea') || inline.includes('en línea'), 'falta el contexto');
      expect('el contexto de fichero esta documentado', txt.includes('fichero'), 'falta el contexto');
      expect('la pieza compartida esta documentada', inline.includes('text-editor-core.ts'), 'falta la referencia al nucleo');
    },
  },
]);
