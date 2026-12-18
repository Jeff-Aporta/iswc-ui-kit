// @contexto INDICE.md · agents/skills/README.md
/**
 * optimization.test.ts — e2e de los MECANISMOS DE OPTIMIZACIÓN del kit, aplicados por la LIB.
 *
 *   W-OPT-E1  la vista solo descarga los tags que usa (carga perezosa por tag: lo que no se usa, no se pide).
 *   W-OPT-E2  el cierre va precargado: ningun modulo aparece sin su `modulepreload` (no hay cascadas).
 *   W-OPT-E3  las props iguales NO repintan (el DOM no se toca): solo cambia cuando el valor cambia.
 *
 * Las paginas se abren en Chromium headless contra el servidor de las pruebas (repo local + espejo local del CDN).
 */
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
/** La pagina del campo de importe (carga perezosa) y la de la vista «estudio» (repintado). */
let paginaDinero: Pagina | null = null;
let paginaEstudio: Pagina | null = null;
/** Las peticiones que hizo cada pagina (para mirar que se pidio y que no). */
let pedidasDinero: string[] = [];
let pedidasEstudio: string[] = [];

/** Abre una pagina y anota sus peticiones. */
async function abrir(ruta: string,TARGET: string[]): Promise<Pagina> {
  const p = await navegador!.newPage();
  p.on('request', (r) => TARGET.push(r.url()));
  await p.goto(new URL(ruta, BASE).href, { waitUntil: 'load' });
  await p.waitForFunction(() => document.documentElement.hasAttribute('data-app-ready'), null, { timeout: 20_000 });
  return p;
}

export default definirPruebas([
  {
    nombre: 'W-OPT-E1 la vista solo descarga los tags que usa (lo que no se usa, no se pide)',
    categoria: 'what',
    async correr({ expect }) {
      const usadas = await paginaDinero!.evaluate(() => ({
        dinero: !!document.querySelector('iswc-money-input'),
        carrito: !!document.querySelector('iswc-cart'),
      }));
      expect('la pagina usa el campo de importe', usadas.dinero, 'no hay iswc-money-input en la pagina');
      expect('la pagina no usa el carrito', !usadas.carrito, 'la pagina usa iswc-cart');
      expect('el modulo del carrito NO se ha descargado', !pedidasDinero.some((u) => /cart\.min\.mjs/.test(u)), 'se pidio el modulo del carrito');
      expect('el modulo del campo de importe SI se ha descargado', pedidasDinero.some((u) => /money-input\.min\.mjs/.test(u)), 'no se pidio el modulo del campo');
    },
  },
  {
    nombre: 'W-OPT-E2 el cierre va precargado: ningun modulo se pide sin su modulepreload (no hay cascadas)',
    categoria: 'what',
    async correr({ expect }) {
      const precargados = await paginaDinero!.evaluate(() =>
        Array.from(document.querySelectorAll('link[rel="modulepreload"]')).map((l) => (l as HTMLLinkElement).getAttribute('href') ?? ''),
      );
      // El registrador del plugin y el loader del kit los carga la pagina con su `script` (es la puerta de entrada,
      // no una cascada): lo que se mide es que los modulos de la app no se descubran por sorpresa.
      const modulos = pedidasDinero.filter((u) =>
        /\.mjs(\?|$)/.test(u) && !u.includes('/_chunks/') && !/loader\.min\.mjs/i.test(u),
      );
      const sinPrecarga = modulos.filter((u) => {
        const nombre = u.split('/').pop() ?? '';
        return !precargados.some((p) => p.includes(nombre));
      });
      expect('todo modulo pedido venia precargado', sinPrecarga.length === 0, sinPrecarga.slice(0, 3).join(' | '));
    },
  },
  {
    nombre: 'W-OPT-E3 las props iguales NO repintan (el DOM no se toca)',
    categoria: 'what',
    async correr({ expect }) {
      const datos = await paginaEstudio!.evaluate(async () => {
        const el = document.querySelector('iswm-estudio-medios') as (HTMLElement & { props?: Record<string, unknown> }) | null;
        if (!el) return null;
        const nodoAntes = el.shadowRoot?.firstElementChild ?? null;
        const tituloAntes = el.shadowRoot?.querySelector('.titulo')?.textContent ?? '';
        el.props = { titulo: tituloAntes };
        await new Promise((r) => setTimeout(r, 80));
        const nodoDespuesIgual = el.shadowRoot?.firstElementChild ?? null;
        el.props = { titulo: 'Otro titulo' };
        await new Promise((r) => setTimeout(r, 80));
        const nodoDespuesDistinto = el.shadowRoot?.firstElementChild ?? null;
        const tituloDespues = el.shadowRoot?.querySelector('.titulo')?.textContent ?? '';
        return {
          mismaReferencia: nodoAntes === nodoDespuesIgual,
          repintaConCambio: nodoDespuesIgual !== nodoDespuesDistinto,
          tituloDespues,
        };
      });
      expect('la pagina tiene el componente de la vista', datos != null, 'no hay iswm-estudio-medios');
      expect('las props iguales NO repintan (el nodo es el mismo)', datos?.mismaReferencia === true, 'el DOM se toco sin cambiar el valor');
      expect('un valor distinto SI repinta', datos?.repintaConCambio === true, 'el DOM no cambio al cambiar el titulo');
      expect('el titulo nuevo se ve', datos?.tituloDespues === 'Otro titulo', `titulo="${datos?.tituloDespues ?? ''}"`);
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    pedidasDinero = [];
    pedidasEstudio = [];
    paginaDinero = await abrir('view/money-input/index.html', pedidasDinero);
    paginaEstudio = await abrir('view/estudio/index.html', pedidasEstudio);
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    paginaDinero = null;
    paginaEstudio = null;
  },
});
