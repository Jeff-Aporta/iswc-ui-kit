// @contexto INDICE.md · agents/skills/README.md
// seat-panel.test.ts — e2e de `<iswc-seat-panel>`: el PANEL DE MESA que ABRE y CIERRA la mesa, ASIGNA EL GARZÓN y
// lista los COMENSALES con SU CUENTA. La página de prueba es `view/seat-panel/index.html`: siembra la mesa, sus
// comensales, sus cuentas y los garzones con el motor de DER (la base de datos del navegador).
//
//   W-SP-E1  el panel muestra la mesa (con su pastilla) y los comensales con su cuenta y el total.
//   W-SP-E2  el panel asigna el garzón (el botón queda marcado y la mesa lo guarda).
//   W-SP-E3  el panel cierra la mesa (avisa con el total y la mesa queda libre en la base de datos).
//   W-SP-E4  el panel abre la mesa (avisa y la mesa queda ocupada en la base de datos).
//   W-SP-E5  el teclado también abre la mesa (Intro con el foco en el botón).
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/seat-panel/index.html', BASE).href;

/** El tiempo que se espera a que la página (o el panel) esté lista (la máquina puede ir cargada). */
const ESPERA = 25_000;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Lo que se ve en el panel (el texto visible: lo oculto no cuenta). */
type Panel = {
  numero: string;
  estado: string;
  comensales: { nombre: string; cuenta: string }[];
  total: string;
  vacio: string;
  cerrarVisible: boolean;
  abrirVisible: boolean;
  garzones: { id: string; nombre: string; presionado: string }[];
};

/** El panel tal como se ve. */
function panel(): Promise<Panel> {
  return pagina!.evaluate(() => {
    const host = document.querySelector('#panel');
    const raiz = host?.shadowRoot;
    const visible = (selector: string): string => {
      const nodo = raiz?.querySelector(selector) as HTMLElement | null;
      if (!nodo || nodo.hidden) return '';
      return nodo.textContent?.trim() ?? '';
    };
    const chip = raiz?.querySelector('iswc-table-chip')?.shadowRoot;
    const chipVisible = (selector: string): string => {
      const nodo = chip?.querySelector(selector) as HTMLElement | null;
      if (!nodo || nodo.hidden) return '';
      return nodo.textContent?.trim() ?? '';
    };
    const comensales = Array.from(raiz?.querySelectorAll('.comensal') ?? []).map((li) => ({
      nombre: (li.querySelector('.nombre')?.textContent ?? '').trim(),
      cuenta: (li.querySelector('.cuenta')?.textContent ?? '').trim(),
    }));
    const garzones = Array.from(raiz?.querySelectorAll('.garzon') ?? []).map((b) => ({
      id: b.getAttribute('data-id') ?? '',
      nombre: (b.textContent ?? '').trim(),
      presionado: b.getAttribute('aria-pressed') ?? '',
    }));
    const cerrar = raiz?.querySelector('.cerrar') as HTMLElement | null;
    const abrir = raiz?.querySelector('.abrir') as HTMLElement | null;
    return {
      numero: chipVisible('.numero'),
      estado: chipVisible('.estado'),
      comensales,
      total: visible('.total-importe'),
      vacio: visible('.vacio'),
      cerrarVisible: !!cerrar && !cerrar.hidden,
      abrirVisible: !!abrir && !abrir.hidden,
      garzones,
    };
  });
}

/** Espera a que el registro tenga una anotación que diga el texto (mira TODAS, no solo la última). */
async function esperarLog(texto: string): Promise<void> {
  await pagina!.waitForFunction((t) => Array.from(document.querySelectorAll('#log li')).some((li) => (li.textContent ?? '').includes(t)), texto, { timeout: ESPERA });
}

/** `true` cuando alguna anotación del registro dice el texto (el registro acumula). */
function logCon(texto: string): Promise<boolean> {
  return pagina!.evaluate((t) => Array.from(document.querySelectorAll('#log li')).some((li) => (li.textContent ?? '').includes(t)), texto);
}

/** Espera a que la página esté lista y el panel pintado. */
async function esperarPanel(): Promise<void> {
  await pagina!.waitForFunction(() => document.documentElement.hasAttribute('data-seat-panel-ready'), null, { timeout: ESPERA });
  await pagina!.waitForFunction(() => {
    const raiz = document.querySelector('#panel')?.shadowRoot;
    const comensales = raiz?.querySelectorAll('.comensal')?.length ?? 0;
    const total = raiz?.querySelector('.total-importe')?.textContent?.trim() ?? '';
    return comensales === 3 && total !== '';
  }, null, { timeout: ESPERA });
}

/** La mesa tal como está guardada en la base de datos del navegador. */
async function mesaGuardada(): Promise<Record<string, unknown> | null> {
  return pagina!.evaluate(async () => {
    const leer = (globalThis as Record<string, unknown>)['leerMesasSeatPanel'];
    if (typeof leer !== 'function') return null;
    const filas = await (leer as () => Promise<Record<string, unknown>[]>)();
    return filas.find((f) => String(f['id'] ?? '') === 'm2') ?? null;
  });
}

