// @contexto INDICE.md · agents/skills/README.md
// promotion-builder.test.ts — e2e de `<iswc-promotion-builder>`: el asistente de tres pasos (beneficio, audiencia y
// especificaciones) con el resumen lateral y el guardado. La página de prueba es `view/promotion-builder/index.html`:
// siembra los grupos, los segmentos y las promociones con el motor de DER.
//
//   W-PBX-01  la pieza tiene los tres pasos y el resumen lateral.
//   W-PBX-02  el beneficio y la audiencia se escriben y el resumen los enseña.
//   W-PBX-03  el tipo de beneficio cambia el campo que se ve.
//   W-PBX-04  guardar escribe la promoción en la base de datos del navegador.
//   W-PBX-05  sin beneficio no se puede guardar (la pieza lo avisa).
import { definirPruebas } from '../../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/promotion-builder/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** El estado del asistente (el paso, el resumen y si se puede guardar). */
async function estado(selector: string): Promise<{
  step: number;
  canSave: boolean;
  saved: boolean;
  pasos: boolean[];
  stepsDone: number;
  name: string;
  discountValue: number;
  audienceType: string;
  audienceId: string;
}> {
  return pagina!.evaluate((sel) => {
    const pieza = document.querySelector(sel) as (HTMLElement & {
      shadowRoot: ShadowRoot | null;
      step?: number;
      canSave?: boolean;
      saved?: boolean;
      name?: string;
      discountValue?: number;
      audienceType?: string;
      audienceId?: string;
      summary?: { steps?: boolean[]; stepsDone?: number };
    }) | null;
    return {
      step: pieza?.step ?? 0,
      canSave: pieza?.canSave ?? false,
      saved: pieza?.saved ?? false,
      pasos: pieza?.summary?.steps ?? [],
      stepsDone: pieza?.summary?.stepsDone ?? 0,
      name: pieza?.name ?? '',
      discountValue: pieza?.discountValue ?? 0,
      audienceType: pieza?.audienceType ?? '',
      audienceId: pieza?.audienceId ?? '',
    };
  }, selector);
}

/** El texto visible de un nodo dentro del shadow (los nodos ocultos no cuentan). */
async function texto(selector: string, clase: string): Promise<string> {
  return pagina!.evaluate((args) => {
    const pieza = document.querySelector(args.selector) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const nodo = pieza?.shadowRoot?.querySelector(args.clase) as HTMLElement | null;
    if (!nodo || nodo.hidden) return '';
    return nodo.textContent?.trim() ?? '';
  }, { selector, clase });
}

/** Escribe en un campo del shadow (el nombre, el porcentaje, las fechas…). */
async function escribir(selector: string, nombre: string, valor: string): Promise<boolean> {
  return pagina!.evaluate(async (args) => {
    const pieza = document.querySelector(args.selector) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const campo = pieza?.shadowRoot?.querySelector(`[name="${args.nombre}"]`) as HTMLInputElement | null;
    if (!campo) return false;
    campo.value = args.valor;
    campo.dispatchEvent(new Event('input', { bubbles: true }));
    await pieza.actualizacionCompleta;
    return true;
  }, { selector, nombre, valor });
}

/** Elige el tipo de beneficio (un radio del grupo de tipos). */
async function elegirTipo(selector: string, valor: string): Promise<boolean> {
  return pagina!.evaluate(async (args) => {
    const pieza = document.querySelector(args.selector) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const radio = pieza?.shadowRoot?.querySelector(`input.tipo[value="${args.valor}"]`) as HTMLInputElement | null;
    if (!radio) return false;
    radio.click();
    await pieza.actualizacionCompleta;
    return true;
  }, { selector, valor });
}

