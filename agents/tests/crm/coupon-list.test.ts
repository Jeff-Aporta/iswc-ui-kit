// @contexto INDICE.md · agents/skills/README.md
// coupon-list.test.ts — la prueba de la lista de cupones (`<iswc-coupon-list>`): su registro en la LIB, sus cuatro
// archivos y las reglas del dominio (limpiar los cupones y los canjes, calcular el estado, los usos, el historial de
// canje y los filtros).
//
//   W-CPN-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-CPN-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-CPN-03  los cupones y los canjes se limpian (JSON, array, repetidos y los que no valen).
//   W-CPN-04  el estado se calcula con la vigencia y con los usos (vencido, agotado, programado, activo, pausado).
//   W-CPN-05  los usos salen de la fila o de los canjes que cuentan, y el limite decide el agotamiento.
//   W-CPN-06  el historial de canje es el del cupon (por codigo o por id) y va del mas nuevo al mas antiguo.
//   W-CPN-07  los filtros (el estado y la busqueda) dejan solo los cupones que se piden.
//   W-CPN-08  la pieza REUSA el motor de DER, las entidades compartidas y su pagina de prueba existe.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, ROUTES } from '../../../src/js/kit-tags.ts';
import {
  redemptionAccount,
  redemptionsOf,
  dayOf,
  ofState,
  statesOf,
  filterCoupons,
  filterActive,
  todayOf,
  normalizeRedemptions,
  normalizeCoupons,
  sortByCode,
  usesOf,
} from '../../../src/js/components/iswu/crm/utils/coupon-list.ts';
import { ENTIDAD_CANJES, ENTIDAD_CUPONES } from '../../../src/js/components/iswu/crm/utils/coupons.ts';

const Root = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const Folder = join(Root, 'src', 'js', 'components', 'iswu', 'crm');

/** El codigo del componente (para leer como se construye). */
const codigo = (): string => readFileSync(join(Folder, 'coupon-list.ts'), 'utf8');

