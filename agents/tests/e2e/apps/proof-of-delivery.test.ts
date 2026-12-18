// @contexto INDICE.md · agents/skills/README.md
// proof-of-delivery.test.ts — e2e de `<iswc-proof-of-delivery>`: pide el código de cuatro dígitos, admite la foto de
// la evidencia y cierra la entrega SOLO si el código coincide (si no, la entrega sigue abierta). La página de prueba
// es `view/proof-of-delivery/index.html`: siembra las entregas con el motor de DER (la base de datos del navegador).
//
//   W-POD-01  la pieza pide el codigo de cuatro digitos y avisa de que espera.
//   W-POD-02  el codigo que no coincide deja la entrega abierta y avisa.
//   W-POD-03  el codigo que coincide cierra la entrega, avisa y la guarda en la base de datos.
//   W-POD-04  la foto de la evidencia se admite (la vista previa sale y avisa).
//   W-POD-05  con require-photo, el codigo solo no cierra la entrega: hace falta la foto.
import { definirPruebas } from '../../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/proof-of-delivery/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** El estado que muestra la pieza (el estado y el mensaje). */
async function estado(selector: string): Promise<{ status: string; texto: string }> {
  return pagina!.evaluate((sel) => {
    const pieza = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const nodo = pieza?.shadowRoot?.querySelector('.status') as HTMLElement | null;
    return { status: nodo?.dataset['status'] ?? '', texto: nodo?.textContent?.trim() ?? '' };
  }, selector);
}

