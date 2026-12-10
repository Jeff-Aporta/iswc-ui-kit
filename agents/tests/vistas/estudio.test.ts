// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// estudio.test.ts — guardián de la vista «estudio» del plugin: existe, está registrada y su shell está en la galería.
//
//   W-VIEW-02  la vista «estudio» tiene su index.html, su README.md, su demo/ y su components/ con el shell
//   W-VIEW-03  el shell de la vista está en VIEW_TAGS y su línea está en el catálogo de la galería
//   W-VIEW-04  la página de la vista y su demo llevan las marcas de precarga que escribe el build
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { VIEW_TAGS } from '../../../src/js/kit-tags.ts';

const RAIZ = Deno.cwd();
const VISTA = 'estudio';
const SHELL = 'iswm-estudio-medios';
const ruta = (...partes: string[]): string => join(RAIZ, 'view', VISTA, ...partes);

export default definirPruebas([
  {
    nombre: 'W-VIEW-02 la vista «estudio» tiene index.html, README.md, demo/ y components/',
    categoria: 'what',
    correr({ expect }) {
      for (const parte of ['index.html', 'README.md', 'demo/index.html', 'components/all.ts']) {
        expect(`${VISTA}/${parte}`, existsSync(ruta(parte)), 'no existe');
      }
      expect(`${VISTA}/components/${SHELL}.ts`, existsSync(ruta('components', `${SHELL}.ts`)), 'no existe');
      expect(`${VISTA}/utils/muestras.ts`, existsSync(ruta('utils', 'muestras.ts')), 'no existe');
    },
  },
  {
    nombre: 'W-VIEW-03 el shell de la vista está en VIEW_TAGS y en el catálogo de la galería',
    categoria: 'what',
    async correr({ expect }) {
      expect('VIEW_TAGS.estudio', (VIEW_TAGS[VISTA] ?? []).includes(SHELL), 'el shell no está registrado en VIEW_TAGS');
      const manifest = JSON.parse(await Deno.readTextFile(join(RAIZ, 'view/demo/manifest.json'))) as { tag: string }[];
      expect('galería', manifest.some((m) => m.tag === SHELL), 'falta su línea en view/demo/manifest.json');
    },
  },
  {
    nombre: 'W-VIEW-04 la página de la vista y su demo llevan las marcas de precarga',
    categoria: 'what',
    async correr({ expect }) {
      for (const pagina of ['index.html', 'demo/index.html']) {
        const texto = await Deno.readTextFile(ruta(pagina));
        expect(`${VISTA}/${pagina} marcas`, texto.includes('<!-- iswc:precarga:inicio -->') && texto.includes('<!-- iswc:precarga:fin -->'), 'faltan las marcas del build');
      }
    },
  },
]);