/** El catalogo de la demo (la lista de fichas que la galeria pinta). */
const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(Root, 'view', 'demo', 'manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

/** Los cupones de ejemplo (los de la pagina de prueba). */
const Coupons = [
  { id: 'CUP-1', codigo: 'BIENVENIDA20', nombre: 'Bienvenida', tipo_descuento: 'porcentaje', valor: 20, vigencia_desde: '2026-12-01', vigencia_hasta: '2026-12-31', max_usos: 100, usos: 3, estado: 'activo' },
  { id: 'CUP-2', codigo: 'NAVIDAD50', nombre: 'Navidad', tipo_descuento: 'porcentaje', valor: 50, vigencia_desde: '2026-12-01', vigencia_hasta: '2026-12-25', max_usos: 50, usos: 50, estado: 'activo' },
  { id: 'CUP-3', codigo: 'VERANO15', nombre: 'Verano', tipo_descuento: 'porcentaje', valor: 15, vigencia_desde: '2026-06-01', vigencia_hasta: '2026-08-31', max_usos: 0, usos: 12, estado: 'activo' },
  { id: 'CUP-4', codigo: 'INVIERNO30', nombre: 'Invierno', tipo_descuento: 'monto', valor: 8000, vigencia_desde: '2026-12-20', vigencia_hasta: '2026-12-31', max_usos: 30, usos: 0, estado: 'activo' },
  { id: 'CUP-5', codigo: 'PAUSA10', nombre: 'Pausa', tipo_descuento: 'porcentaje', valor: 10, vigencia_desde: '2026-12-01', vigencia_hasta: '2026-12-31', max_usos: 40, usos: 1, estado: 'pausado' },
];

/** Los canjes de ejemplo (los de la pagina de prueba). */
const Redemptions = [
  { id: 'CA-1', clienteId: 'CLI-1', cupon: 'BIENVENIDA20', fecha: '2026-12-10 10:00', valor: 2000, estado: 'canjeado' },
  { id: 'CA-2', clienteId: 'CLI-2', cupon: 'BIENVENIDA20', fecha: '2026-12-12 18:40', valor: 3500, estado: 'canjeado' },
  { id: 'CA-3', clienteId: 'CLI-3', cupon: 'NAVIDAD50', fecha: '2026-12-05 12:00', valor: 5000, estado: 'anulado' },
];

export default definirPruebas([
  {
    nombre: 'W-CPN-01 la lista de cupones es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-coupon-list'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', ROUTES['iswc-coupon-list'] === 'js/components/iswu/crm/coupon-list', `ruta="${ROUTES['iswc-coupon-list'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-coupon-list');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('crm/coupon-list.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-CPN-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['coupon-list.ts', 'coupon-list.scss', 'coupon-list.md', 'coupon-list.json']) {
        expect(`${nombre} existe`, existsSync(join(Folder, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(Folder, 'coupon-list.json'))) as { $schema?: string; tag?: string; category?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-coupon-list', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha es de la categoria crm', ficha.category === 'crm', `categoria="${ficha.category ?? ''}"`);
      expect('la ficha declara la carga', ficha.events?.some((e) => e.name === 'iswc-coupon-list-load') ?? false, 'falta iswc-coupon-list-load');
      expect('la ficha declara el filtro', ficha.events?.some((e) => e.name === 'iswc-coupon-list-filter') ?? false, 'falta iswc-coupon-list-filter');
      expect('la ficha declara la seleccion', ficha.events?.some((e) => e.name === 'iswc-coupon-select') ?? false, 'falta iswc-coupon-select');
      const md = Deno.readTextFileSync(join(Folder, 'coupon-list.md'), 'utf8');
      expect('la ficha .md tiene el frontmatter del tag', md.includes('tag: iswc-coupon-list'), 'falta el frontmatter');
      expect('la ficha .md documenta los estados', md.includes('### Custom states'), 'falta la tabla de estados');
      expect('la ficha .md documenta los eventos', md.includes('iswc-coupon-list-load'), 'falta la tabla de eventos');
    },
  },
  {
    nombre: 'W-CPN-03 los cupones y los canjes se limpian (JSON, array, repetidos y los que no valen)',
    categoria: 'what',
    correr({ expect }) {
      const ofJson = normalizeCoupons('[{"id":"CUP-1","codigo":"BIENVENIDA20","vigencia_desde":"2026-12-01"}]');
      expect('el JSON de los cupones se lee', ofJson.length === 1, `cupones=${ofJson.length}`);
      expect('el cupon guarda el codigo', ofJson[0]?.codigo === 'BIENVENIDA20', `codigo="${ofJson[0]?.codigo ?? ''}"`);
      expect('la vigencia se queda en el dia', ofJson[0]?.vigenciaDesde === '2026-12-01', `vigencia="${ofJson[0]?.vigenciaDesde ?? ''}"`);
      expect('un cupon sin codigo ni id no existe', normalizeCoupons([{ nombre: 'Sin codigo' }]).length === 0, 'existe');
      expect('un cupon repetido se queda uno', normalizeCoupons([{ id: 'CUP-1' }, { id: 'CUP-1' }]).length === 1, `cupones=${normalizeCoupons([{ id: 'CUP-1' }, { id: 'CUP-1' }]).length}`);
      expect('un JSON roto deja los cupones vacios', normalizeCoupons('{no es json').length === 0, 'hay cupones');
      const inSpanish = normalizeCoupons([{ id: 'CUP-1', codigo: 'X', tipo_descuento: 'monto', vigencia_hasta: '2026-12-31', max_usos: '10', cliente_id: 'CLI-1' }]);
      expect('las claves en español tambien valen', inSpanish[0]?.tipoDescuento === 'monto' && inSpanish[0]?.maxUsos === 10 && inSpanish[0]?.clienteId === 'CLI-1', `cupon=${JSON.stringify(inSpanish[0] ?? null)}`);
      const canjes = normalizeRedemptions([{ id: 'CA-1', cupon: 'BIENVENIDA20', clienteId: 'CLI-1', fecha: '2026-12-10', valor: '2000', estado: 'canjeado' }]);
      expect('los canjes se limpian', canjes.length === 1 && canjes[0]?.valor === 2000, `canjes=${JSON.stringify(canjes)}`);
      expect('un canje sin id no existe', normalizeRedemptions([{ cupon: 'BIENVENIDA20' }]).length === 0, 'existe');
      expect('el dia sale de la fecha con hora', dayOf('2026-12-12 18:40') === '2026-12-12', `dia="${dayOf('2026-12-12 18:40')}"`);
      expect('el dia de hoy es el de la maquina', /^\d{4}-\d{2}-\d{2}$/.test(todayOf('')), 'no es un dia');
    },
  },
  {
    nombre: 'W-CPN-04 el estado se calcula con la vigencia y con los usos (vencido, agotado, programado, activo, pausado)',
    categoria: 'what',
    correr({ expect }) {
      const cupones = normalizeCoupons(Coupons);
      const canjes = normalizeRedemptions(Redemptions);
      const hoy = '2026-12-13';
      const de = (codigo: string) => cupones.find((cupon) => cupon.codigo === codigo);
      expect('el cupon vigente es activo', ofState(de('BIENVENIDA20')!, canjes, hoy) === 'activo', `estado="${ofState(de('BIENVENIDA20')!, canjes, hoy)}"`);
      expect('el cupon sin usos es agotado', ofState(de('NAVIDAD50')!, canjes, hoy) === 'agotado', `estado="${ofState(de('NAVIDAD50')!, canjes, hoy)}"`);
      expect('el cupon pasado de fecha es vencido', ofState(de('VERANO15')!, canjes, hoy) === 'vencido', `estado="${ofState(de('VERANO15')!, canjes, hoy)}"`);
      expect('el cupon que aun no empieza es programado', ofState(de('INVIERNO30')!, canjes, hoy) === 'programado', `estado="${ofState(de('INVIERNO30')!, canjes, hoy)}"`);
      expect('el cupon pausado sale pausado', ofState(de('PAUSA10')!, canjes, hoy) === 'pausado', `estado="${ofState(de('PAUSA10')!, canjes, hoy)}"`);
      expect('un cupon cancelado sale cancelado', ofState({ ...de('BIENVENIDA20')!, estado: 'cancelado' }, canjes, hoy) === 'cancelado', 'no sale cancelado');
      expect('el cupon que vence hoy sigue vigente', ofState({ ...de('BIENVENIDA20')!, vigenciaHasta: '2026-12-13' }, canjes, hoy) === 'activo', 'sale vencido');
      expect('los estados de la lista son los calculados', statesOf(cupones, canjes, hoy).includes('vencido'), 'no sale vencido');
    },
  },
  {
    nombre: 'W-CPN-05 los usos salen de la fila o de los canjes que cuentan, y el limite decide el agotamiento',
    categoria: 'what',
    correr({ expect }) {
      const cupones = normalizeCoupons(Coupons);
      const canjes = normalizeRedemptions(Redemptions);
      const bienvenida = cupones.find((cupon) => cupon.codigo === 'BIENVENIDA20')!;
      expect('los usos declarados mandan', usesOf(bienvenida, canjes) === 3, `usos=${usesOf(bienvenida, canjes)}`);
      const withoutUses = { ...bienvenida, usos: 0 };
      expect('sin usos declarados se cuentan los canjes que cuentan', usesOf(withoutUses, canjes) === 2, `usos=${usesOf(withoutUses, canjes)}`);
      expect('un canje anulado no cuenta', !redemptionAccount('anulado'), 'cuenta');
      expect('un canje canjeado cuenta', redemptionAccount('canjeado'), 'no cuenta');
      const withoutLimit = { ...bienvenida, maxUsos: 0, usos: 999 };
      expect('sin limite no se agota', ofState(withoutLimit, canjes, '2026-12-13') === 'activo', 'sale agotado');
      const onLimit = { ...bienvenida, maxUsos: 3, usos: 3 };
      expect('al limite se agota', ofState(onLimit, canjes, '2026-12-13') === 'agotado', 'no sale agotado');
    },
  },
  {
    nombre: 'W-CPN-06 el historial de canje es el del cupon (por codigo o por id) y va del mas nuevo al mas antiguo',
    categoria: 'what',
    correr({ expect }) {
      const cupones = normalizeCoupons(Coupons);
      const canjes = normalizeRedemptions(Redemptions);
      const bienvenida = cupones.find((cupon) => cupon.codigo === 'BIENVENIDA20')!;
      const suyos = redemptionsOf(bienvenida, canjes);
      expect('los canjes son los del cupon', suyos.length === 2, `canjes=${suyos.length}`);
      expect('el historial va del mas nuevo al mas antiguo', suyos[0]?.id === 'CA-2', `primero=${suyos[0]?.id ?? ''}`);
      const byId = { ...bienvenida, codigo: '' };
      const redemptionById = { id: 'CA-9', cupon: 'CUP-1', clienteId: 'CLI-9', fecha: '2026-12-09 08:00', valor: 100, estado: 'canjeado' };
      expect('el canje tambien nombra al cupon por su id', redemptionsOf(byId, [...canjes, redemptionById]).length === 1, `canjes=${redemptionsOf(byId, [...canjes, redemptionById]).length}`);
      const navidad = cupones.find((cupon) => cupon.codigo === 'NAVIDAD50')!;
      expect('cada cupon tiene su historial', redemptionsOf(navidad, canjes).length === 1, `canjes=${redemptionsOf(navidad, canjes).length}`);
      expect('un cupon sin canjes no tiene historial', redemptionsOf(cupones.find((cupon) => cupon.codigo === 'INVIERNO30')!, canjes).length === 0, 'tiene canjes');
    },
  },
  {
    nombre: 'W-CPN-07 los filtros (el estado y la busqueda) dejan solo los cupones que se piden',
    categoria: 'what',
    correr({ expect }) {
      const cupones = sortByCode(normalizeCoupons(Coupons));
      const canjes = normalizeRedemptions(Redemptions);
      const hoy = '2026-12-13';
      expect('la lista va por codigo', cupones[0]?.codigo === 'BIENVENIDA20', `primero=${cupones[0]?.codigo ?? ''}`);
      const activos = filterCoupons(cupones, canjes, { estado: 'activo', busqueda: '' }, hoy);
      expect('el filtro de estado deja los activos', activos.length === 1 && activos[0]?.codigo === 'BIENVENIDA20', `cupones=${activos.length}`);
      expect('el filtro de estado no distingue mayusculas', filterCoupons(cupones, canjes, { estado: 'VENCIDO', busqueda: '' }, hoy).length === 1, 'no encuentra');
      const expired = filterCoupons(cupones, canjes, { estado: 'vencido', busqueda: '' }, hoy);
      expect('el filtro deja el vencido', expired[0]?.codigo === 'VERANO15', `codigo="${expired[0]?.codigo ?? ''}"`);
      const buscados = filterCoupons(cupones, canjes, { estado: '', busqueda: 'navi' }, hoy);
      expect('la busqueda mira en el codigo y en el nombre', buscados.length === 1 && buscados[0]?.codigo === 'NAVIDAD50', `cupones=${buscados.length}`);
      const byName = filterCoupons(cupones, canjes, { estado: '', busqueda: 'verano' }, hoy);
      expect('la busqueda tambien mira en el nombre', byName.length === 1 && byName[0]?.codigo === 'VERANO15', `cupones=${byName.length}`);
      expect('sin filtros sale todo', filterCoupons(cupones, canjes, { estado: '', busqueda: '' }, hoy).length === 5, 'no sale todo');
      expect('hay filtros puestos', filterActive({ estado: 'activo', busqueda: '' }), 'no hay');
      expect('sin filtros no hay filtros puestos', !filterActive({ estado: '', busqueda: '' }), 'hay');
    },
  },
  {
    nombre: 'W-CPN-08 la pieza REUSA el motor de DER, las entidades compartidas y su pagina de prueba existe',
    categoria: 'what',
    correr({ expect }) {
      const fuente = codigo();
      expect('el motor de DER se pide por el alias del import map', fuente.includes("'@der/navegador'"), 'no pide el motor por el alias');
      expect('la pieza usa las entidades compartidas', fuente.includes("from './utils/coupons.js'") && fuente.includes('ENTIDAD_CUPONES') && fuente.includes('ENTIDAD_CANJES'), 'no usa las entidades compartidas');
      expect('las entidades del canje son las del modulo compartido', ENTIDAD_CANJES.plural === 'canje', `plural="${ENTIDAD_CANJES.plural}"`);
      expect('la entidad del cupon declara la vigencia y los usos', 'vigencia_desde' in ENTIDAD_CUPONES.schema.columns && 'max_usos' in ENTIDAD_CUPONES.schema.columns, 'faltan columnas');
      expect('la pagina de prueba existe', existsSync(join(Root, 'view', 'coupon-list', 'index.html')), 'falta view/coupon-list/index.html');
      const indice = readFileSync(join(Root, 'view', 'index.html'), 'utf8');
      expect('la pagina de prueba esta en el indice', indice.includes('coupon-list/'), 'falta el enlace en view/index.html');
      const pagina = readFileSync(join(Root, 'view', 'coupon-list', 'index.html'), 'utf8');
      expect('la pagina siembra con el motor de DER', pagina.includes("import('@der/navegador')"), 'no siembra los datos');
      expect('la pagina declara las mismas entidades', pagina.includes("plural: 'cupon'") && pagina.includes("plural: 'canje'"), 'no declara las entidades');
      expect('la pagina siembra y lee en la misma base', pagina.includes("const BASE = 'iswc-demo-crm'") && pagina.includes('base="iswc-demo-crm"'), 'la pagina siembra y lee en bases distintas');
    },
  },
]);
