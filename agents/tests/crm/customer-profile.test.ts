// @contexto INDICE.md · agents/skills/README.md
// customer-profile.test.ts — la prueba de la ficha del cliente (`<iswc-customer-profile>`): su registro en la LIB,
// sus cuatro archivos y las reglas de la ficha (limpiar los datos, quedarse con lo del cliente y sumar el valor
// acumulado solo con las compras que cuentan).
//
//   W-CP-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-CP-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-CP-03  el cliente, las compras y los canjes se limpian (JSON, array, repetidos y los que no valen).
//   W-CP-04  la ficha se queda con lo del cliente y el valor acumulado solo cuenta las compras que cuentan.
//   W-CP-05  la pieza REUSA el campo del catalogo y su pagina de prueba existe.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  accumulatedValue,
  formatDate,
  normalizeCustomer,
  normalizeOrders,
  normalizeRedemptions,
  orderCounts,
  ordersOf,
  redeemedValue,
  redemptionsOf,
  sortByDateDesc,
} from '../../../src/js/components/iswu/crm/utils/customer-profile.ts';
import { readPage } from '../read-page.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswu', 'crm');

/** El codigo del componente (para leer como se construye). */
const codigo = (): string => readFileSync(join(CARPETA, 'customer-profile.ts'), 'utf8');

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
    nombre: 'W-CP-01 la ficha del cliente es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-customer-profile'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-customer-profile'] === 'js/components/iswu/crm/customer-profile', `ruta="${RUTAS['iswc-customer-profile'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-customer-profile');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('crm/customer-profile.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-CP-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['customer-profile.ts', 'customer-profile.scss', 'customer-profile.md', 'customer-profile.json']) {
        expect(`${nombre} existe`, existsSync(join(CARPETA, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'customer-profile.json'), 'utf8')) as { $schema?: string; tag?: string; category?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-customer-profile', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha es de la categoria crm', ficha.category === 'crm', `categoria="${ficha.category ?? ''}"`);
      expect('la ficha declara la carga', ficha.events?.some((e) => e.name === 'iswc-customer-load') ?? false, 'falta iswc-customer-load');
      expect('la ficha declara la compra', ficha.events?.some((e) => e.name === 'iswc-customer-order') ?? false, 'falta iswc-customer-order');
      const md = Deno.readTextFileSync(join(CARPETA, 'customer-profile.md'), 'utf8');
      expect('la ficha .md tiene el frontmatter del tag', md.includes('tag: iswc-customer-profile'), 'falta el frontmatter');
      expect('la ficha .md documenta los estados', md.includes('### Custom states'), 'falta la tabla de estados');
      expect('la ficha .md documenta los events', md.includes('iswc-customer-load'), 'falta la tabla de eventos');
    },
  },
  {
    nombre: 'W-CP-03 el cliente, las compras y los canjes se limpian (JSON, array, repetidos y los que no valen)',
    categoria: 'what',
    correr({ expect }) {
      const delJson = normalizeCustomer('{"id":"C-1","name":"Ana","document":"CC 1","phone":"300","email":"a@b.co","group":"Frecuente","since":"2026-02-11"}');
      expect('el JSON del cliente se lee', delJson?.name === 'Ana', `cliente=${JSON.stringify(delJson ?? null)}`);
      expect('el cliente guarda el documento', delJson?.document === 'CC 1', `documento="${delJson?.document ?? ''}"`);
      expect('el cliente guarda el grupo', delJson?.group === 'Frecuente', `grupo="${delJson?.group ?? ''}"`);
      expect('un cliente sin nombre ni id no existe', normalizeCustomer('{"telefono":"300"}') === null, 'existe');
      expect('un JSON roto deja el cliente vacio', normalizeCustomer('{no es json') === null, 'existe');
      const enEspanol = normalizeCustomer({ id: 'C-2', nombre: 'Luis', documento: 'CC 2', telefono: '310', correo: 'l@b.co', grupo: 'Nuevo', desde: '2026-11-20' });
      expect('las claves en español tambien valen', enEspanol?.name === 'Luis' && enEspanol?.phone === '310', `cliente=${JSON.stringify(enEspanol ?? null)}`);
      const ordenes = normalizeOrders('[{"id":"O-1","customerId":"C-1","date":"2026-09-20","total":95000,"state":"pagada"}]');
      expect('el JSON de las compras se lee', ordenes.length === 1, `compras=${ordenes.length}`);
      expect('la compra guarda el total', ordenes[0]?.total === 95000, `total=${ordenes[0]?.total ?? 0}`);
      expect('una compra sin id no existe', normalizeOrders([{ customerId: 'C-1', total: 10 }]).length === 0, 'existe');
      expect('una compra repetida se queda una', normalizeOrders([{ id: 'O-1' }, { id: 'O-1' }]).length === 1, `compras=${normalizeOrders([{ id: 'O-1' }, { id: 'O-1' }]).length}`);
      const canjes = normalizeRedemptions([{ id: 'R-1', customerId: 'C-1', coupon: 'VERANO', date: '2026-10-01', value: 25000, state: 'canjeado' }]);
      expect('los canjes se limpian', canjes.length === 1 && canjes[0]?.coupon === 'VERANO', `canjes=${JSON.stringify(canjes)}`);
      expect('un canje sin id no existe', normalizeRedemptions([{ customerId: 'C-1', value: 5 }]).length === 0, 'existe');
    },
  },
  {
    nombre: 'W-CP-04 la ficha se queda con lo del cliente y el valor acumulado solo cuenta las compras que cuentan',
    categoria: 'what',
    correr({ expect }) {
      const compras = normalizeOrders([
        { id: 'O-3', customerId: 'C-1', date: '2026-11-04', total: 180000, state: 'pagada' },
        { id: 'O-2', customerId: 'C-1', date: '2026-09-20', total: 95000, state: 'pagada' },
        { id: 'O-1', customerId: 'C-1', date: '2026-07-02', total: 40000, state: 'anulada' },
        { id: 'O-4', customerId: 'C-2', date: '2026-11-22', total: 32000, state: 'pagada' },
      ]);
      const deAna = ordersOf(compras, 'C-1');
      expect('la ficha se queda con lo del cliente', deAna.length === 3, `compras=${deAna.length}`);
      expect('las compras de otro cliente no vienen', !deAna.some((orden) => orden.id === 'O-4'), 'viene');
      const deLuis = ordersOf(compras, 'C-2');
      expect('cada cliente ve lo suyo', deLuis.length === 1 && deLuis[0]?.id === 'O-4', `compras=${JSON.stringify(deLuis)}`);
      expect('sin cliente no hay compras', ordersOf(compras, '').length === 0, 'hay compras');
      expect('el historial va del mas nuevo al mas antiguo', deAna[0]?.id === 'O-3', `primera=${deAna[0]?.id ?? ''}`);
      expect('el valor acumulado suma las compras que cuentan', accumulatedValue(deAna) === 275000, `valor=${accumulatedValue(deAna)}`);
      expect('una compra anulada no suma', accumulatedValue([{ id: 'O-1', customerId: 'C-1', date: '', total: 40000, state: 'anulada' }]) === 0, 'suma');
      expect('una compra cancelada no suma', !orderCounts('cancelada'), 'cuenta');
      expect('una compra pagada cuenta', orderCounts('pagada'), 'no cuenta');
      const canjes = normalizeRedemptions([
        { id: 'R-2', customerId: 'C-1', coupon: 'VERANO', date: '2026-10-01', value: 25000, state: 'canjeado' },
        { id: 'R-1', customerId: 'C-1', coupon: 'INVIERNO', date: '2026-08-15', value: 15000, state: 'anulado' },
        { id: 'R-3', customerId: 'C-2', coupon: 'OTRO', date: '2026-10-02', value: 5000, state: 'canjeado' },
      ]);
      const canjesDeAna = redemptionsOf(canjes, 'C-1');
      expect('los canjes son del cliente', canjesDeAna.length === 2, `canjes=${canjesDeAna.length}`);
      expect('el valor de los canjes que cuentan', redeemedValue(canjesDeAna) === 25000, `valor=${redeemedValue(canjesDeAna)}`);
      expect('el orden por fecha es del mas nuevo al mas antiguo', sortByDateDesc(canjesDeAna)[0]?.id === 'R-2', `primero=${sortByDateDesc(canjesDeAna)[0]?.id ?? ''}`);
      expect('una fecha rota se deja como esta', formatDate('no es fecha', 'es') === 'no es fecha', 'se formatea');
    },
  },
  {
    nombre: 'W-CP-05 la pieza REUSA el campo del catalogo y su pagina de prueba existe',
    categoria: 'what',
    correr({ expect }) {
      const fuente = codigo();
      expect('el motor de DER se pide por el alias del import map', fuente.includes("'@der/navegador'"), 'no pide el motor por el alias');
      expect('la pieza declara sus entidades', fuente.includes("plural: 'cliente'") && fuente.includes("plural: 'orden'"), 'no declara las entidades');
      expect('los canjes se reusan (una sola entidad, la compartida con la lista de cupones)', fuente.includes('ENTIDAD_CANJES') && fuente.includes("from './utils/cupones.js'"), 'no reusa la entidad de los canjes');
      expect('la pagina de prueba existe', existsSync(join(RAIZ, 'view', 'customer-profile', 'index.html')), 'falta view/customer-profile/index.html');
      const indice = readPage(join(RAIZ, 'view', 'index.html'));
      expect('la pagina de prueba esta en el indice', indice.includes('customer-profile/'), 'falta el enlace en view/index.html');
      const pagina = readPage(join(RAIZ, 'view', 'customer-profile', 'index.html'));
      expect('la pagina siembra con el motor de DER', pagina.includes("import('@der/navegador')"), 'no siembra los datos');
      expect('la pagina declara las mismas entidades', pagina.includes("plural: 'cliente'") && pagina.includes("plural: 'orden'") && pagina.includes("plural: 'canje'"), 'no declara las entidades');
    },
  },
]);
