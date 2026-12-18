// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// slider.test.ts — guardián del API público del slider (`iswc-slider`).
//
//   W-SLIDER-01  la forma del mango se configura POR MANGO: `thumb-start-shape` / `thumb-end-shape`
//                (valores `circle` | `arrow-down`), observados por el componente y aplicados al mango
//                (`data-shape`), con las parts `thumb-start` / `thumb-end` para estilizar cada uno.
//   W-SLIDER-02  la etiqueta de valor tiene un modo nuevo `hover-thumb`: la burbuja aparece SOLO con
//                :hover o :focus-visible del propio mango (nunca al pasar por el control entero) y los
//                modos anteriores (`off`, `auto`, `on`, `with-tooltip`) siguen intactos.
//   W-SLIDER-04  `independent`: dos mangos que son indicadores propios (p. ej. low y cota): pueden cruzarse,
//                no se reordenan ni se limitan entre sí; la flecha tiene el mismo alto y borde que el círculo.
//   W-SLIDER-03  la ficha (.md) y la ficha de la galería (.json) documentan el API nuevo.
import { definirPruebas } from '../../src/vendor/iswc-base/tools/pruebas.ts';

const raiz = new URL('../..', import.meta.url);
const leer = (ruta: string): Promise<string | null> => Deno.readTextFile(new URL(ruta, raiz)).catch(() => null);

export default definirPruebas([
  {
    nombre: 'W-SLIDER-04 mangos independientes: se cruzan sin reordenarse; la flecha con borde y el alto del círculo',
    categoria: 'what',
    async correr({ expect }) {
      const ts = (await leer('src/js/components/iswu/forms/controls/slider.ts')) ?? '';
      const scss = (await leer('src/js/components/iswu/forms/controls/slider.scss')) ?? '';
      const md = (await leer('src/js/components/iswu/forms/controls/slider.md')) ?? '';
      expect('prop independent', /accessor independent\b/.test(ts), 'no declara independent');
      expect('sin reordenar al normalizar', ts.includes('!this.independent ? arr.slice().sort'), 'independent sigue ordenando');
      expect('sin limitar entre mangos', ts.includes('!this.independent && (this.disableSwap'), 'independent sigue limitando');
      expect('flecha del alto del mango', scss.includes('translate: -50% -100%'), 'la flecha no ocupa el alto del mango');
      expect('flecha con borde', /arrow-down[\s\S]*::after[\s\S]*--iswc-bg-elev/.test(scss), 'la flecha no tiene borde');
      expect('documentado', md.includes('independent'), 'la ficha no documenta independent');
    },
  },
  {
    nombre: 'W-SLIDER-01 la forma del mango se configura por thumb (thumb-start-shape / thumb-end-shape)',
    categoria: 'what',
    async correr({ expect }) {
      const ts = (await leer('src/js/components/iswu/forms/controls/slider.ts')) ?? '';
      const scss = (await leer('src/js/components/iswu/forms/controls/slider.scss')) ?? '';
      expect('módulo', ts !== '', 'no se lee slider.ts');
      expect('observa thumb-start-shape', ts.includes("'thumb-start-shape'"), 'no observa el atributo');
      expect('observa thumb-end-shape', ts.includes("'thumb-end-shape'"), 'no observa el atributo');
      expect('formas circle | arrow-down', /SHAPES\s*=\s*\[[^\]]*'circle'[^\]]*'arrow-down'[^\]]*\]/.test(ts), 'no declara las dos formas');
      expect('marca la forma en el mango', ts.includes('data-shape') || ts.includes('dataset.shape'), 'no marca la forma del mango');
      expect('part thumb-start', ts.includes('thumb-start'), 'no expone la part thumb-start');
      expect('part thumb-end', ts.includes('thumb-end'), 'no expone la part thumb-end');
      expect('CSS de la flecha', scss.includes('[data-shape="arrow-down"]'), 'no hay estilo para la flecha');
    },
  },
  {
    nombre: 'W-SLIDER-02 value-label="hover-thumb" muestra la burbuja solo sobre el mango',
    categoria: 'what',
    async correr({ expect }) {
      const ts = (await leer('src/js/components/iswu/forms/controls/slider.ts')) ?? '';
      const scss = (await leer('src/js/components/iswu/forms/controls/slider.scss')) ?? '';
      expect('modo hover-thumb', /VALUE_LABELS\s*=\s*\[[^\]]*'hover-thumb'[^\]]*\]/.test(ts), 'no declara el modo hover-thumb');
      expect('burbuja con hover del mango', scss.includes('.thumb:hover .value-label'), 'no muestra la burbuja al pasar por el mango');
      expect('burbuja con foco del mango', scss.includes('.thumb:focus-visible .value-label'), 'no muestra la burbuja al enfocar el mango');
      expect(
        'el hover del control NO la muestra en hover-thumb',
        scss.includes(':not([value-label="hover-thumb"])'),
        'el hover del control puede pintar la burbuja en el modo hover-thumb'
      );
      for (const modo of ['"auto"', '"on"']) {
        expect(`modo ${modo} conservado`, scss.includes(`[value-label=${modo}]`), `se ha perdido el modo ${modo}`);
      }
    },
  },
  {
    nombre: 'W-SLIDER-03 la ficha y la galería documentan el API nuevo',
    categoria: 'what',
    async correr({ expect }) {
      const md = (await leer('src/js/components/iswu/forms/controls/slider.md')) ?? '';
      const json = (await leer('src/js/components/iswu/forms/controls/slider.json')) ?? '';
      expect('ficha', md !== '', 'no se lee slider.md');
      for (const token of ['thumb-start-shape', 'thumb-end-shape', 'hover-thumb', 'arrow-down', 'thumb-start', 'thumb-end']) {
        expect(`ficha documenta ${token}`, md.includes(token), 'no lo documenta');
      }
      expect('galería documenta el modo nuevo', json.includes('hover-thumb'), 'la ficha .json no lo menciona');
      expect('galería documenta las formas', json.includes('arrow-down'), 'la ficha .json no menciona las formas');
    },
  },
]);
