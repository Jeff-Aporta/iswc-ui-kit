// @contexto INDICE.md · agents/skills/README.md
// cart.test.ts — e2e de `<iswc-cart>`: el carrito pinta las líneas sembradas, cambia la cantidad, anota el
// ítem, quita líneas y calcula el subtotal, el descuento y el total (y avisa de cada cambio). La página de
// prueba es `view/cart/index.html`: siembra las líneas con el motor de DER (la base de datos del navegador).
//
//   W-CT-04  la pagina pinta las lineas sembradas, con su precio y su importe.
//   W-CT-05  el boton de mas suma una unidad y los totales suben.
//   W-CT-06  la nota del item se escribe y se queda.
//   W-CT-07  los totales son el subtotal, el descuento y el total.
//   W-CT-08  quitar una linea saca la linea y baja los totales.
//   W-CT-09  el carrito de solo lectura no deja cambiar nada y el vacio avisa.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/cart/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** Una linea del carrito que se ve (con su nombre, su cantidad, su nota y su importe). */
type LineaVista = { id: string; nombre: string; precio: string; cantidad: string; importe: string; nota: string; notaAbierta: boolean; botonMenosDeshabilitado: boolean; };

/** Las lineas que se ven en un carrito. */
async function lineas(selector: string): Promise<LineaVista[]> {
  return pagina!.evaluate((sel) => {
    const carrito = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = carrito?.shadowRoot;
    if (!sombra) return [];
    const items = Array.from(sombra.querySelectorAll('.linea')) as HTMLElement[];
    return items.map((item) => {
      const nota = item.querySelector('.nota') as HTMLElement | null;
      return {
        id: item.getAttribute('data-id') ?? '',
        nombre: item.querySelector('.linea-nombre')?.textContent?.trim() ?? '',
        precio: item.querySelector('.linea-precio')?.textContent?.trim() ?? '',
        cantidad: (item.querySelector('.cantidad-campo') as HTMLInputElement | null)?.value ?? '',
        importe: item.querySelector('.linea-importe')?.textContent?.trim() ?? '',
        nota: (item.querySelector('.nota-campo') as HTMLInputElement | null)?.value ?? '',
        notaAbierta: nota != null && !nota.hidden,
        botonMenosDeshabilitado: (item.querySelector('.boton-menos') as HTMLButtonElement | null)?.disabled ?? false,
      };
    });
  }, selector);
}

/** Los totales que se ven (el subtotal, el descuento y el total). */
async function totales(selector: string): Promise<{ subtotal: string; descuento: string; total: string }> {
  return pagina!.evaluate((sel) => {
    const carrito = document.querySelector(sel) as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const sombra = carrito?.shadowRoot;
    const texto = (part: string): string => sombra?.querySelector(`[part="${part}"] .total-valor`)?.textContent?.trim() ?? '';
    return { subtotal: texto('subtotal'), descuento: texto('descuento'), total: texto('total') };
  }, selector);
}

/** Espera a que el carrito termine de pintarse. */
async function esperarPintado(): Promise<void> {
  await pagina!.evaluate(() => (document.querySelector('#principal') as unknown as { actualizacionCompleta: Promise<boolean> }).actualizacionCompleta);
}

/** Vuelve a dejar el carrito con las lineas sembradas (el principio de cada prueba). */
async function reiniciar(): Promise<void> {
  await pagina!.evaluate(() => (globalThis as unknown as { reiniciarCarrito: () => Promise<void> }).reiniciarCarrito());
  await esperarPintado();
}

/** Un boton del carrito (por su clase y la linea a la que pertenece). */
async function pulsar(clase: string, id: string): Promise<void> {
  await pagina!.evaluate((args) => {
    const carrito = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const boton = carrito?.shadowRoot?.querySelector(`.linea[data-id="${args.id}"] .${args.clase}`) as HTMLButtonElement | null;
    boton?.click();
  }, { clase, id });
  await esperarPintado();
}

/** Escribe en el campo de la nota de una linea y avisa del cambio. */
async function escribirNota(id: string, texto: string): Promise<void> {
  await pagina!.evaluate((args) => {
    const carrito = document.querySelector('#principal') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
    const campo = carrito?.shadowRoot?.querySelector(`.linea[data-id="${args.id}"] .nota-campo`) as HTMLInputElement | null;
    if (!campo) return;
    campo.value = args.texto;
    campo.dispatchEvent(new Event('change', { bubbles: true }));
  }, { id, texto });
  await esperarPintado();
}

/** El último cambio que avisó el carrito. */
async function ultimoCambio(): Promise<{ accion: string; totales: { total: number; lineas: number } } | null> {
  return pagina!.evaluate(() => (window as unknown as { ultimoCambio?: { accion: string; totales: { total: number; lineas: number } } }).ultimoCambio ?? null);
}

/** `true` cuando el importe trae el numero (con o sin separador de miles). */
function traeNumero(texto: string, valor: number): boolean {
  const limpio = texto.replace(/[^\d]/g, '');
  return limpio === String(valor);
}

