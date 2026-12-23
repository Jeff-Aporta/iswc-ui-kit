// @contexto INDICE.md · agents/skills/README.md
// qrcode-mesas.test.ts — e2e de `<iswc-qrcode>`: el QR de cada mesa (o de cada caja) lleva su enlace
// y su caducidad, y CADUCA AL REVOCARLO. La página de prueba es `view/qrcode/index.html`: siembra las
// mesas y las cajas con el motor de DER (la base de datos del navegador).
//
//   W-QR-01  la página pinta un QR por mesa y por caja, con su enlace y su caducidad.
//   W-QR-02  la mesa caducada no pinta QR (avisa «QR caducado») y la revocada tampoco («QR revocado»).
//   W-QR-03  revocar la mesa deja de pintar su QR, queda en la base de datos del navegador y tras
//            recargar sigue revocada; restaurarla la devuelve a la vida.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { chromium } from 'playwright';
import { lanzarNavegador } from './navegador.ts';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/qrcode/index.html', BASE).href;

type Navegador = Awaited<ReturnType<typeof chromium.launch>>;
type Pagina = Awaited<ReturnType<Navegador['newPage']>>;

let navegador: Navegador | null = null;
let pagina: Pagina | null = null;

/** El estado de un QR de la página (su estado, su contenido y si pintó el SVG). */
function estadoDe(id: string): Promise<{ estado: string; contenido: string; svg: boolean; aviso: string; caducidad: string }> {
  return pagina!.evaluate((selector) => {
    const el = document.querySelector(selector) as (HTMLElement & { estadoQr?: string; contenido?: string }) | null;
    if (!el) return { estado: 'no-existe', contenido: '', svg: false, aviso: '', caducidad: '' };
    const sombra = el.shadowRoot;
    return {
      estado: el.estadoQr ?? 'desconocido',
      contenido: el.contenido ?? '',
      svg: !!sombra?.querySelector('svg'),
      aviso: sombra?.querySelector('.aviso')?.textContent?.trim() ?? '',
      caducidad: sombra?.querySelector('.caducidad')?.textContent?.trim() ?? '',
    };
  }, `#${id}`);
}

/** La fila de la mesa o de la caja en la base de datos del navegador. */
function registroDe(tabla: string, codigo: string): Promise<{ revocado?: number; url?: string; caduca?: number } | null> {
  return pagina!.evaluate(async ([t, c]) => {
    const leer = (globalThis as { leerRegistroQr?: (tabla: string, codigo: string) => Promise<unknown> }).leerRegistroQr;
    return leer ? (await leer(t, c)) as { revocado?: number } : null;
  }, [tabla, codigo]);
}

/** Espera a que un QR llegue a un estado (la carga del generador es asíncrona). */
async function esperarEstado(id: string, estado: string, ms = 20_000): Promise<string> {
  const fin = Date.now() + ms;
  let actual = '';
  while (Date.now() < fin) {
    const d = await estadoDe(id);
    actual = d.estado;
    // El estado «activo» llega antes que el SVG y la caducidad (el generador se carga aparte): se espera a que se pinten.
    if (actual === estado && (estado !== 'activo' || (d.svg && d.caducidad !== '' || id.startsWith('qr-caja') && d.svg))) return actual;
    await new Promise((r) => setTimeout(r, 150));
  }
  return actual;
}

