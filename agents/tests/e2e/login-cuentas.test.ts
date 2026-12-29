// @contexto INDICE.md · src/js/components/iswu/layout/login.md
// login-cuentas.test.ts — e2e de las cuentas de `<iswc-login mode="multi">`, sueltas y dentro de `<iswc-session-menu>`.
//
//   W-CTA-01  cada cuenta dice lo que tiene sin leer y si su sesión venció, también al lector de pantalla.
//   W-CTA-02  cambiar a una sesión viva no pide clave; a una vencida la pide solo a esa.
//   W-CTA-03  se elige y se quita con teclado, y un aviso que llega no quita el foco.
//   W-CTA-04  con 1 y con 8 cuentas cabe en el menú de la persona a 375 px, y se llega a la última.
//   W-CTA-05  sin `state` todo sigue como antes: la cuenta elegida muestra su clave.
//   W-CTA-06  los avisos contrastan (>= 4,5:1) en claro, oscuro y panda.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { contraste } from './color.ts';
import { lanzarNavegador } from './navegador.ts';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/split-bill/index.html', BASE).href;

type Pagina = Awaited<ReturnType<Awaited<ReturnType<typeof lanzarNavegador>>['newPage']>>;
type Cuenta = { id: string; name: string; email?: string; badge?: number; state?: string };
type Login = HTMLElement & { accounts: Cuenta[]; selected: string };

const CUENTAS: Cuenta[] = [
  { id: 'jeff', name: 'Jeff', email: 'ROOT', state: 'active' },
  { id: 'asesor', name: 'prueba.asesor1', email: 'Asesor', state: 'active', badge: 3 },
  { id: 'mesero', name: 'prueba.mesero', email: 'Mesero', state: 'expired' },
  { id: 'cocina', name: '<b>cocina</b>', state: 'active', badge: 250 },
];
const muchas = (n: number): Cuenta[] => Array.from({ length: n }, (_, i) => ({ id: `c${i}`, name: `persona.con.nombre.largo.${i}`, email: 'Asesor · todas las empresas de la app', state: 'active', badge: i }));

/** Monta las cuentas en una página del kit, sueltas o dentro del menú de la persona ya abierto. */
async function conCuentas(cuentas: Cuenta[], enMenu: boolean, correr: (p: Pagina) => Promise<void>): Promise<void> {
  const navegador = await lanzarNavegador();
  try {
    const p = await navegador.newPage({ viewport: enMenu ? { width: 375, height: 667 } : { width: 900, height: 800 } });
    await p.goto(PAGINA, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => 'iswcLoader' in globalThis, null, { timeout: 60_000 });
    await p.evaluate(async ({ cuentas, enMenu }) => {
      const w = globalThis as unknown as { iswcLoader: { load: (...t: string[]) => Promise<unknown> }; avisos: string[] };
      await w.iswcLoader.load('iswc-login', 'iswc-session-menu');
      const caja = document.createElement('div');
      caja.id = 'caja';
      caja.style.cssText = 'position:fixed;inset:0;z-index:9999;padding:12px;display:flex;justify-content:flex-end;align-items:flex-start;background:var(--iswc-bg-page)';
      const login = document.createElement('iswc-login') as Login;
      login.id = 'cuentas';
      login.setAttribute('mode', 'multi');
      login.toggleAttribute('compact', enMenu);
      // En el menú llegan por el atributo, como en una página sin código; sueltas, por la propiedad.
      if (enMenu) login.setAttribute('accounts', JSON.stringify(cuentas));
      else login.accounts = cuentas;
      login.selected = cuentas[0]!.id;
      w.avisos = [];
      for (const e of ['account-select', 'remove-account', 'login-submit']) login.addEventListener(`iswc-${e}`, (ev) => w.avisos.push(`${e}:${(ev as CustomEvent<{ account?: Cuenta }>).detail.account?.id ?? ''}`));
      if (enMenu) {
        const menu = document.createElement('iswc-session-menu');
        menu.setAttribute('mode', 'session');
        menu.setAttribute('name', cuentas[0]!.name);
        menu.append(login);
        caja.append(menu);
      } else caja.append(login);
      document.body.append(caja);
    }, { cuentas, enMenu });
    if (enMenu) await p.locator('#caja iswc-session-menu .ses-trigger button').click();
    await fila(p, cuentas[0]!.id).waitFor();
    await correr(p);
  } finally {
    await navegador.close();
  }
}