/** Elige una audiencia en el selector que va dentro del asistente. */
async function elegirAudiencia(selector: string, valor: string): Promise<boolean> {
  return pagina!.evaluate(async (args) => {
    const pieza = document.querySelector(args.selector) as (HTMLElement & { shadowRoot: ShadowRoot | null; audienceId?: string }) | null;
    const selectorAudiencia = pieza?.shadowRoot?.querySelector('iswc-segment-picker') as (HTMLElement & {
      shadowRoot: ShadowRoot | null;
      value?: string;
      select?: (id: string) => void;
    }) | null;
    if (!selectorAudiencia) return false;
    const radio = selectorAudiencia.shadowRoot?.querySelector(`input[name="audiencia"][value="${args.valor}"]`) as HTMLInputElement | null;
    if (!radio) return false;
    radio.click();
    await pieza.actualizacionCompleta;
    // Si el radio ya estaba marcado (la corrida anterior), el clic no cambia nada: se usa la API del selector.
    if (pieza.audienceId !== args.valor && typeof selectorAudiencia.select === 'function') {
      selectorAudiencia.select(args.valor);
      await pieza.actualizacionCompleta;
    }
    return pieza.audienceId === args.valor;
  }, { selector, valor });
}

/** Pulsa un botón del asistente (anterior, siguiente o guardar). */
async function press(selector: string, clase: string): Promise<boolean> {
  return pagina!.evaluate(async (args) => {
    const pieza = document.querySelector(args.selector) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const boton = pieza?.shadowRoot?.querySelector(args.clase) as HTMLButtonElement | null;
    if (!boton) return false;
    boton.click();
    await pieza.actualizacionCompleta;
    return true;
  }, { selector, clase });
}

/** Las anotaciones del registro de la pagina. */
async function registro(): Promise<string[]> {
  return pagina!.evaluate(() => Array.from(document.querySelectorAll('#log li')).map((li) => li.textContent ?? ''));
}

/** Deja el asistente como estaba (cada prueba es independiente). */
async function reiniciar(): Promise<void> {
  await pagina!.evaluate(async () => {
    const pieza = document.querySelector('#principal') as (HTMLElement & {
      shadowRoot: ShadowRoot | null;
      name?: string;
      discountValue?: number;
      audienceType?: string;
      audienceId?: string;
      validFrom?: string;
      validTo?: string;
      maxUses?: number;
      minAmount?: number;
      saved?: boolean;
      step?: number;
    }) | null;
    if (!pieza) return;
    pieza.name = '';
    pieza.discountValue = 0;
    pieza.audienceType = 'grupo';
    pieza.audienceId = '';
    pieza.validFrom = '';
    pieza.validTo = '';
    pieza.maxUses = 0;
    pieza.minAmount = 0;
    pieza.saved = false;
    pieza.step = 1;
    const selectorAudiencia = pieza.shadowRoot?.querySelector('iswc-segment-picker') as (HTMLElement & { value?: string; actualizacionCompleta?: Promise<unknown> }) | null;
    if (selectorAudiencia) {
      selectorAudiencia.value = '';
      await selectorAudiencia.actualizacionCompleta;
    }
    await pieza.actualizacionCompleta;
  });
}