export default definirPruebas([
  {
    nombre: 'W-QR-01 la página pinta el QR de cada mesa y de cada caja con su enlace y su caducidad',
    categoria: 'what',
    async correr({ expect }) {
      const mesa = await esperarEstado('qr-mesa1', 'activo');
      expect('la mesa activa está activa', mesa === 'activo', `estado="${mesa}"`);
      const datos = await estadoDe('qr-mesa1');
      expect('la mesa pinta el QR', datos.svg, 'no hay SVG');
      expect('el QR codifica el enlace de la mesa', datos.contenido === 'https://carta.example/mesa-1', `contenido="${datos.contenido}"`);
      expect('la mesa avisa de su caducidad', datos.caducidad.includes('Caduca el'), `caducidad="${datos.caducidad}"`);
      const caja = await esperarEstado('qr-caja1', 'activo');
      expect('la caja está activa', caja === 'activo', `estado="${caja}"`);
      const datosCaja = await estadoDe('qr-caja1');
      expect('la caja pinta el QR', datosCaja.svg, 'no hay SVG');
      expect('el QR codifica el enlace de la caja', datosCaja.contenido === 'https://carta.example/caja-1', `contenido="${datosCaja.contenido}"`);
    },
  },
  {
    nombre: 'W-QR-02 la mesa caducada no pinta QR y la revocada tampoco',
    categoria: 'what',
    async correr({ expect }) {
      const caducada = await esperarEstado('qr-mesa2', 'caducado');
      expect('la mesa caducada está caducada', caducada === 'caducado', `estado="${caducada}"`);
      const datos = await estadoDe('qr-mesa2');
      expect('la mesa caducada no pinta QR', !datos.svg, 'pinta el QR');
      expect('la mesa caducada avisa', datos.aviso === 'QR caducado', `aviso="${datos.aviso}"`);
      const revocada = await esperarEstado('qr-mesa3', 'revocado');
      expect('la mesa revocada está revocada', revocada === 'revocado', `estado="${revocada}"`);
      const datosRevocada = await estadoDe('qr-mesa3');
      expect('la mesa revocada no pinta QR', !datosRevocada.svg, 'pinta el QR');
      expect('la mesa revocada avisa', datosRevocada.aviso === 'QR revocado', `aviso="${datosRevocada.aviso}"`);
    },
  },
  {
    nombre: 'W-QR-03 revocar la mesa deja de pintar su QR, se guarda y tras recargar sigue revocada',
    categoria: 'what',
    async correr({ expect }) {
      await pagina!.evaluate(async () => {
        const el = (globalThis as { qrMesa1?: { revocar(): Promise<void> } }).qrMesa1;
        if (!el) throw new Error('no hay mesa en la página');
        await el.revocar();
      });
      const estado = await esperarEstado('qr-mesa1', 'revocado');
      expect('la mesa revocada queda revocada', estado === 'revocado', `estado="${estado}"`);
      const datos = await estadoDe('qr-mesa1');
      expect('la mesa revocada no pinta QR', !datos.svg, 'pinta el QR');
      expect('la mesa revocada avisa', datos.aviso === 'QR revocado', `aviso="${datos.aviso}"`);
      const fila = await registroDe('mesas', 'mesa-1');
      expect('la revocación queda en la base de datos del navegador', fila?.revocado === 1, `fila=${JSON.stringify(fila)}`);
      await pagina!.reload({ waitUntil: 'load' });
      await pagina!.waitForFunction(() => document.documentElement.hasAttribute('data-qrcode-ready'), null, { timeout: 20_000 });
      const trasRecargar = await esperarEstado('qr-mesa1', 'revocado');
      expect('tras recargar la mesa sigue revocada', trasRecargar === 'revocado', `estado="${trasRecargar}"`);
      await pagina!.evaluate(async () => {
        const el = (globalThis as { qrMesa1?: { restaurar(): Promise<void> } }).qrMesa1;
        if (!el) throw new Error('no hay mesa en la página');
        await el.restaurar();
      });
      const restaurada = await esperarEstado('qr-mesa1', 'activo');
      expect('restaurar la mesa la devuelve a la vida', restaurada === 'activo', `estado="${restaurada}"`);
      const filaRestaurada = await registroDe('mesas', 'mesa-1');
      expect('la restauración queda en la base de datos del navegador', filaRestaurada?.revocado === 0, `fila=${JSON.stringify(filaRestaurada)}`);
    },
  },
], {
  antes: async () => {
    navegador = await lanzarNavegador();
    const contexto = await navegador.newContext();
    pagina = await contexto.newPage();
    await pagina.goto(PAGINA, { waitUntil: 'load' });
    await pagina.waitForFunction(() => document.documentElement.hasAttribute('data-qrcode-ready'), null, { timeout: 20_000 });
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
