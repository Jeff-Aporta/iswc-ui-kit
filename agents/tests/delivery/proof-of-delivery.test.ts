// @contexto INDICE.md · agents/skills/README.md
// proof-of-delivery.test.ts — la prueba de la entrega (`<iswc-proof-of-delivery>`): su registro en la LIB, sus cuatro
// archivos y las reglas de la prueba (limpiar el código, saber si coincide y preparar la evidencia).
//
//   W-PD-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-PD-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-PD-03  el codigo se limpia y solo coincide con el codigo esperado de cuatro digitos.
//   W-PD-04  la evidencia se limpia y la que se guarda en la base cabe (con su nombre).
//   W-PD-05  la pieza REUSA el pin y el campo de archivo del catalogo (no los reimplementa) y su pagina de prueba existe.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  CODIGO_LONGITUD,
  codeIsComplete,
  codeMatches,
  evidenceForDb,
  normalizeCode,
  normalizeEvidence,
} from '../../../src/js/components/iswu/delivery/utils/proof-of-delivery.ts';
import { readPage } from '../read-page.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswu', 'delivery');

/** El codigo del componente (para leer como se construye). */
const codigo = (): string => readFileSync(join(CARPETA, 'proof-of-delivery.ts'), 'utf8');

/** El catalogo de la demo (la lista de fichas que la galeria pinta). */
const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(RAIZ, 'view', 'demo', 'manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

export default definirPruebas([
  {
    nombre: 'W-PD-01 la prueba de la entrega es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-proof-of-delivery'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-proof-of-delivery'] === 'js/components/iswu/delivery/proof-of-delivery', `ruta="${RUTAS['iswc-proof-of-delivery'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-proof-of-delivery');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('delivery/proof-of-delivery.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-PD-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['proof-of-delivery.ts', 'proof-of-delivery.scss', 'proof-of-delivery.md', 'proof-of-delivery.json']) {
        expect(`${nombre} existe`, existsSync(join(CARPETA, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'proof-of-delivery.json'), 'utf8')) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-proof-of-delivery', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara el cierre', ficha.events?.some((e) => e.name === 'iswc-proof-verified') ?? false, 'falta iswc-proof-verified');
      expect('la ficha declara el rechazo', ficha.events?.some((e) => e.name === 'iswc-proof-rejected') ?? false, 'falta iswc-proof-rejected');
      expect('la ficha declara la evidencia', ficha.events?.some((e) => e.name === 'iswc-proof-photo') ?? false, 'falta iswc-proof-photo');
    },
  },
  {
    nombre: 'W-PD-03 el codigo se limpia y solo coincide con el codigo esperado de cuatro digitos',
    categoria: 'what',
    correr({ expect }) {
      expect('el codigo son cuatro digitos', CODIGO_LONGITUD === 4, `longitud=${CODIGO_LONGITUD}`);
      expect('el codigo limpio son solo digitos', normalizeCode(' 4 8 2 1 ') === '4821', `codigo="${normalizeCode(' 4 8 2 1 ')}"`);
      expect('el codigo se recorta a cuatro', normalizeCode('482155') === '4821', `codigo="${normalizeCode('482155')}"`);
      expect('el codigo con letras no las trae', normalizeCode('4a8b2c1') === '4821', `codigo="${normalizeCode('4a8b2c1')}"`);
      expect('el codigo completo son cuatro digitos', codeIsComplete('4821'), 'no es completo');
      expect('el codigo incompleto no es completo', !codeIsComplete('482'), 'es completo');
      expect('el codigo que coincide coincide', codeMatches('4821', '4821'), 'no coincide');
      expect('el codigo con espacios coincide', codeMatches(' 4821 ', '4821'), 'no coincide');
      expect('el codigo que no coincide no coincide', !codeMatches('1111', '4821'), 'coincide');
      expect('sin codigo esperado no coincide', !codeMatches('4821', ''), 'coincide');
      expect('con un codigo esperado de menos digitos no coincide', !codeMatches('4821', '482'), 'coincide');
    },
  },
  {
    nombre: 'W-PD-04 la evidencia se limpia y la que se guarda en la base cabe (con su nombre)',
    categoria: 'what',
    correr({ expect }) {
      expect('sin foto no hay evidencia', normalizeEvidence(null) === null, 'hay evidencia');
      expect('una cadena vacia no es evidencia', normalizeEvidence('  ') === null, 'hay evidencia');
      const url = normalizeEvidence('data:image/png;base64,AAAA');
      expect('la evidencia guarda la url', url?.url === 'data:image/png;base64,AAAA', `url="${url?.url ?? ''}"`);
      expect('la evidencia de una data URL se llama evidencia', url?.name === 'evidencia', `nombre="${url?.name ?? ''}"`);
      const objeto = normalizeEvidence({ url: 'https://x.test/foto.png', name: 'foto.png', type: 'image/png', size: 120 });
      expect('la evidencia guarda el nombre', objeto?.name === 'foto.png', `nombre="${objeto?.name ?? ''}"`);
      expect('la evidencia guarda el tipo', objeto?.type === 'image/png', `tipo="${objeto?.type ?? ''}"`);
      expect('la evidencia guarda el tamano', objeto?.size === 120, `tamano=${objeto?.size ?? 0}`);
      const guardado = evidenceForDb(objeto);
      expect('la evidencia se guarda con su url', guardado.evidencia === 'https://x.test/foto.png', `evidencia="${guardado.evidencia}"`);
      expect('la evidencia se guarda con su nombre', guardado.evidenciaNombre === 'foto.png', `nombre="${guardado.evidenciaNombre}"`);
      const sinFoto = evidenceForDb(null);
      expect('sin foto no se guarda nada', sinFoto.evidencia === '' && sinFoto.evidenciaNombre === '', 'se guardo algo');
    },
  },
  {
    nombre: 'W-PD-05 la pieza REUSA el pin y el campo de archivo del catalogo y su pagina de prueba existe',
    categoria: 'what',
    correr({ expect }) {
      const fuente = codigo();
      expect('usa el pin del catalogo', fuente.includes('iswc-pin-input'), 'no usa el pin del catalogo');
      expect('usa el campo de archivo del catalogo', fuente.includes('iswc-file-input'), 'no usa el campo de archivo del catalogo');
      expect('el motor de DER se pide por el alias del import map', fuente.includes("'@der/navegador'"), 'no pide el motor por el alias');
      expect('la pagina de prueba existe', existsSync(join(RAIZ, 'view', 'proof-of-delivery', 'index.html')), 'falta view/proof-of-delivery/index.html');
      const indice = readPage(join(RAIZ, 'view', 'index.html'));
      expect('la pagina de prueba esta en el indice', indice.includes('proof-of-delivery/'), 'falta el enlace en view/index.html');
    },
  },
]);