const fila = (p: Pagina, id: string) => p.locator(`#cuentas .account[data-id="${id}"]`);
const elegir = (p: Pagina, id: string) => fila(p, id).locator('[data-action="select"]');
const avisos = (p: Pagina): Promise<string> => p.evaluate(() => (globalThis as unknown as { avisos: string[] }).avisos.join());
const pideClave = (p: Pagina): Promise<boolean> => p.locator('#cuentas #password').isVisible();
/** La cuenta y la acción que tienen el foco dentro del login. */
const foco = (p: Pagina): Promise<string> => p.evaluate(() => {
  const el = document.querySelector('#cuentas')!.shadowRoot!.activeElement as HTMLElement | null;
  return `${el?.closest<HTMLElement>('.account')?.dataset['id'] ?? ''}:${el?.dataset['action'] ?? el?.id ?? ''}`;
});

export default definirPruebas([
  {
    nombre: 'W-CTA-01 cada cuenta dice lo que tiene sin leer y si venció',
    categoria: 'what',
    timeoutMs: 90_000,
    correr: ({ expect }) => conCuentas(CUENTAS, false, async (p) => {
      const badge = fila(p, 'asesor').locator('.account-badge');
      expect('se ve cuántas', (await badge.innerText()).startsWith('3'), await badge.innerText());
      const nombre = await elegir(p, 'asesor').evaluate((b) => b.textContent ?? '');
      expect('y se oye qué son', nombre.includes('3 sin leer'), nombre);
      expect('más de 99 se acorta', (await fila(p, 'cocina').locator('.account-badge').innerText()).startsWith('99+'));
      expect('sin nada no hay marca', await fila(p, 'jeff').locator('.account-badge').count() === 0);
      const vencida = await fila(p, 'mesero').innerText();
      expect('la vencida lo dice', vencida.includes('La sesión venció'), vencida);
      expect('la activa se marca', await elegir(p, 'jeff').getAttribute('aria-current') === 'true' && await elegir(p, 'asesor').getAttribute('aria-current') === null);
      expect('un nombre con HTML se ve como texto', (await fila(p, 'cocina').innerText()).includes('<b>cocina</b>'));
    }),
  },
  {
    nombre: 'W-CTA-02 solo pide clave a la cuenta vencida',
    categoria: 'what',
    timeoutMs: 90_000,
    correr: ({ expect }) => conCuentas(CUENTAS, false, async (p) => {
      expect('con la sesión viva no hay clave', !(await pideClave(p)));
      await elegir(p, 'asesor').click();
      expect('cambiar a una viva tampoco la pide', !(await pideClave(p)) && await avisos(p) === 'account-select:asesor', await avisos(p));
      await elegir(p, 'mesero').click();
      expect('a la vencida sí', await pideClave(p));
      expect('y el foco va a la clave', await foco(p) === ':password', await foco(p));
      await p.evaluate(() => { (document.querySelector('#cuentas') as Login).selected = ''; });
      expect('agregar otra muestra la entrada', await pideClave(p));
    }),
  },
  {
    nombre: 'W-CTA-03 se elige y se quita con teclado sin perder el foco',
    categoria: 'what',
    timeoutMs: 90_000,
    correr: ({ expect }) => conCuentas(CUENTAS, false, async (p) => {
      await elegir(p, 'asesor').focus();
      await p.keyboard.press('Enter');
      expect('Enter la elige', await avisos(p) === 'account-select:asesor', await avisos(p));
      expect('el foco sigue en ella', await foco(p) === 'asesor:select', await foco(p));
      await p.evaluate((c) => { (document.querySelector('#cuentas') as Login).accounts = c.map((a) => ({ ...a, badge: 9 })); }, CUENTAS);
      expect('un aviso que llega no lo quita', await foco(p) === 'asesor:select', await foco(p));
      await elegir(p, 'jeff').focus();
      await p.keyboard.press('Space');
      expect('Espacio también', (await avisos(p)).endsWith('account-select:jeff'), await avisos(p));
      await p.keyboard.press('Tab');
      expect('Tab llega a quitar', await foco(p) === 'jeff:remove', await foco(p));
      await p.keyboard.press('Enter');
      expect('y quita esa', (await avisos(p)).endsWith('remove-account:jeff'), await avisos(p));
      expect('quitar dice a quién', await fila(p, 'asesor').locator('[data-action="remove"] button').getAttribute('aria-label') === 'Quitar prueba.asesor1');
    }),
  },
  ...[1, 8].map((n) => ({
    nombre: `W-CTA-04 con ${n} cuenta(s) cabe en el menú de la persona`,
    categoria: 'what' as const,
    timeoutMs: 90_000,
    correr: ({ expect }: { expect: (que: string, vale: boolean, detalle?: string) => void }) => conCuentas(muchas(n), true, async (p) => {
      const ultima = elegir(p, `c${n - 1}`);
      await ultima.scrollIntoViewIfNeeded();
      const r = (await fila(p, `c${n - 1}`).boundingBox())!;
      expect('la última está dentro de la pantalla', r.x >= 0 && r.x + r.width <= 375 && r.y >= 0 && r.y + r.height <= 667, JSON.stringify(r));
      const alto = (await ultima.boundingBox())!.height;
      expect('cada una se toca bien (44 px)', alto >= 43.5, String(alto));
      expect('sin formulario de clave en el menú', !(await pideClave(p)));
      await ultima.focus();
      await p.keyboard.press('Enter');
      expect('se cambia desde el menú', await avisos(p) === `account-select:c${n - 1}`, await avisos(p));
      const salir = p.locator('#caja iswc-session-menu .ses-logout');
      await salir.scrollIntoViewIfNeeded();
      const s = (await salir.boundingBox())!;
      expect('se llega a cerrar sesión', s.y + s.height <= 667, JSON.stringify(s));
    }),
  })),
  {
    nombre: 'W-CTA-05 sin estado todo sigue como antes',
    categoria: 'what',
    timeoutMs: 90_000,
    correr: ({ expect }) => conCuentas([{ id: 'a', name: 'Ana' }, { id: 'b', name: 'Beto' }], false, async (p) => {
      expect('la elegida muestra su clave', await pideClave(p));
      await elegir(p, 'b').click();
      expect('y al cambiar también, con el foco', await pideClave(p) && await foco(p) === ':password', await foco(p));
    }),
  },
  {
    nombre: 'W-CTA-06 los avisos contrastan en claro, oscuro y panda',
    categoria: 'what',
    timeoutMs: 90_000,
    correr: ({ expect }) => conCuentas(CUENTAS, false, async (p) => {
      for (const [tema, panda] of [['light', false], ['dark', false], ['light', true], ['dark', true]] as const) {
        await p.evaluate(({ tema, panda }) => {
          document.documentElement.dataset['theme'] = tema;
          document.documentElement.toggleAttribute('data-panda', panda);
        }, { tema, panda });
        await p.waitForTimeout(400);
        const c = await p.evaluate(() => {
          const s = document.querySelector('#cuentas')!.shadowRoot!;
          const de = (q: string) => getComputedStyle(s.querySelector(q)!);
          return { marca: [de('.account-badge').color, de('.account-badge').backgroundColor], vencida: [de('.is-expired .account-sub').color, de('.panel').backgroundColor] };
        });
        for (const [que, [letra, fondo]] of Object.entries(c)) {
          const r = await contraste(p, letra!, fondo!);
          expect(`${tema}${panda ? ' panda' : ''} ${que} >= 4,5:1`, r >= 4.5, r.toFixed(2));
        }
      }
    }),
  },
]);
