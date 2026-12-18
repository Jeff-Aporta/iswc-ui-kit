// @contexto INDICE.md · agents/skills/README.md
// date-range-picker.test.ts — el calendario de rango (`<iswc-date-range-picker>`): sus cuatro archivos,
// el rango de meses (min/max) y el scroll continuo (una sola pieza, sin paneles dobles).
//
//   W-DRP-01  el componente tiene los cuatro archivos y su ficha (iswc-preview/v1).
//   W-DRP-02  el rango de meses sale de min/max (por defecto, 12 meses atras y 12 adelante).
//   W-DRP-03  el scroll es continuo: no hay calendarios en paralelo ni barra de navegacion en los meses.
//   W-DRP-04  la ficha y la .md documentan la orientacion, los limites y el separador de año.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { limiteInferior, limiteSuperior, mesAncla, mesesDelRango } from '../../../src/js/components/iswu/forms/utils/month-range.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswu', 'forms');

const fuente = (nombre: string): string => readFileSync(join(CARPETA, nombre), 'utf8');

export default definirPruebas([
  {
    nombre: 'W-DRP-01 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['date-range-picker.ts', 'date-range-picker.scss', 'date-range-picker.md', 'date-range-picker.json']) {
        expect(`${nombre} existe`, existsSync(join(CARPETA, nombre)), 'falta');
      }
      const ficha = JSON.parse(fuente('date-range-picker.json')) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-date-range-picker', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara el cambio', ficha.events?.some((e) => e.name === 'iswc-change') ?? false, 'falta iswc-change');
      expect('la ficha declara el mes a la vista', ficha.events?.some((e) => e.name === 'iswc-month-change') ?? false, 'falta iswc-month-change');
    },
  },
  {
    nombre: 'W-DRP-02 el rango de meses sale de min/max (por defecto, 12 meses atras y 12 adelante)',
    categoria: 'what',
    correr({ expect }) {
      const hoy = new Date(2026, 5, 15);
      expect('sin limites, el rango empieza 12 meses atras', limiteInferior(null, hoy) === '2025-06-01', `valor=${limiteInferior(null, hoy)}`);
      expect('sin limites, el rango termina 12 meses adelante', limiteSuperior(null, hoy) === '2027-06-30', `valor=${limiteSuperior(null, hoy)}`);
      expect('el min dado manda', limiteInferior('2026-03-10', hoy) === '2026-03-10', `valor=${limiteInferior('2026-03-10', hoy)}`);
      expect('el max dado manda', limiteSuperior('2026-08-05', hoy) === '2026-08-05', `valor=${limiteSuperior('2026-08-05', hoy)}`);

      const porDefecto = mesesDelRango(null, null, hoy);
      expect('el rango por defecto trae 25 meses', porDefecto.length === 25, `meses=${porDefecto.length}`);
      expect('el rango por defecto empieza en el mes pasado', porDefecto[0] === '2025-06', `mes=${porDefecto[0] ?? ''}`);
      expect('el rango por defecto termina en el mes que viene', porDefecto[porDefecto.length - 1] === '2027-06', `mes=${porDefecto[porDefecto.length - 1] ?? ''}`);

      const corto = mesesDelRango('2026-07-01', '2026-08-31', hoy);
      expect('un rango corto trae sus dos meses', corto.length === 2, `meses=${corto.length}`);
      expect('el rango corto empieza en julio', corto[0] === '2026-07', `mes=${corto[0] ?? ''}`);
      expect('el rango corto termina en agosto', corto[1] === '2026-08', `mes=${corto[1] ?? ''}`);

      expect('el ancla es el mes de la seleccion', mesAncla('2026-03-04/2026-05-06', null, hoy) === '2026-03', `ancla=${mesAncla('2026-03-04/2026-05-06', null, hoy)}`);
      expect('sin seleccion, el ancla es el atributo month', mesAncla('', '2026-02', hoy) === '2026-02', `ancla=${mesAncla('', '2026-02', hoy)}`);
      expect('sin nada, el ancla es el mes de hoy', mesAncla('', null, hoy) === '2026-06', `ancla=${mesAncla('', null, hoy)}`);
    },
  },
  {
    nombre: 'W-DRP-03 el scroll es continuo: no hay calendarios en paralelo ni barra de navegacion en los meses',
    categoria: 'what',
    correr({ expect }) {
      const ts = fuente('date-range-picker.ts');
      expect('el componente no expone el atributo calendars', !/['"]calendars['"]/.test(ts), 'el atributo calendars sigue vivo');
      expect('los meses no llevan flechas', ts.includes("setAttribute('nav', 'none')"), 'los meses se montan con la barra de navegacion');
      expect('los meses no llevan los selects de mes y ano', ts.includes("setAttribute('views', 'day')"), 'los meses se montan con las vistas de mes y ano');
      expect('los meses se montan sin marco', ts.includes("setAttribute('frameless', '')"), 'los meses se montan con marco propio');
      expect('la orientacion es un atributo', ts.includes("'orientation'"), 'falta el atributo orientation');
      expect('los limites son atributos', ts.includes("'min', 'max'"), 'faltan los atributos min y max');
      expect('hay un separador de ano', ts.includes('year-separator'), 'falta el separador de año');
      expect('los meses se cargan de forma perezosa', ts.includes('IntersectionObserver'), 'no hay carga perezosa');
    },
  },
  {
    nombre: 'W-DRP-04 la ficha y la .md documentan la orientacion, los limites y el separador de año',
    categoria: 'what',
    correr({ expect }) {
      const ficha = fuente('date-range-picker.json');
      expect('la ficha trae la orientacion', ficha.includes('orientation'), 'falta orientation');
      expect('la ficha trae min y max', ficha.includes('<code>min</code>') && ficha.includes('<code>max</code>'), 'faltan min y max');
      expect('la ficha tiene el ejemplo vertical', /orientation=\\?"vertical\\?"/.test(ficha), 'falta el ejemplo vertical');
      expect('la ficha tiene el ejemplo horizontal', /orientation=\\?"horizontal\\?"/.test(ficha), 'falta el ejemplo horizontal');
      const md = fuente('date-range-picker.md');
      expect('la .md documenta orientation', md.includes('| `orientation` |'), 'falta orientation');
      expect('la .md documenta min y max', md.includes('| `min` |') && md.includes('| `max` |'), 'faltan min y max');
      expect('la .md explica el scroll continuo', md.includes('scroll continuo'), 'falta la explicacion del scroll continuo');
    },
  },
  {
    nombre: 'W-DRP-05 el alto por defecto son dos meses y el ancla queda alineada arriba',
    categoria: 'what',
    correr({ expect }) {
      const scss = fuente('date-range-picker.scss');
      expect('el alto del scroll es un token propio', scss.includes('--iswc-date-range-picker-height'), 'falta --iswc-date-range-picker-height');
      expect('el alto por defecto son dos meses', /\--iswc-date-range-picker-height:\s*calc\(var\(--iswc-month-h[^;]*\*\s*2\)/.test(scss), 'el alto no son dos meses');
      expect('el scroll usa ese alto', /max-block-size:\s*var\(--iswc-date-range-picker-height\)/.test(scss), 'el scroll no usa el token de alto');
      expect('el alto del mes se mide en el host', fuente('date-range-picker.ts').includes("this.style.setProperty('--iswc-month-h'"), 'el alto del mes no se mide en el host');
      expect('el ancla se vuelve a alinear tras medir', fuente('date-range-picker.ts').includes('#alineado'), 'el ancla no se realinea');
    },
  },
  {
    nombre: 'W-DRP-06 el tinte del rango va solo en las celdas de dia, no en el panel',
    categoria: 'what',
    correr({ expect }) {
      const scss = fuente('date-range-picker.scss');
      expect('el mes completo en rango no tiñe el panel', !/\[data-range-full\]\s*\{[^}]*background/.test(scss), 'el panel del mes se sigue tiñendo');
      const dp = fuente('date-picker.scss');
      expect('la banda vive en la celda de dia', dp.includes('[data-in-range]') && dp.includes('::before'), 'la banda no esta en la celda');
      expect('la banda se redondea en los extremos del tramo', dp.includes('data-band-start') && dp.includes('data-band-end'), 'faltan los extremos del tramo');
      const ts = fuente('date-picker.ts');
      expect('los extremos del tramo se pintan', ts.includes('data-band-start') && ts.includes('data-band-end'), 'el tramo no se marca');
    },
  },
  {
    nombre: 'W-DRP-07 la barra de scroll no se pega a la columna de dias y el separador de año es un separador',
    categoria: 'what',
    correr({ expect }) {
      const scss = fuente('date-range-picker.scss');
      expect('la barra tiene hueco reservado', scss.includes('scrollbar-gutter: stable both-edges'), 'falta el hueco de la barra');
      expect('la barra es fina', scss.includes('scrollbar-width: thin'), 'la barra no es fina');
      expect('el separador de año tiene linea y año', scss.includes('year-sep-line') && scss.includes('year-sep-label'), 'falta el separador de año');
      expect('el año queda centrado', /grid-template-columns:\s*1fr auto 1fr/.test(scss), 'el año no queda centrado');
      const picker = readFileSync(join(CARPETA, 'utils', 'picker-element.ts'), 'utf8');
      expect('el picker no reenvia el atributo calendars', !/['"]calendars['"]/.test(picker), 'el atributo calendars sigue vivo');
    },
  },
]);
