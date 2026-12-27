// @contexto INDICE.md · agents/skills/README.md
// promotion-builder.test.ts — la prueba del asistente de promoción (`<iswc-promotion-builder>`): su registro en la LIB, sus
// cuatro archivos, las reglas del asistente (el borrador, los pasos que están listos y la fila que se guarda) y el reuso
// del catálogo (el indicador de pasos, el selector de audiencia y el campo de importe).
//
//   W-PB-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-PB-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-PB-03  el borrador se limpia y los tres pasos dicen si estan listos.
//   W-PB-04  la fila que se guarda y la que sale de la base son la misma.
//   W-PB-05  la pieza REUSA el catalogo y su pagina de prueba existe.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  AUDIENCE_TYPES,
  DISCOUNT_TYPES,
  audienceNameOf,
  datesOk,
  discountTypeOf,
  draftOfRow,
  isDate,
  newPromotionId,
  normalizeDraft,
  rowOf,
  stepsReady,
  summaryOf,
} from '../../../src/js/components/iswu/crm/utils/promotion-builder.ts';
import { readPage } from '../read-page.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswu', 'crm');

/** El codigo del componente (para leer como se construye). */
const codigo = (): string => readFileSync(join(CARPETA, 'promotion-builder.ts'), 'utf8');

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
    nombre: 'W-PB-01 el asistente de promocion es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-promotion-builder'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-promotion-builder'] === 'js/components/iswu/crm/promotion-builder', `ruta="${RUTAS['iswc-promotion-builder'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-promotion-builder');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('crm/promotion-builder.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-PB-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['promotion-builder.ts', 'promotion-builder.scss', 'promotion-builder.md', 'promotion-builder.json']) {
        expect(`${nombre} existe`, existsSync(join(CARPETA, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'promotion-builder.json'), 'utf8')) as { $schema?: string; tag?: string; category?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-promotion-builder', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha es de la categoria crm', ficha.category === 'crm', `categoria="${ficha.category ?? ''}"`);
      expect('la ficha declara la carga', ficha.events?.some((e) => e.name === 'iswc-promotion-load') ?? false, 'falta iswc-promotion-load');
      expect('la ficha declara el guardado', ficha.events?.some((e) => e.name === 'iswc-promotion-save') ?? false, 'falta iswc-promotion-save');
      expect('la ficha declara el paso', ficha.events?.some((e) => e.name === 'iswc-promotion-step') ?? false, 'falta iswc-promotion-step');
      expect('la ficha declara el intento invalido', ficha.events?.some((e) => e.name === 'iswc-promotion-invalid') ?? false, 'falta iswc-promotion-invalid');
      const md = Deno.readTextFileSync(join(CARPETA, 'promotion-builder.md'), 'utf8');
      expect('la ficha .md tiene el frontmatter del tag', md.includes('tag: iswc-promotion-builder'), 'falta el frontmatter');
      expect('la ficha .md documenta los estados', md.includes('### Custom states'), 'falta la tabla de estados');
      expect('la ficha .md documenta los eventos', md.includes('iswc-promotion-save'), 'falta la tabla de eventos');
      expect('la ficha .md documenta el reuso del catalogo', md.includes('iswc-segment-picker') && md.includes('iswc-money-input'), 'falta el reuso');
    },
  },
  {
    nombre: 'W-PB-03 el borrador se limpia y los tres pasos dicen si estan listos',
    categoria: 'what',
    correr({ expect }) {
      expect('los dos tipos de beneficio son los del plan', DISCOUNT_TYPES.length === 2 && DISCOUNT_TYPES.includes('porcentaje') && DISCOUNT_TYPES.includes('monto'), `tipos=${DISCOUNT_TYPES.join(',')}`);
      expect('los tres tipos de audiencia son los del plan', AUDIENCE_TYPES.length === 3 && AUDIENCE_TYPES.includes('grupo') && AUDIENCE_TYPES.includes('segmento') && AUDIENCE_TYPES.includes('no-inclusivo'), `tipos=${AUDIENCE_TYPES.join(',')}`);
      expect('un tipo que no existe es porcentaje', discountTypeOf('inventado') === 'porcentaje', 'no es porcentaje');
      const vacio = normalizeDraft({});
      expect('un borrador vacio no tiene nombre', vacio.name === '', `nombre="${vacio.name}"`);
      expect('un borrador vacio no tiene paso listo', stepsReady(vacio).every((listo) => listo === false), `pasos=${JSON.stringify(stepsReady(vacio))}`);
      const completo = normalizeDraft({
        name: 'Café gratis',
        discountType: 'porcentaje',
        discountValue: 20,
        audienceType: 'grupo',
        audienceId: 'G-1',
        validFrom: '2026-01-01',
        validTo: '2026-02-01',
      });
      expect('con nombre y valor el beneficio esta listo', stepsReady(completo)[0] === true, `pasos=${JSON.stringify(stepsReady(completo))}`);
      expect('con audiencia elegida el paso de la audiencia esta listo', stepsReady(completo)[1] === true, `pasos=${JSON.stringify(stepsReady(completo))}`);
      expect('con la vigencia puesta el paso de las especificaciones esta listo', stepsReady(completo)[2] === true, `pasos=${JSON.stringify(stepsReady(completo))}`);
      expect('sin nombre el beneficio no esta listo', stepsReady(normalizeDraft({ discountValue: 10 }))[0] === false, 'esta listo');
      expect('sin valor el beneficio no esta listo', stepsReady(normalizeDraft({ name: 'x' }))[0] === false, 'esta listo');
      expect('la audiencia que no incluye a nadie es una eleccion', stepsReady(normalizeDraft({ name: 'x', discountValue: 5, audienceType: 'no-inclusivo' }))[1] === true, 'no esta listo');
      expect('sin audiencia el paso de la audiencia no esta listo', stepsReady(normalizeDraft({ name: 'x', discountValue: 5 }))[1] === false, 'esta listo');
      expect('una vigencia al reves no esta lista', datesOk('2026-02-01', '2026-01-01') === false, 'esta lista');
      expect('una fecha que no es fecha no vale', isDate('2026-13-01') === false, 'vale');
      expect('una fecha con el formato del ano vale', isDate('2026-01-01') === true, 'no vale');
      const resumen = summaryOf(completo);
      expect('el resumen lleva el nombre', resumen.name === 'Café gratis', `nombre="${resumen.name}"`);
      expect('el resumen lleva el valor del beneficio', resumen.benefit.value === 20, `valor=${resumen.benefit.value}`);
      expect('el resumen cuenta los pasos listos', resumen.stepsDone === 3, `pasos=${resumen.stepsDone}`);
      expect('con el beneficio y la audiencia la promocion se puede guardar', resumen.canSave === true, 'no se puede guardar');
      expect('sin audiencia la promocion no se puede guardar', summaryOf(normalizeDraft({ name: 'x', discountValue: 5 })).canSave === false, 'se puede guardar');
    },
  },
  {
    nombre: 'W-PB-04 la fila que se guarda y la que sale de la base son la misma',
    categoria: 'what',
    correr({ expect }) {
      const borrador = normalizeDraft({
        id: 'P-1',
        name: 'Café gratis',
        discountType: 'monto',
        discountValue: 5000,
        audienceType: 'segmento',
        audienceId: 'S-1',
        validFrom: '2026-01-01',
        validTo: '2026-02-01',
        maxUses: 100,
        minAmount: 20000,
        onePerCustomer: true,
      });
      const fila = rowOf(borrador);
      expect('la fila tiene el nombre', fila['nombre'] === 'Café gratis', `nombre="${String(fila['nombre'] ?? '')}"`);
      expect('la fila tiene el tipo de descuento', fila['tipo_descuento'] === 'monto', `tipo="${String(fila['tipo_descuento'] ?? '')}"`);
      expect('la fila tiene el valor', fila['valor'] === 5000, `valor=${String(fila['valor'] ?? '')}`);
      expect('la fila tiene el tipo de audiencia', fila['audiencia_tipo'] === 'segmento', `tipo="${String(fila['audiencia_tipo'] ?? '')}"`);
      expect('la fila tiene el id de la audiencia', fila['audiencia_id'] === 'S-1', `id="${String(fila['audiencia_id'] ?? '')}"`);
      expect('la fila tiene la vigencia', fila['vigencia_desde'] === '2026-01-01' && fila['vigencia_hasta'] === '2026-02-01', `vigencia="${String(fila['vigencia_desde'] ?? '')}"`);
      expect('la fila tiene los usos maximos', fila['max_usos'] === 100, `usos=${String(fila['max_usos'] ?? '')}`);
      expect('la fila tiene el consumo minimo', fila['minimo_consumo'] === 20000, `minimo=${String(fila['minimo_consumo'] ?? '')}`);
      expect('la fila tiene el uso por cliente', fila['uno_por_cliente'] === 1, `uno="${String(fila['uno_por_cliente'] ?? '')}"`);
      const deLaBase = draftOfRow(fila);
      expect('la fila de la base vuelve al mismo borrador', deLaBase.name === borrador.name && deLaBase.benefit.value === borrador.benefit.value, `borrador=${JSON.stringify(deLaBase)}`);
      expect('la fila de la base vuelve con la audiencia', deLaBase.audience.id === 'S-1', `audiencia="${deLaBase.audience.id}"`);
      expect('la fila de la base vuelve con la vigencia', deLaBase.specs.validTo === '2026-02-01', `vigencia="${deLaBase.specs.validTo}"`);
      const grupos = [{ id: 'G-1', name: 'Frecuentes' }];
      const segmentos = [{ id: 'S-1', name: 'Compra alta' }];
      expect('el nombre de la audiencia se busca por id', audienceNameOf('grupo', 'G-1', grupos, segmentos) === 'Frecuentes', 'no se encuentra');
      expect('el nombre de la audiencia que no incluye a nadie es vacio', audienceNameOf('no-inclusivo', '', grupos, segmentos) === '', 'no es vacio');
      expect('el id de una promocion nueva es propio', newPromotionId(1).startsWith('P-'), 'no empieza por P-');
    },
  },
  {
    nombre: 'W-PB-05 la pieza REUSA el catalogo y su pagina de prueba existe',
    categoria: 'what',
    correr({ expect }) {
      const fuente = codigo();
      expect('el motor de DER se pide por el alias del import map', fuente.includes("'@der/navegador'"), 'no pide el motor por el alias');
      expect('la pieza declara sus entidades', fuente.includes("plural: 'grupo_cliente'") && fuente.includes("plural: 'segmento'") && fuente.includes("plural: 'promocion'"), 'no declara las entidades');
      expect('la pieza REUSA el indicador de pasos del catalogo', fuente.includes("deps = ['iswc-stepper'") || fuente.includes("'iswc-stepper'"), 'no usa el iswc-stepper');
      expect('la pieza REUSA el selector de audiencia del catalogo', fuente.includes("'iswc-segment-picker'"), 'no usa el iswc-segment-picker');
      expect('la pieza REUSA el campo de importe del catalogo', fuente.includes("'iswc-money-input'"), 'no usa el iswc-money-input');
      expect('la pagina de prueba existe', existsSync(join(RAIZ, 'view', 'promotion-builder', 'index.html')), 'falta view/promotion-builder/index.html');
      const indice = readPage(join(RAIZ, 'view', 'index.html'));
      expect('la pagina de prueba esta en el indice', indice.includes('promotion-builder/'), 'falta el enlace en view/index.html');
      const pagina = readPage(join(RAIZ, 'view', 'promotion-builder', 'index.html'));
      expect('la pagina siembra con el motor de DER', pagina.includes("import('@der/navegador')"), 'no siembra los datos');
      expect('la pagina declara las mismas entidades', pagina.includes("plural: 'grupo_cliente'") && pagina.includes("plural: 'segmento'") && pagina.includes("plural: 'promocion'"), 'no declara las entidades');
    },
  },
]);