export default definirPruebas([
  {
    nombre: 'W-CT-04 la pagina pinta las lineas sembradas, con su precio y su importe',
    categoria: 'what',
    async correr({ expect }) {
      const items = await lineas('#principal');
      expect('el carrito pinta las tres lineas sembradas', items.length === 3, `lineas=${items.length}`);
      const bandeja = items.find((i) => i.id === 'l1');
      expect('la linea trae su nombre', bandeja?.nombre === 'Bandeja de mariscos', `nombre="${bandeja?.nombre ?? ''}"`);
      expect('la linea trae su precio de unidad', traeNumero(bandeja?.precio ?? '', 32000), `precio="${bandeja?.precio ?? ''}"`);
      expect('la linea trae su importe', traeNumero(bandeja?.importe ?? '', 32000), `importe="${bandeja?.importe ?? ''}"`);
      const lomo = items.find((i) => i.id === 'l2');
      expect('la linea con descuento trae su importe sin el descuento', traeNumero(lomo?.importe ?? '', 51000), `importe="${lomo?.importe ?? ''}"`);
      expect('la linea con cantidad trae su cantidad', lomo?.cantidad === '2', `cantidad="${lomo?.cantidad ?? ''}"`);
    },
  },
  {
    nombre: 'W-CT-05 el boton de mas suma una unidad y los totales suben',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      const antes = await totales('#principal');
      await pulsar('boton-mas', 'l1');
      const items = await lineas('#principal');
      const bandeja = items.find((i) => i.id === 'l1');
      expect('la cantidad sube de uno a dos', bandeja?.cantidad === '2', `cantidad="${bandeja?.cantidad ?? ''}"`);
      expect('el importe de la linea se recalcula', traeNumero(bandeja?.importe ?? '', 64000), `importe="${bandeja?.importe ?? ''}"`);
      const despues = await totales('#principal');
      expect('el total sube en el importe de la linea', traeNumero(despues.total, 139000), `total="${despues.total}"`);
      expect('el total de antes era el de la semilla', traeNumero(antes.total, 107000), `total="${antes.total}"`);
      const cambio = await ultimoCambio();
      expect('el carrito avisa del cambio', cambio?.accion === 'cantidad', `cambio=${JSON.stringify(cambio)}`);
      expect('el aviso trae el total', cambio?.totales.total === 139000, `cambio=${JSON.stringify(cambio)}`);
    },
  },
  {
    nombre: 'W-CT-06 la nota del item se escribe y se queda',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      await pulsar('boton-nota', 'l3');
      const abierta = await lineas('#principal');
      const limonada = abierta.find((i) => i.id === 'l3');
      expect('el boton de la nota abre el campo', limonada?.notaAbierta === true, `abierta=${limonada?.notaAbierta}`);
      await escribirNota('l3', 'sin hielo');
      const despues = await lineas('#principal');
      const conNota = despues.find((i) => i.id === 'l3');
      expect('la nota se queda escrita', conNota?.nota === 'sin hielo', `nota="${conNota?.nota ?? ''}"`);
      const cambio = await ultimoCambio();
      expect('el carrito avisa de la nota', cambio?.accion === 'nota', `cambio=${JSON.stringify(cambio)}`);
    },
  },
  {
    nombre: 'W-CT-07 los totales son el subtotal, el descuento y el total',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      const suma = await totales('#principal');
      expect('el subtotal es la suma de las lineas', traeNumero(suma.subtotal, 112000), `subtotal="${suma.subtotal}"`);
      expect('el descuento es el de las lineas', traeNumero(suma.descuento, 5000), `descuento="${suma.descuento}"`);
      expect('el total es el subtotal menos el descuento', traeNumero(suma.total, 107000), `total="${suma.total}"`);
    },
  },
  {
    nombre: 'W-CT-08 quitar una linea saca la linea y baja los totales',
    categoria: 'what',
    async correr({ expect }) {
      await reiniciar();
      await pulsar('boton-quitar', 'l3');
      const items = await lineas('#principal');
      expect('el carrito se queda con dos lineas', items.length === 2, `lineas=${items.length}`);
      expect('la linea quitada no esta', !items.some((i) => i.id === 'l3'), `ids=${items.map((i) => i.id).join(',')}`);
      const suma = await totales('#principal');
      expect('el total baja en el importe de la linea', traeNumero(suma.total, 83000), `total="${suma.total}"`);
      const cambio = await ultimoCambio();
      expect('el carrito avisa de la linea quitada', cambio?.accion === 'eliminada', `cambio=${JSON.stringify(cambio)}`);
    },
  },
  {
    nombre: 'W-CT-09 el carrito de solo lectura no deja cambiar nada y el vacio avisa',
    categoria: 'what',
    async correr({ expect }) {
      const lectura = await lineas('#lectura');
      expect('el carrito de solo lectura pinta sus lineas', lectura.length === 3, `lineas=${lectura.length}`);
      expect('sus controles quedan deshabilitados', lectura.every((i) => i.botonMenosDeshabilitado), JSON.stringify(lectura.map((i) => i.botonMenosDeshabilitado)));
      const vacio = await pagina!.evaluate(() => {
        const carrito = document.querySelector('#vacio') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        const sombra = carrito?.shadowRoot;
        const aviso = sombra?.querySelector('.vacio') as HTMLElement | null;
        const lineas = sombra?.querySelectorAll('.linea').length ?? 0;
        return { aviso: aviso?.textContent?.trim() ?? '', oculto: aviso?.hidden ?? true, lineas };
      });
      expect('el carrito vacio no tiene lineas', vacio.lineas === 0, `lineas=${vacio.lineas}`);
      expect('el carrito vacio avisa', vacio.oculto === false && vacio.aviso.length > 0, `aviso="${vacio.aviso}"`);
    },
  },
  {
    nombre: 'W-CT-10 conectado a DER: carga las lineas del servidor, escribe los cambios y recibe los del tiempo real',
    categoria: 'what',
    async correr({ expect }) {
      const r = await pagina!.evaluate(async () => {
        type L = { id: string; nombre: string; precio: number; cantidad: number };
        let servidor: L[] = [{ id: 's1', nombre: 'Cafe', precio: 5000, cantidad: 1 }];
        const llamadas: string[] = [];
        let empujar: ((l: L[]) => void) | null = null;
        const conector = {
          listar: async () => servidor.map((l) => ({ ...l })),
          insertar: async (l: L) => { llamadas.push('insertar:' + l.id); servidor = [...servidor, { ...l }]; },
          actualizar: async (id: string, l: L) => { llamadas.push('actualizar:' + id); servidor = servidor.map((x) => (x.id === id ? { ...l } : x)); },
          eliminar: async (id: string) => { llamadas.push('eliminar:' + id); servidor = servidor.filter((x) => x.id !== id); },
          suscribir: (cb: (l: L[]) => void) => { empujar = cb; return () => { empujar = null; }; },
        };
        const carrito = document.createElement('iswc-cart') as HTMLElement & { conectar: (c: unknown) => Promise<void>; setCantidad: (id: string, n: number) => Promise<void>; anadir: (l: unknown) => unknown; quitar: (id: string) => Promise<void>; totales: { total: number }; lineasDelCarrito: L[]; actualizacionCompleta: Promise<boolean>; conectado: boolean };
        carrito.setAttribute('base', '');
        document.body.append(carrito);
        const acciones: string[] = [];
        carrito.addEventListener('iswc-cart-change', (e) => acciones.push((e as CustomEvent).detail.accion));
        await carrito.conectar(conector);
        const cargadas = carrito.lineasDelCarrito.length;
        await carrito.setCantidad('s1', 3);
        carrito.anadir({ id: 's2', nombre: 'Pan', precio: 2000 });
        await new Promise((ok) => setTimeout(ok, 50));
        const totalLocal = carrito.totales.total;
        const enServidor = servidor.map((x) => x.id + 'x' + x.cantidad).join(',');
        empujar!([{ id: 's9', nombre: 'Te', precio: 1000, cantidad: 2 }]);
        await carrito.actualizacionCompleta;
        const tras = carrito.lineasDelCarrito.map((l) => l.id).join(',');
        const total = carrito.totales.total;
        const conectado = carrito.conectado;
        carrito.remove();
        return { cargadas, totalLocal, enServidor, llamadas, tras, total, acciones, conectado, bajaHecha: empujar === null };
      });
      expect('cargo la linea del servidor y esta conectado', r.cargadas === 1 && r.conectado, JSON.stringify(r));
      expect('el total sale de las lineas (3x5000 + 2000)', r.totalLocal === 17000, String(r.totalLocal));
      expect('los cambios llegaron al servidor', r.enServidor === 's1x3,s2x1' && r.llamadas.includes('actualizar:s1') && r.llamadas.includes('insertar:s2'), JSON.stringify(r.llamadas));
      expect('el tiempo real reemplaza las lineas y avisa', r.tras === 's9' && r.total === 2000 && r.acciones.includes('remota'), JSON.stringify(r));
      expect('al salir del DOM se da de baja', r.bajaHecha, JSON.stringify(r));
    },
  },
], {
  antes: async () => {
    navegador = await chromium.launch({ headless: true });
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-cart-ready'), null, { timeout: 20_000 });
    // Los últimos eventos: los guarda la pagina para que la e2e los lea.
    await pagina.evaluate(() => {
      const ventana = window as unknown as { ultimoCambio?: unknown };
      ventana.ultimoCambio = null;
      for (const carrito of document.querySelectorAll('iswc-cart')) {
        carrito.addEventListener('iswc-cart-change', (e) => {
          ventana.ultimoCambio = (e as CustomEvent).detail;
        });
      }
    });
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
