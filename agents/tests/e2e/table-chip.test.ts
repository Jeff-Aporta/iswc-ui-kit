// @contexto INDICE.md · agents/skills/README.md
// table-chip.test.ts — e2e de `<iswc-table-chip>`: la PASTILLA DE MESA con su NÚMERO, su CAPACIDAD, su SECTOR y su
// ESTADO, con la «R» de la RESERVADA. La página de prueba es `view/table-chip/index.html`: siembra las mesas del
// salón con el motor de DER (la base de datos del navegador).
//
//   W-TC-E1  las pastillas dicen el número, la capacidad, el sector y el estado de cada mesa.
//   W-TC-E2  la mesa reservada lleva la «R» (y las otras no).
//   W-TC-E3  un clic en la pastilla avisa de la mesa elegida.
//   W-TC-E4  el teclado también elige la mesa (Intro con el foco en ella).
//   W-TC-E5  las variantes: los comensales sentados, la pastilla sin capacidad y la pastilla sin número.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/table-chip/index.html', BASE).href;

/** El tiempo que se espera a que la página (o la pastilla) esté lista (la máquina puede ir cargada). */
const ESPERA = 25_000;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

type Pastilla = { id: string; numero: string; capacidad: string; sector: string; estado: string; reserva: string; aria: string };

/** Las pastillas que se ven (lo que el usuario tiene delante). */
function pastillas(selector = '#mesas iswc-table-chip'): Promise<Pastilla[]> {
  return pagina!.evaluate((sel) => {
    const chips = Array.from(document.querySelectorAll(sel));
    return chips.map((chip) => {
      const raiz = chip.shadowRoot;
      // El texto que se VE: lo que está oculto no cuenta.
      const visible = (selector: string): string => {
        const nodo = raiz?.querySelector(selector) as HTMLElement | null;
        if (!nodo || nodo.hidden) return '';
        return nodo.textContent?.trim() ?? '';
      };
      return {
        id: chip.getAttribute('data-mesa') ?? '',
        numero: visible('.numero'),
        capacidad: visible('.capacidad'),
        sector: visible('.sector'),
        estado: visible('.estado'),
        reserva: visible('.reserva'),
        aria: raiz?.querySelector('.chip')?.getAttribute('aria-label') ?? '',
      };
    });
  }, selector);
}

/** La última anotación del registro (lo que ve la persona). */
function ultimoLog(): Promise<string> {
  return pagina!.evaluate(() => {
    const items = document.querySelectorAll('#log li');
    return items.length ? items[0].textContent?.trim() ?? '' : '';
  });
}

/** Espera a que la página esté lista y las pastillas pintadas. */
async function esperarPastillas(): Promise<void> {
  await pagina!.waitForFunction(() => document.documentElement.hasAttribute('data-table-chip-ready'), null, { timeout: ESPERA });
  await pagina!.waitForFunction(() => {
    const chips = Array.from(document.querySelectorAll('#mesas iswc-table-chip'));
    return chips.length > 0 && chips.every((chip) => (chip.shadowRoot?.querySelector('.numero')?.textContent?.trim() ?? '') !== '');
  }, null, { timeout: ESPERA });
}