export default definirPruebas([
  {
    nombre: 'W-PBX-01 la pieza tiene los tres pasos y el resumen lateral',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.waitForTimeout(300);
      const pasos = await pagina!.evaluate(() => {
        const pieza = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const stepper = pieza?.shadowRoot?.querySelector('iswc-stepper') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        return {
          pasos: pieza?.shadowRoot?.querySelectorAll('iswc-stepper iswc-stepper-step').length ?? 0,
          activo: stepper?.getAttribute('active') ?? '',
          etiquetas: Array.from(pieza?.shadowRoot?.querySelectorAll('iswc-stepper-step') ?? []).map((p) => p.getAttribute('label') ?? ''),
        };
      });
      expect('el indicador de pasos tiene tres pasos', pasos.pasos === 3, `pasos=${pasos.pasos}`);
      expect('el primer paso es el de beneficio', pasos.etiquetas[0]?.toLowerCase().includes('beneficio') ?? false, `etiquetas=${pasos.etiquetas.join(',')}`);
      expect('el segundo paso es el de audiencia', pasos.etiquetas[1]?.toLowerCase().includes('audiencia') ?? false, `etiquetas=${pasos.etiquetas.join(',')}`);
      expect('el tercer paso es el de especificaciones', pasos.etiquetas[2]?.toLowerCase().includes('especific') ?? false, `etiquetas=${pasos.etiquetas.join(',')}`);
      expect('el indicador está en el primer paso', pasos.activo === '0', `activo="${pasos.activo}"`);
      const resumen = await texto('#principal', '.resumen');
      expect('el resumen lateral está a la vista', resumen.includes('Resumen'), `resumen="${resumen}"`);
      const panel = await pagina!.evaluate(() => {
        const pieza = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const paneles = Array.from(pieza?.shadowRoot?.querySelectorAll('.panel') ?? []);
        return paneles.map((p) => (p as HTMLElement).hidden);
      });
      expect('solo se ve el panel del paso que está a la vista', panel.length === 3 && panel[0] === false && panel[1] === true && panel[2] === true, `paneles=${JSON.stringify(panel)}`);
      const ficha = await estado('#principal');
      expect('el asistente está en el primer paso', ficha.step === 1, `paso=${ficha.step}`);
    },
  },
  {
    nombre: 'W-PBX-02 el beneficio y la audiencia se escriben y el resumen los enseña',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      expect('se escribe el nombre', await escribir('#principal', 'nombre', 'Café gratis'), 'no sale el campo del nombre');
      expect('se escribe el porcentaje', await escribir('#principal', 'valor', '20'), 'no sale el campo del porcentaje');
      const trasBeneficio = await estado('#principal');
      expect('la pieza guarda el valor del beneficio', trasBeneficio.discountValue === 20, `valor=${trasBeneficio.discountValue}`);
      expect('el paso del beneficio está listo', trasBeneficio.pasos[0] === true, `pasos=${JSON.stringify(trasBeneficio.pasos)}`);
      const beneficio = await texto('#principal', '.resumen-beneficio');
      expect('el resumen enseña el beneficio', beneficio.includes('20'), `beneficio="${beneficio}"`);
      expect('se elige el grupo VIP', await elegirAudiencia('#principal', 'G-2'), 'no sale el grupo del selector');
      const trasAudiencia = await estado('#principal');
      expect('la pieza guarda la audiencia', trasAudiencia.audienceId === 'G-2', `audiencia="${trasAudiencia.audienciaId}"`);
      expect('el paso de la audiencia está listo', trasAudiencia.pasos[1] === true, `pasos=${JSON.stringify(trasAudiencia.pasos)}`);
      const audiencia = await texto('#principal', '.resumen-audiencia');
      expect('el resumen enseña la audiencia', audiencia.includes('VIP'), `audiencia="${audiencia}"`);
      expect('con el beneficio y la audiencia se puede guardar', trasAudiencia.canSave === true, 'no se puede guardar');
      const paso = await texto('#principal', '.paso');
      expect('la línea del paso se anuncia', paso.includes('1'), `paso="${paso}"`);
    },
  },
  {
    nombre: 'W-PBX-03 el tipo de beneficio cambia el campo que se ve',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      expect('se elige el tipo monto', await elegirTipo('#principal', 'monto'), 'no sale el radio del monto');
      const campos = await pagina!.evaluate(() => {
        const pieza = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const porcentaje = pieza?.shadowRoot?.querySelector('.campo-porcentaje') as HTMLElement | null;
        const monto = pieza?.shadowRoot?.querySelector('.campo-monto') as HTMLElement | null;
        return { porcentaje: porcentaje?.hidden ?? true, monto: monto?.hidden ?? true };
      });
      expect('con el tipo monto se ve el importe', campos.monto === false, `monto=${campos.monto}`);
      expect('con el tipo monto no se ve el porcentaje', campos.porcentaje === true, `porcentaje=${campos.porcentaje}`);
      expect('se elige el tipo porcentaje', await elegirTipo('#principal', 'porcentaje'), 'no sale el radio del porcentaje');
      const tras = await pagina!.evaluate(() => {
        const pieza = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const porcentaje = pieza?.shadowRoot?.querySelector('.campo-porcentaje') as HTMLElement | null;
        const monto = pieza?.shadowRoot?.querySelector('.campo-monto') as HTMLElement | null;
        return { porcentaje: porcentaje?.hidden ?? false, monto: monto?.hidden ?? false };
      });
      expect('con el tipo porcentaje se ve el porcentaje', tras.porcentaje === false, `porcentaje=${tras.porcentaje}`);
      expect('con el tipo porcentaje no se ve el importe', tras.monto === true, `monto=${tras.monto}`);
    },
  },
  {
    nombre: 'W-PBX-04 guardar escribe la promocion en la base de datos del navegador',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      expect('se escribe el nombre', await escribir('#principal', 'nombre', 'Café gratis'), 'no sale el campo del nombre');
      expect('se escribe el porcentaje', await escribir('#principal', 'valor', '20'), 'no sale el campo del porcentaje');
      expect('se elige el grupo VIP', await elegirAudiencia('#principal', 'G-2'), 'no sale el grupo del selector');
      expect('se escribe la vigencia desde', await escribir('#principal', 'vigencia-desde', '2026-01-01'), 'no sale la fecha desde');
      expect('se escribe la vigencia hasta', await escribir('#principal', 'vigencia-hasta', '2026-02-01'), 'no sale la fecha hasta');
      expect('se escriben los usos maximos', await escribir('#principal', 'max-usos', '100'), 'no sale el campo de los usos');
      const ficha = await estado('#principal');
      expect('los tres pasos están listos', ficha.stepsDone === 3, `pasos=${ficha.stepsDone}`);
      expect('se pulsa guardar', await press('#principal', '.boton-guardar'), 'no sale el boton de guardar');
      await pagina!.waitForTimeout(400);
      const guardadas = await pagina!.evaluate(async () => {
        const leer = globalThis.leerPromociones;
        if (typeof leer !== 'function') return [];
        return await leer();
      });
      expect('la promoción queda en la base de datos', guardadas.length >= 1, `promociones=${guardadas.length}`);
      const fila = guardadas.find((item) => item['nombre'] === 'Café gratis');
      expect('la promoción guardada es la que se escribió', fila != null, `filas=${JSON.stringify(guardadas)}`);
      expect('la fila guarda el tipo de descuento', fila?.['tipo_descuento'] === 'porcentaje', `tipo="${String(fila?.['tipo_descuento'] ?? '')}"`);
      expect('la fila guarda el valor', Number(fila?.['valor'] ?? 0) === 20, `valor=${String(fila?.['valor'] ?? '')}`);
      expect('la fila guarda la audiencia', fila?.['audiencia_tipo'] === 'grupo' && fila?.['audiencia_id'] === 'G-2', `audiencia="${String(fila?.['audiencia_id'] ?? '')}"`);
      expect('la fila guarda la vigencia', fila?.['vigencia_desde'] === '2026-01-01' && fila?.['vigencia_hasta'] === '2026-02-01', `vigencia="${String(fila?.['vigencia_desde'] ?? '')}"`);
      expect('la fila guarda los usos maximos', Number(fila?.['max_usos'] ?? 0) === 100, `usos=${String(fila?.['max_usos'] ?? '')}"`);
      const log = await registro();
      expect('el registro anota el guardado', log.some((linea) => linea.includes('guardado: Café gratis')), `log="${log.join(' | ')}"`);
      const tras = await estado('#principal');
      expect('la pieza marca la promoción como guardada', tras.saved === true, 'no está guardada');
    },
  },
  {
    nombre: 'W-PBX-05 sin beneficio no se puede guardar (la pieza lo avisa)',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      const antes = await estado('#principal');
      expect('sin beneficio no se puede guardar', antes.canSave === false, 'se puede guardar');
      const deshabilitado = await pagina!.evaluate(() => {
        const pieza = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const boton = pieza?.shadowRoot?.querySelector('.boton-guardar') as HTMLButtonElement | null;
        return boton?.disabled ?? false;
      });
      expect('el boton de guardar está deshabilitado', deshabilitado === true, 'está habilitado');
      const guardado = await pagina!.evaluate(async () => {
        const pieza = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null; save?: () => Promise<boolean> }) | null;
        if (typeof pieza?.save !== 'function') return true;
        return await pieza.save();
      });
      expect('el guardado sin beneficio no sale', guardado === false, 'ha guardado');
      await pagina!.waitForTimeout(200);
      const log = await registro();
      expect('el registro anota que no se pudo guardar', log.some((linea) => linea.includes('no se pudo guardar')), `log="${log.join(' | ')}"`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-promotion-builder-ready'), null, { timeout: 20_000 });
    await pagina.waitForTimeout(500);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