export default definirPruebas([
  {
    nombre: 'W-SP-E1 el panel muestra la mesa y los comensales con su cuenta y el total',
    categoria: 'what',
    async correr({ expect }) {
      const p = await panel();
      expect('la pastilla dice el número de la mesa', p.numero === '2', `numero="${p.numero}"`);
      expect('la pastilla dice el estado de la mesa', p.estado === 'ocupada', `estado="${p.estado}"`);
      expect('el panel lista los tres comensales', p.comensales.length === 3, `comensales=${p.comensales.length}`);
      const lucia = p.comensales.find((c) => c.nombre === 'Lucía');
      expect('la cuenta de Lucía suma sus dos líneas', (lucia?.cuenta ?? '').includes('20.50'), `cuenta="${lucia?.cuenta}"`);
      const pedro = p.comensales.find((c) => c.nombre === 'Pedro');
      expect('la cuenta de Pedro descuenta la línea', (pedro?.cuenta ?? '').includes('15.00'), `cuenta="${pedro?.cuenta}"`);
      const sara = p.comensales.find((c) => c.nombre === 'Sara');
      expect('la cuenta de Sara es su única línea', (sara?.cuenta ?? '').includes('3.00'), `cuenta="${sara?.cuenta}"`);
      expect('el total es la suma de las cuentas', p.total.includes('38.50'), `total="${p.total}"`);
      expect('no dice que no hay comensales', p.vacio === '', `vacio="${p.vacio}"`);
    },
  },
  {
    nombre: 'W-SP-E2 el panel asigna el garzón y la mesa lo guarda',
    categoria: 'what',
    async correr({ expect }) {
      expect('hay tres garzones', (await panel()).garzones.length === 3, 'no hay tres garzones');
      await pagina!.locator('#panel').locator('.garzon[data-id="g2"]').click();
      await esperarLog('garzón');
      expect('el aviso dice el garzón', await logCon('garzón'), 'no hay aviso del garzón');
      expect('el aviso dice la mesa', await logCon('mesa m2'), 'no hay aviso de la mesa');
      const p = await panel();
      const beto = p.garzones.find((g) => g.id === 'g2');
      expect('el garzón asignado queda marcado', beto?.presionado === 'true', `presionado="${beto?.presionado}"`);
      const guardado = await mesaGuardada();
      expect('la mesa guarda el garzón', String(guardado?.['garzon_id'] ?? '') === 'g2', `garzon_id=${guardado?.['garzon_id']}`);
    },
  },
  {
    nombre: 'W-SP-E3 el panel cierra la mesa (con el total) y la mesa queda libre',
    categoria: 'what',
    async correr({ expect }) {
      let antes = await panel();
      if (!antes.cerrarVisible) {
        await pagina!.locator('#panel').locator('.abrir').click();
        await esperarLog('abierta');
        antes = await panel();
      }
      expect('la mesa abierta muestra el botón de cerrar', antes.cerrarVisible, 'no hay botón de cerrar');
      await pagina!.locator('#panel').locator('.cerrar').click();
      await esperarLog('cerrada');
      expect('el aviso dice que se cerró', await logCon('cerrada'), 'no hay aviso del cierre');
      expect('el aviso lleva el total', await logCon('38.5'), 'no hay aviso con el total');
      const p = await panel();
      expect('la mesa cerrada muestra el botón de abrir', p.abrirVisible, 'no hay botón de abrir');
      expect('la pastilla dice que la mesa está libre', p.estado === 'libre', `estado="${p.estado}"`);
      const guardado = await mesaGuardada();
      expect('la base de datos deja la mesa libre', String(guardado?.['estado'] ?? '') === 'libre', `estado=${guardado?.['estado']}`);
    },
  },
  {
    nombre: 'W-SP-E4 el panel abre la mesa y la mesa queda ocupada',
    categoria: 'what',
    async correr({ expect }) {
      let antes = await panel();
      if (!antes.abrirVisible) {
        await pagina!.locator('#panel').locator('.cerrar').click();
        await esperarLog('cerrada');
        antes = await panel();
      }
      expect('la mesa cerrada muestra el botón de abrir', antes.abrirVisible, 'no hay botón de abrir');
      await pagina!.locator('#panel').locator('.abrir').click();
      await esperarLog('abierta');
      expect('el aviso dice que se abrió', await logCon('abierta'), 'no hay aviso de la apertura');
      const p = await panel();
      expect('la mesa abierta muestra el botón de cerrar', p.cerrarVisible, 'no hay botón de cerrar');
      const guardado = await mesaGuardada();
      expect('la base de datos deja la mesa ocupada', String(guardado?.['estado'] ?? '') === 'ocupada', `estado=${guardado?.['estado']}`);
    },
  },
  {
    nombre: 'W-SP-E5 el teclado también abre la mesa (Intro con el foco en el botón)',
    categoria: 'what',
    async correr({ expect }) {
      const p = await panel();
      if (p.abrirVisible) {
        await pagina!.locator('#panel').locator('.abrir').click();
        await esperarLog('abierta');
      }
      await pagina!.locator('#panel').locator('.cerrar').focus();
      await pagina!.keyboard.press('Enter');
      await esperarLog('cerrada');
      expect('el teclado cierra la mesa enfocada', await logCon('cerrada'), 'no hay aviso del cierre');
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await esperarPanel();
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
