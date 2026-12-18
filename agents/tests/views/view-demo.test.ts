// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * view-demo.test.ts — el playground de la LIB (la galería) vive en `view/demo/`, y `view/` solo lleva vistas.
 *
 *   W-VD-01  toda carpeta de `view/` (salvo `view/demo/`) es una vista y tiene su `index.html`
 *   W-VD-02  en `view/` (salvo `view/demo/`) no se define ningún componente: ni `.ts`/`.scss` de componente, ni `components/`
 *   W-VD-03  el playground vive en `view/demo/`, con `index.html` y `manifest.json`
 *   W-VD-04  el catálogo de `view/demo/` lista TODOS los tags registrados (APP_TAGS + VIEW_TAGS)
 *   W-VD-05  el playground presenta las vistas (una entrada por vista, con su página aislada)
 *   W-VD-06  cada tag registrado tiene su módulo y su ficha donde vive (src/js/components/…)
 */
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES, VIEW_TAGS } from '../../../src/js/kit-tags.ts';
import { SOURCES } from '../../../src/utils/sources.ts';

const Root = Deno.cwd();
const PLAYGROUND = 'view/demo';
const leer = (rel: string): string | null => {
  try {
    return Deno.readTextFileSync(join(Root, rel));
  } catch {
    return null;
  }
};

/** Las carpetas de `view/`: cada una es una vista (el playground `view/demo/` no lo es). */
const vistas = (): string[] => {
  const dir = join(Root, 'view');
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && e.name !== 'demo')
    .map((e) => e.name);
};

/** Ficheros (recursivo) que cuelgan de un directorio. */
const ficheros = (dir: string): string[] => {
  const salida: string[] = [];
  const caminar = (d: string): void => {
    if (!existsSync(d)) return;
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) caminar(p);
      else salida.push(p);
    }
  };
  caminar(dir);
  return salida;
};

export default definirPruebas([
  {
    nombre: 'W-VD-01 toda carpeta de view/ tiene su index.html',
    categoria: 'what',
    correr({ expect }) {
      for (const vista of vistas()) {
        expect(`view/${vista}/index.html`, existsSync(join(Root, 'view', vista, 'index.html')), 'no existe');
      }
    },
  },
  {
    nombre: 'W-VD-02 en view/ no hay componentes (ni .ts/.scss ni components/)',
    categoria: 'what',
    correr({ expect }) {
      for (const vista of vistas()) {
        expect(`view/${vista}/components/`, !existsSync(join(Root, 'view', vista, 'components')), 'existe la carpeta components/');
        expect(`view/${vista}/utils/`, !existsSync(join(Root, 'view', vista, 'utils')), 'existe la carpeta utils/');
        for (const f of ficheros(join(Root, 'view', vista))) {
          const isCode = /\.(ts|scss|js|mjs)$/.test(f);
          expect(`${f.slice(Root.length + 1)}`, !isCode, 'en view/ solo hay vistas: nada de código');
        }
      }
    },
  },
  {
    nombre: 'W-VD-03 el playground vive en view/demo/ con index.html y manifest.json',
    categoria: 'what',
    correr({ expect }) {
      expect(`${PLAYGROUND}/`, existsSync(join(Root, PLAYGROUND)), `no existe ${PLAYGROUND}/`);
      expect(`${PLAYGROUND}/index.html`, existsSync(join(Root, PLAYGROUND, 'index.html')), 'no existe');
      expect(`${PLAYGROUND}/manifest.json`, existsSync(join(Root, PLAYGROUND, 'manifest.json')), 'no existe');
    },
  },
  {
    nombre: 'W-VD-04 el catálogo de view/demo/ lista todos los tags registrados',
    categoria: 'what',
    correr({ expect }) {
      const texto = leer(`${PLAYGROUND}/manifest.json`);
      expect(`${PLAYGROUND}/manifest.json`, texto !== null, 'no se puede leer');
      if (!texto) return;
      const catalogo = JSON.parse(texto) as { tag: string }[];
      const inCatalog = new Set(catalogo.map((e) => e.tag));
      for (const tag of [...APP_TAGS, ...Object.values(VIEW_TAGS).flat()]) {
        expect(`${tag} en el catálogo`, inCatalog.has(tag), `falta su línea en ${PLAYGROUND}/manifest.json`);
      }
    },
  },
  {
    nombre: 'W-VD-05 el playground presenta las vistas (con su página aislada)',
    categoria: 'what',
    correr({ expect }) {
      const playground = leer(`${PLAYGROUND}/index.html`);
      expect(`${PLAYGROUND}/index.html`, playground !== null, 'no se puede leer');
      if (!playground) return;
      for (const vista of Object.keys(VIEW_TAGS)) {
        expect(`${PLAYGROUND}/${vista}/index.html`, existsSync(join(Root, PLAYGROUND, vista, 'index.html')), 'la vista no tiene su página en el playground');
        expect(`la vista ${vista} en el playground`, playground.includes(`${vista}/index.html`), 'el playground no la presenta');
      }
    },
  },
  {
    nombre: 'W-VD-07 las URLs locales del playground existen (el registrador se importa con la ruta de la página)',
    categoria: 'what',
    correr({ expect }) {
      const pagina = join(Root, PLAYGROUND, 'index.html');
      expect(`${PLAYGROUND}/index.html`, existsSync(pagina), 'no existe');
      if (!existsSync(pagina)) return;
      const html = Deno.readTextFileSync(pagina);
      const carpeta = dirname(pagina);
      // Las URLs relativas al documento (las que sirven el `dist/` de la LIB) tienen que existir.
      const locales = [...html.matchAll(/(?:src|href)=["']([^"']+)["']|import\(["']([^"']+)["']\)/g)]
        .map((m) => m[1] ?? m[2] ?? '')
        .filter((u) => u.startsWith('.') && u.includes('dist/cdn/'));
      expect('URLs locales en el playground', locales.length > 0, 'el playground no carga nada local');
      for (const url of locales) {
        const withoutStamp = url.split('?')[0] ?? url;
        expect(`${url}`, existsSync(resolve(carpeta, withoutStamp)), `no existe el fichero local: ${url}`);
      }
    },
  },
  {
    nombre: 'W-VD-06 cada tag registrado tiene su módulo y su ficha donde vive (src/js/components/)',
    categoria: 'what',
    correr({ expect }) {
      for (const tag of [...APP_TAGS, ...Object.values(VIEW_TAGS).flat()]) {
        const ruta = ROUTES[tag];
        expect(`${tag} ruta`, !!ruta, 'sin ruta publicada');
        if (!ruta) continue;
        expect(`${tag} en src/js/components/`, ruta.startsWith('js/components/'), `la ruta no apunta a src/js/components/: ${ruta}`);
        // El modulo vive en la carpeta agrupada por dominio (`SOURCES`); lo publicado es la ruta de siempre.
        const base = join(Root, 'src', SOURCES[tag] ?? ruta);
        expect(`${tag}.ts`, existsSync(`${base}.ts`), 'no existe');
        expect(`${tag}.md`, existsSync(`${base}.md`), 'no existe');
        expect(`${tag}.json`, existsSync(`${base}.json`), 'no existe');
      }
    },
  },
]);
