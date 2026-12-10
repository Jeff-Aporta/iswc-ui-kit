// @contexto INDICE.md · agents/skills/README.md
// contrato-componentes.test.ts — guardián de la arquitectura común: todo componente registrado trae sus archivos
// y su demo. Se apoya en `kit-tags.ts` (APP_TAGS + RUTAS) y en el catálogo de la demo.
//
//   W-COMP-08  cada tag registrado tiene su módulo (.ts) y su ficha (.md + .json) con el MISMO tag
//   W-COMP-08  el .scss está si el componente tiene estilo propio (el módulo importa `iswc:css`)
//   W-COMP-08  cada .json es iswc-preview/v1 y está en la galería (view/demo/manifest.json)
//   W-COMP-08  las fichas NUEVAS de la LIB siguen la plantilla (front matter + las seis secciones + playground)
//
// Una LIB puede publicar dos clases de componente:
//   - las PROPIAS (creadas aquí): ficha con front matter `name:` y el estándar entero (plantilla + playground);
//   - las MOVIDAS del núcleo (protocolo 17): conservan la ficha del kit (`tag:` en vez de `name:`), sus
//     estilos si los tenía y su bloque `demo` si lo tenían. No se les exige el estándar de la LIB:
//     el núcleo no las rewrite (protocolo 17 §0.1: nada se reescribe al mover).
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, PREFIJO, RUTAS, VIEW_TAGS } from '../../../src/js/kit-tags.ts';

const raiz = new URL('../../../', import.meta.url);
const demo = new URL('view/demo/', raiz);
const SECCIONES = ['Anatomía', 'Atributos observados', 'Props', 'Eventos', 'Slots', 'Ejemplos'];

/** Ficha de cada tag según el catálogo de la demo (`{ tag, file }`): es la ruta de su ficha de verdad. */
const fichas = (): Map<string, string> => {
  const salida = new Map<string, string>();
  try {
    const catalogo = JSON.parse(Deno.readTextFileSync(new URL('manifest.json', demo))) as { tag: string; file: string }[];
    for (const e of catalogo) salida.set(e.tag, e.file.split('?')[0]!);
  } catch { /* sin catálogo: lo comprueba el otro guardián */ }
  return salida;
};

/** Un componente: su módulo (RUTAS) y su ficha (catálogo de la demo). */
const componentes = (): { tag: string; modulo: string; ficha: string | null }[] => [
  ...APP_TAGS.map((tag) => ({ tag, modulo: RUTAS[tag] ?? `js/components/${PREFIJO}/${tag}`, ficha: null })),
  ...Object.entries(VIEW_TAGS).flatMap(([vista, tags]) => tags.map((tag) => ({ tag, modulo: `view/${vista}/components/${tag}`, ficha: null }))),
];

const leer = (ruta: string): Promise<string | null> => Deno.readTextFile(new URL(ruta, raiz)).catch(() => null);
/** Fuente de un módulo: los de `js/…` viven en `src/`; los de vista (`view/…`) en la raíz. */
const fuente = (modulo: string, ext: string): string => `${modulo.startsWith('view/') ? '' : 'src/'}${modulo}.${ext}`;

export default definirPruebas([
  {
    nombre: 'contrato W-COMP-08 cada componente tiene su módulo y su ficha',
    categoria: 'what',
    async correr({ expect }) {
      const catalogo = fichas();
      for (const { tag, modulo } of componentes()) {
        const ts = await leer(fuente(modulo, 'ts'));
        expect(`${tag}.ts`, ts !== null, 'no existe');
        const scss = await leer(fuente(modulo, 'scss'));
        // El .scss está si el componente tiene estilo propio; hay componentes del kit sin hoja (iswc-demo).
        if (ts && ts.includes("iswc:css")) expect(`${tag}.scss`, scss !== null, 'no existe');
        const ficha = catalogo.get(tag);
        if (!ficha) continue; // lo comprueba el guardián de la demo (W-DEMO-03)
        const def = await leer(new URL(ficha, demo).href.replace(raiz.href, ''));
        expect(`${tag}.json`, def !== null, 'no existe');
        if (!def) continue;
        const j = JSON.parse(def) as { $schema?: string; tag?: string };
        expect(`${tag} esquema`, j.$schema === 'iswc-preview/v1' && j.tag === tag, 'no es iswc-preview/v1 de este tag');
        const md = await leer(new URL(ficha, demo).href.replace(/\.json$/, '.md').replace(raiz.href, ''));
        expect(`${tag}.md`, md !== null, 'no existe');
      }
    },
  },
  {
    nombre: 'contrato W-COMP-08 cada componente propio de la LIB sigue la plantilla',
    categoria: 'what',
    async correr({ expect }) {
      const catalogo = fichas();
      for (const [tag, ficha] of catalogo) {
        const md = await leer(new URL(ficha.replace(/\.json$/, '.md'), demo).href.replace(raiz.href, ''));
        if (md === null) continue;
        // Las fichas que VIENEN del kit tienen su propio formato (`tag:` en vez de `name:`): el estándar de
        // ficha (front matter con name/description + las seis secciones) se exige a las fichas NUEVAS de la LIB.
        if (!/^---\r?\nname: /.test(md)) continue;
        expect(`${tag} front matter`, new RegExp(`^---\r?\\nname: ${tag}\\r?\\ndescription: .+`).test(md), 'falta name o description');
        const faltan = SECCIONES.filter((s) => !new RegExp(`^## ${s}\\s*$`, 'm').test(md));
        expect(`${tag} secciones`, faltan.length === 0, faltan.join(', '));
        expect(`${tag} anatomía`, !md.includes('exclude: Anatomía'), 'la Anatomía no se excluye');
        const def = JSON.parse((await leer(new URL(ficha, demo).href.replace(raiz.href, ''))) ?? '{}') as {
          sections?: { blocks?: { kind?: string; controls?: unknown[] }[] }[];
        };
        const bloques = (def.sections ?? []).flatMap((s) => s.blocks ?? []);
        expect(`${tag} playground`, bloques.some((b) => b.kind === 'demo' && b.controls?.length), 'sin bloque demo con controles');
      }
    },
  },
  {
    nombre: 'contrato W-COMP-08 todo componente registrado tiene su línea en la galería',
    categoria: 'what',
    async correr({ expect }) {
      const enGaleria = new Set(fichas().keys());
      for (const { tag } of componentes()) expect(`${tag} galería`, enGaleria.has(tag), 'falta en view/demo/manifest.json');
    },
  },
]);