/** Escribe el codigo en las casillas del pin (como si lo escribiera la persona). */
async function escribirEnElPin(selector: string, codigo: string): Promise<void> {
  await pagina!.evaluate((args) => {
    const pieza = document.querySelector(args.selector) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const pin = pieza?.shadowRoot?.querySelector('iswc-pin-input') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const celdas = Array.from(pin?.shadowRoot?.querySelectorAll('input.cell') ?? []);
    celdas.forEach((celda, i) => {
      const input = celda as HTMLInputElement;
      input.value = args.codigo[i] ?? '';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }, { selector, codigo });
}

/** Las anotaciones del registro de la pagina. */
async function registro(): Promise<string[]> {
  return pagina!.evaluate(() => Array.from(document.querySelectorAll('#log li')).map((li) => li.textContent ?? ''));
}

/** Las entregas guardadas en la base de datos del navegador. */
async function entregas(): Promise<Record<string, unknown>[]> {
  return pagina!.evaluate(async () => {
    const leer = (globalThis as unknown as { leerEntregas?: () => Promise<Record<string, unknown>[]> }).leerEntregas;
    return leer ? await leer() : [];
  });
}

/** Adjunta la foto de ejemplo a la pieza. */
async function adjuntarFoto(selector: string): Promise<void> {
  await pagina!.evaluate(async (sel) => {
    const pieza = document.querySelector(sel) as (HTMLElement & { attachPhoto?: (v: unknown) => Promise<void> }) | null;
    const foto = (globalThis as unknown as { fotoProof?: string }).fotoProof ?? '';
    await pieza?.attachPhoto?.(foto);
  }, selector);
}

export default definirPruebas([
  {
    nombre: 'W-POD-01 la pieza pide el codigo de cuatro digitos y avisa de que espera',
    categoria: 'what',
    async correr({ expect }) {
      const celdas = await pagina!.evaluate(() => {
        const pieza = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const pin = pieza?.shadowRoot?.querySelector('iswc-pin-input') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        return pin?.shadowRoot?.querySelectorAll('input.cell').length ?? 0;
      });
      expect('el codigo se escribe en cuatro casillas', celdas === 4, `celdas=${celdas}`);
      const aviso = await estado('#principal');
      expect('la pieza espera el codigo', aviso.status === 'pending', `estado="${aviso.status}"`);
      expect('la pieza dice que espera el codigo', aviso.texto.toLowerCase().includes('código'), `texto="${aviso.texto}"`);
    },
  },
  {
    nombre: 'W-POD-02 el codigo que no coincide deja la entrega abierta y avisa',
    categoria: 'what',
    async correr({ expect }) {
      await escribirEnElPin('#otro-codigo', '9999');
      await pagina!.waitForTimeout(300);
      const aviso = await estado('#otro-codigo');
      expect('la pieza rechaza el codigo', aviso.status === 'rejected', `estado="${aviso.status}"`);
      expect('la pieza dice que la entrega sigue abierta', aviso.texto.toLowerCase().includes('sigue abierta'), `texto="${aviso.texto}"`);
      const log = await registro();
      expect('el registro anota el rechazo', log.some((linea) => linea.includes('rechazada: P-3')), `log="${log.join(' | ')}"`);
      const guardadas = await entregas();
      expect('la entrega no se guarda', !guardadas.some((fila) => String(fila['id'] ?? '') === 'P-3'), `ids=${guardadas.map((f) => String(f['id'] ?? '')).join(',')}`);
    },
  },
  {
    nombre: 'W-POD-03 el codigo que coincide cierra la entrega, avisa y la guarda en la base de datos',
    categoria: 'what',
    async correr({ expect }) {
      await escribirEnElPin('#principal', '4821');
      await pagina!.waitForTimeout(600);
      const aviso = await estado('#principal');
      expect('la pieza cierra la entrega', aviso.status === 'verified', `estado="${aviso.status}"`);
      expect('la pieza dice que la entrega esta cerrada', aviso.texto.toLowerCase().includes('cerrada'), `texto="${aviso.texto}"`);
      const log = await registro();
      expect('el registro anota el cierre', log.some((linea) => linea.includes('cerrada: P-1')), `log="${log.join(' | ')}"`);
      const guardadas = await entregas();
      const fila = guardadas.find((f) => String(f['id'] ?? '') === 'P-1');
      expect('la entrega cerrada se guarda', fila != null, `ids=${guardadas.map((f) => String(f['id'] ?? '')).join(',')}`);
      expect('la entrega guardada lleva el codigo', String(fila?.['codigo'] ?? '') === '4821', `codigo="${fila?.['codigo'] ?? ''}"`);
      expect('la entrega guardada queda cerrada', String(fila?.['estado'] ?? '') === 'cerrada', `estado="${fila?.['estado'] ?? ''}"`);
      expect('la entrega guardada lleva la hora', String(fila?.['cerradaEn'] ?? '').length > 0, 'sin hora');
    },
  },
  {
    nombre: 'W-POD-04 la foto de la evidencia se admite (la vista previa sale y avisa)',
    categoria: 'what',
    async correr({ expect }) {
      await adjuntarFoto('#principal');
      await pagina!.waitForTimeout(300);
      const foto = await pagina!.evaluate(() => {
        const pieza = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const imagen = pieza?.shadowRoot?.querySelector('.preview') as HTMLImageElement | null;
        return { oculta: imagen?.hidden ?? true, src: imagen?.getAttribute('src') ?? '', alt: imagen?.getAttribute('alt') ?? '' };
      });
      expect('la vista previa de la foto sale', foto.oculta === false, `oculta=${foto.oculta}`);
      expect('la vista previa tiene la foto', foto.src.startsWith('data:image/'), `src="${foto.src}"`);
      expect('la vista previa dice que foto es', foto.alt.includes('Evidencia'), `alt="${foto.alt}"`);
      const log = await registro();
      expect('el registro anota la evidencia', log.some((linea) => linea.includes('evidencia:')), `log="${log.join(' | ')}"`);
    },
  },
  {
    nombre: 'W-POD-05 con require-photo, el codigo solo no cierra la entrega: hace falta la foto',
    categoria: 'what',
    async correr({ expect }) {
      await escribirEnElPin('#con-foto', '7777');
      await pagina!.waitForTimeout(300);
      const antes = await estado('#con-foto');
      expect('la entrega sigue abierta sin la foto', antes.status === 'waiting-photo', `estado="${antes.status}"`);
      expect('la pieza pide la foto', antes.texto.toLowerCase().includes('foto'), `texto="${antes.texto}"`);
      await adjuntarFoto('#con-foto');
      await pagina!.waitForTimeout(300);
      const despues = await estado('#con-foto');
      expect('con la foto la entrega se cierra', despues.status === 'verified', `estado="${despues.status}"`);
      const log = await registro();
      expect('el registro anota el cierre', log.some((linea) => linea.includes('cerrada: P-4')), `log="${log.join(' | ')}"`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-proof-of-delivery-ready'), null, { timeout: 20_000 });
    await pagina.waitForTimeout(500);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
