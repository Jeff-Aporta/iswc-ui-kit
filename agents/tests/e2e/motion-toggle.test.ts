// @contexto INDICE.md · src/js/components/iswu/feedback/motion-toggle.md
// motion-toggle.test.ts — e2e del optimizador de animaciones, en `view/motion-toggle/index.html`.
//
//   W-MTG-01  con teclado se recorren los tres modos: nombre del botón, `html[data-motion]`, lo guardado y el aviso.
//   W-MTG-02  Auto con movimiento reducido va ligera y lo dice.
//   W-MTG-03  `iswc-prefs-clear` lo deja en Auto.
//   W-MTG-05  cuando va solo el ícono (compacto o móvil), el botón es cuadrado y el ícono queda al centro.
//   W-MTG-04  a 375 y 1320 px, claro y oscuro: nada se sale, se ve la letra y el compacto conserva su nombre.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { contraste } from './color.ts';
import { lanzarNavegador } from './navegador.ts';

const PAGINA = new URL('view/motion-toggle/index.html', Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/').href;
type Navegador = Awaited<ReturnType<typeof lanzarNavegador>>;
type Pagina = Awaited<ReturnType<Awaited<ReturnType<Navegador['newContext']>>['newPage']>>;

async function abrir(opciones: { ancho?: number; reducido?: boolean }, correr: (p: Pagina) => Promise<void>): Promise<void> {
  const navegador = await lanzarNavegador();
  try {
    const p = await (await navegador.newContext({ viewport: { width: opciones.ancho ?? 1320, height: 760 }, reducedMotion: opciones.reducido ? 'reduce' : 'no-preference' })).newPage();
    await p.goto(PAGINA, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => document.documentElement.hasAttribute('data-motion-toggle-ready'), null, { timeout: 60_000 });
    await p.waitForTimeout(500);
    await correr(p);
  } finally {
    await navegador.close();
  }
}

/** Lo que rige: lo que marca el documento, lo guardado, el nombre que oye el lector y el aviso. */
const estado = async (p: Pagina) => ({
  ...await p.evaluate(() => ({
    marca: document.documentElement.dataset.motion ?? '',
    guardado: localStorage.getItem('iswc:motion'),
    aviso: document.querySelector('#principal')?.shadowRoot?.querySelector('[role=status]')?.textContent?.trim() ?? '',
  })),
  nombre: await p.locator('#principal').ariaSnapshot(),
});

export default definirPruebas([
  {
    nombre: 'W-MTG-01 con teclado se recorren los tres modos y cada cambio se marca, se guarda y se oye',
    categoria: 'what',
    // El primer arranque con el CDN en frío y el equipo cargado pasa de los 30 s de serie.
    timeoutMs: 120_000,
    async correr({ expect }) {
      await abrir({}, async (p) => {
        let e = await estado(p);
        expect('al entrar: Auto, completas y sin aviso', e.marca === 'full' && e.nombre.includes('"Animaciones: Auto"') && e.aviso === '', JSON.stringify(e));
        await p.keyboard.press('Tab');
        expect('el tabulador llega al botón', await p.evaluate(() => document.activeElement?.id === 'principal'));
        await p.keyboard.press('Enter');
        await p.waitForTimeout(200);
        e = await estado(p);
        expect('Completas', e.guardado === 'full' && e.marca === 'full' && e.nombre.includes('"Animaciones: Completas"') && e.aviso === 'Animaciones: Completas', JSON.stringify(e));
        await p.keyboard.press(' ');
        await p.waitForTimeout(200);
        e = await estado(p);
        expect('Ligeras', e.guardado === 'lite' && e.marca === 'lite' && e.nombre.includes('"Animaciones: Ligeras"') && e.aviso === 'Animaciones: Ligeras', JSON.stringify(e));
        expect('el foco sigue en el botón', await p.evaluate(() => document.activeElement?.id === 'principal'));
        expect('el gemelo va a la par', (await p.locator('#compacto').ariaSnapshot()).includes('Ligeras'));
        await p.reload({ waitUntil: 'domcontentloaded' });
        await p.waitForFunction(() => document.documentElement.hasAttribute('data-motion-toggle-ready'), null, { timeout: 60_000 });
        expect('tras recargar sigue en Ligeras', (await estado(p)).marca === 'lite');
      });
    },
  },
  {
    nombre: 'W-MTG-02 en Auto, con movimiento reducido, va ligera y lo dice',
    categoria: 'what',
    // El primer arranque con el CDN en frío y el equipo cargado pasa de los 30 s de serie.
    timeoutMs: 120_000,
    async correr({ expect }) {
      await abrir({ reducido: true }, async (p) => {
        const e = await estado(p);
        expect('ligera', e.marca === 'lite' && e.nombre.includes('"Animaciones: Auto (ahora ligeras)"'), JSON.stringify(e));
      });
    },
  },
  {
    nombre: 'W-MTG-03 la limpieza de preferencias lo deja en Auto',
    categoria: 'what',
    // El primer arranque con el CDN en frío y el equipo cargado pasa de los 30 s de serie.
    timeoutMs: 120_000,
    async correr({ expect }) {
      await abrir({}, async (p) => {
        for (let i = 0; i < 2; i++) await p.locator('#principal').click();
        expect('antes: Ligeras', (await estado(p)).marca === 'lite');
        await p.locator('#limpiar').click();
        await p.waitForTimeout(400);
        const e = await estado(p);
        expect('después: Auto, completas y sin llave', e.marca === 'full' && e.guardado === null && e.nombre.includes('"Animaciones: Auto"'), JSON.stringify(e));
      });
    },
  },
  {
    nombre: 'W-MTG-05 cuando va solo el icono el boton es cuadrado y el icono queda al centro',
    categoria: 'what',
    // El primer arranque con el CDN en frío y el equipo cargado pasa de los 30 s de serie.
    timeoutMs: 120_000,
    async correr({ expect }) {
      for (const [ancho, id] of [[1320, '#compacto'], [375, '#principal']] as const) {
        await abrir({ ancho }, async (p) => {
          const m = await p.evaluate((id) => {
            const raiz = document.querySelector(id)!.shadowRoot!;
            const boton = raiz.querySelector('iswc-button')!.shadowRoot!.querySelector('button')!.getBoundingClientRect();
            const icono = raiz.querySelector('iswc-icon')!.getBoundingClientRect();
            return { ancho: boton.width, alto: boton.height, desvio: Math.abs(icono.x + icono.width / 2 - (boton.x + boton.width / 2)) };
          }, id);
          expect(`${ancho} ${id}: cuadrado`, Math.abs(m.ancho - m.alto) <= 2, `${m.ancho} x ${m.alto}`);
          expect(`${ancho} ${id}: al centro`, m.desvio <= 1.5, String(m.desvio));
        });
      }
    },
  },
  {
    nombre: 'W-MTG-04 a 375 y 1320 px, claro y oscuro, cabe, se lee y el compacto conserva su nombre',
    categoria: 'what',
    // El primer arranque con el CDN en frío y el equipo cargado pasa de los 30 s de serie.
    timeoutMs: 120_000,
    async correr({ expect }) {
      for (const ancho of [375, 1320]) {
        await abrir({ ancho }, async (p) => {
          for (const tema of ['dark', 'light']) {
            await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, tema);
            await p.waitForTimeout(500);
            const m = await p.evaluate(() => {
              const boton = (id: string) => document.querySelector(id)!;
              const texto = (id: string) => boton(id).shadowRoot!.querySelector<HTMLElement>('.text')!;
              return {
                sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth,
                alto: boton('#principal').getBoundingClientRect().height,
                visible: texto('#principal').checkVisibility(),
                compacto: texto('#compacto').getBoundingClientRect().width,
                letra: getComputedStyle(texto('#principal')).color,
                fondo: getComputedStyle(document.body).backgroundColor,
              };
            });
            const donde = `${ancho} ${tema}`;
            expect(`${donde}: nada se sale`, m.sobra <= 0, String(m.sobra));
            expect(`${donde}: alto de dedo`, m.alto >= 32, String(m.alto));
            expect(`${donde}: la palabra ${ancho < 600 ? 'se guarda' : 'se ve'}`, ancho < 600 ? !m.visible : m.visible);
            expect(`${donde}: el compacto va sin palabra`, m.compacto === 0, String(m.compacto));
            if (ancho >= 600) expect(`${donde}: contrasta`, await contraste(p, m.letra, m.fondo) >= 4.5, `${m.letra} sobre ${m.fondo}`);
            expect(`${donde}: el compacto dice su modo`, (await p.locator('#compacto').ariaSnapshot()).includes('Animaciones: Auto'));
          }
        });
      }
    },
  },
]);