export default definirPruebas([
  {
    nombre: 'W-TC-E1 las pastillas dicen el número, la capacidad, el sector y el estado de cada mesa',
    categoria: 'what',
    async correr({ expect }) {
      const lista = await pastillas();
      expect('el salón pinta las seis mesas', lista.length === 6, `pastillas=${lista.length}`);
      const m2 = lista.find((p) => p.id === 'm2');
      expect('la mesa 2 dice su número', m2?.numero === '2', `numero="${m2?.numero}"`);
      expect('la mesa 2 dice su capacidad', m2?.capacidad === '3/4', `capacidad="${m2?.capacidad}"`);
      expect('la mesa 2 dice su sector', m2?.sector === 'terraza', `sector="${m2?.sector}"`);
      expect('la mesa 2 dice su estado', m2?.estado === 'ocupada', `estado="${m2?.estado}"`);
      const m4 = lista.find((p) => p.id === 'm4');
      expect('la mesa 4 está en el otro sector', m4?.sector === 'barra', `sector="${m4?.sector}"`);
      expect('la mesa 4 dice su capacidad', m4?.capacidad === '6', `capacidad="${m4?.capacidad}"`);
      expect('la pastilla se nombra para el lector de pantalla', (m2?.aria ?? '').includes('Mesa 2'), `aria="${m2?.aria}"`);
      expect('la etiqueta dice el estado', (m2?.aria ?? '').includes('ocupada'), `aria="${m2?.aria}"`);
    },
  },
  {
    nombre: 'W-TC-E2 la mesa reservada lleva la «R» y las otras no',
    categoria: 'what',
    async correr({ expect }) {
      const lista = await pastillas();
      const reservadas = lista.filter((p) => p.estado === 'reservada');
      expect('hay dos mesas reservadas', reservadas.length === 2, `reservadas=${reservadas.length}`);
      expect('la mesa reservada lleva la «R»', reservadas.every((p) => p.reserva === 'R'), `reservas=${reservadas.map((p) => p.reserva).join(',')}`);
      const libres = lista.filter((p) => p.estado !== 'reservada');
      expect('las demás no llevan la «R»', libres.every((p) => p.reserva === ''), `reservas=${libres.map((p) => p.reserva).join(',')}`);
    },
  },
  {
    nombre: 'W-TC-E3 un clic en la pastilla avisa de la mesa elegida',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.click('#mesas iswc-table-chip[data-mesa="m3"]');
      await pagina!.waitForFunction(() => (document.querySelector('#log li')?.textContent ?? '').includes('elegida: 3'), null, { timeout: ESPERA });
      const anotacion = await ultimoLog();
      expect('el aviso dice la mesa', anotacion.includes('elegida: 3'), `log="${anotacion}"`);
      expect('el aviso dice el estado', anotacion.includes('reservada'), `log="${anotacion}"`);
      expect('el aviso dice el sector', anotacion.includes('terraza'), `log="${anotacion}"`);
    },
  },
  {
    nombre: 'W-TC-E4 el teclado también elige la mesa (Intro con el foco en ella)',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.focus('#mesas iswc-table-chip[data-mesa="m5"] .chip');
      await pagina!.keyboard.press('Enter');
      await pagina!.waitForFunction(() => (document.querySelector('#log li')?.textContent ?? '').includes('elegida: 5'), null, { timeout: ESPERA });
      const anotacion = await ultimoLog();
      expect('el teclado elige la mesa enfocada', anotacion.includes('elegida: 5'), `log="${anotacion}"`);
    },
  },
  {
    nombre: 'W-TC-E5 las variantes: comensales sentados, sin capacidad y sin número',
    categoria: 'what',
    async correr({ expect }) {
      const comensales = await pastillas('#con-comensales');
      expect('la pastilla con comensales dice los sentados sobre los que caben', comensales[0]?.capacidad === '2/4', `capacidad="${comensales[0]?.capacidad}"`);
      expect('la pastilla con comensales dice su sector', comensales[0]?.sector === 'barra', `sector="${comensales[0]?.sector}"`);
      const simple = await pastillas('#simple');
      expect('la pastilla sin capacidad no dice capacidad', simple[0]?.capacidad === '', `capacidad="${simple[0]?.capacidad}"`);
      expect('la pastilla sin capacidad sí dice su estado', simple[0]?.estado === 'libre', `estado="${simple[0]?.estado}"`);
      const vacia = await pastillas('#vacia');
      expect('la pastilla vacía no tiene número', vacia[0]?.numero === '', `numero="${vacia[0]?.numero}"`);
      expect('la pastilla vacía tampoco dice capacidad', vacia[0]?.capacidad === '', `capacidad="${vacia[0]?.capacidad}"`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await esperarPastillas();
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
