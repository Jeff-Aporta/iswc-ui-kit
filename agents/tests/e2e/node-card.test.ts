// @contexto INDICE.md · src/js/components/iswu/feedback/node-card.md
// node-card.test.ts — e2e de la tarjeta de equipo, en `view/node-card/index.html`.
//
//   W-NCD-01  pinta lo que viene y nada más; lo que no viene no aparece.
//   W-NCD-02  el lector oye nombre, «4 de 4», estado, edad, cada barra y si pasó el límite.
//   W-NCD-03  viejo y caído se apagan y dicen por qué; el umbral por atributo cambia el color.
//   W-NCD-04  el mismo JSON da la misma tarjeta en dos páginas.
//   W-NCD-06  la edad del dato avanza sola, sin volver a pasar el JSON.
//   W-NCD-07  el punto del estado se ve en los cuatro estados y lo secundario va más tenue que el nombre.
//   W-NCD-05  a 375 y 1320 px, claro y oscuro: nada se sale, la letra contrasta y la compacta ocupa menos.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { contraste } from './color.ts';
import { lanzarNavegador } from './navegador.ts';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/node-card/index.html', BASE).href;
const OTRA = new URL('view/motion-toggle/index.html', BASE).href;
type Navegador = Awaited<ReturnType<typeof lanzarNavegador>>;
type Pagina = Awaited<ReturnType<Awaited<ReturnType<Navegador['newContext']>>['newPage']>>;

async function abrir(ancho: number, correr: (p: Pagina) => Promise<void>): Promise<void> {
  const navegador = await lanzarNavegador();
  try {
    const p = await (await navegador.newContext({ viewport: { width: ancho, height: 900 } })).newPage();
    await p.goto(PAGINA, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => document.documentElement.hasAttribute('data-node-card-ready'), null, { timeout: 60_000 });
    await p.waitForTimeout(600);
    await correr(p);
  } finally {
    await navegador.close();
  }
}

/** Lo que trae cada parte de una tarjeta. */
const leer = (p: Pagina, id: string) => p.evaluate((id) => {
  const raiz = document.getElementById(id)!.shadowRoot!;
  const ver = (sel: string) => [...raiz.querySelectorAll<HTMLElement>(sel)].filter((e) => !e.hidden).map((e) => e.textContent!.replace(/\s+/g, ' ').trim());
  return {
    activo: ver('.active'), estado: ver('.status'), motivo: ver('.reason'), cifras: ver('.counters li'), notas: ver('.notes li'),
    barras: ver('.meter'), papel: ver('.role'),
    marcadas: [...raiz.querySelectorAll<HTMLElement>('.meter[data-high]')].map((e) => e.dataset.meter!).join(),
    colores: [...raiz.querySelectorAll<HTMLElement>('.meter .fill')].map((e) => getComputedStyle(e).backgroundColor),
    borde: getComputedStyle(raiz.querySelector('.base')!).borderTopStyle,
  };
}, id);

export default definirPruebas([
  {
    nombre: 'W-NCD-01 pinta lo que viene y lo que no viene no aparece',
    categoria: 'what',
    // El primer arranque con el CDN en frío y el equipo cargado pasa de los 30 s de serie.
    timeoutMs: 120_000,
    async correr({ expect }) {
      await abrir(1320, async (p) => {
        const a = await leer(p, 'normal-norte');
        expect('dos cifras, con su de', a.cifras.length === 2 && a.cifras[1]!.includes('676/ de 1043 realizadas'), a.cifras.join(' | '));
        expect('tres barras y dos notas', a.barras.length === 3 && a.notas.length === 2, `${a.barras.length} ${a.notas.length}`);
        const s = await leer(p, 'normal-sur');
        expect('sin disco no hay barra de disco', s.barras.length === 2 && !s.barras.join().includes('Disco'), s.barras.join(' | '));
        const m = await leer(p, 'normal-mesa');
        expect('sin actividad, máquina, papel ni edad', !m.activo.length && !m.barras.length && !m.papel.length && m.estado[0] === 'En pausa', JSON.stringify(m));
        expect('el cero de verdad sí sale', m.cifras[0] === '0 en cola', m.cifras.join());
      });
    },
  },
  {
    nombre: 'W-NCD-02 el lector oye el equipo entero',
    categoria: 'what',
    // El primer arranque con el CDN en frío y el equipo cargado pasa de los 30 s de serie.
    timeoutMs: 120_000,
    async correr({ expect }) {
      await abrir(1320, async (p) => {
        const oido = await p.locator('#normal-norte').ariaSnapshot();
        for (const parte of ['article "Taller norte"', '4 de 4', 'obreros ocupados', 'Al día', 'hace ', 'list "Cifras"', '676 de 1043 realizadas', 'CPU', '97 % usado, sobre el límite', 'Aviso: Queda poco disco']) {
          expect(`se oye «${parte}»`, oido.includes(parte), oido);
        }
        const compacta = await p.locator('#compact-norte').ariaSnapshot();
        expect('la compacta sigue diciendo la cifra de cada barra', compacta.includes('núcleos') && compacta.includes('Reloj sincronizado'), compacta);
      });
    },
  },
  {
    nombre: 'W-NCD-03 lo viejo y lo caido se apagan y dicen por que, y el umbral cambia el color',
    categoria: 'what',
    // El primer arranque con el CDN en frío y el equipo cargado pasa de los 30 s de serie.
    timeoutMs: 120_000,
    async correr({ expect }) {
      await abrir(1320, async (p) => {
        const a = await leer(p, 'normal-norte');
        expect('CPU 97 y disco 95 % pasan el límite; RAM no', a.marcadas === 'cpu,disk', a.marcadas);
        expect('la barra marcada tiene otro color', a.colores[0] !== a.colores[1], a.colores.join());
        const s = await leer(p, 'normal-sur');
        expect('viejo: dice por qué y su edad', s.motivo[0] === 'Estas son sus últimas cifras.' && s.estado[0]!.includes('Dato viejo') && s.estado[0]!.includes('hace 25 min'), JSON.stringify(s));
        expect('viejo: apagado y sin color aunque la RAM pase', s.borde === 'dashed' && s.marcadas === 'ram' && s.colores[0] === s.colores[1], `${s.borde} ${s.colores.join()}`);
        const d = await leer(p, 'normal-patio');
        expect('caído: su motivo', d.motivo[0] === 'No contesta desde esta mañana' && d.borde === 'dashed', JSON.stringify(d));
        await p.evaluate(() => document.getElementById('normal-norte')!.setAttribute('ram-limit', '50'));
        await p.waitForTimeout(100);
        expect('con ram-limit=50 la RAM pasa', (await leer(p, 'normal-norte')).marcadas === 'cpu,ram,disk');
      });
    },
  },
  {
    nombre: 'W-NCD-04 el mismo JSON da la misma tarjeta en dos paginas',
    categoria: 'what',
    // El primer arranque con el CDN en frío y el equipo cargado pasa de los 30 s de serie.
    timeoutMs: 120_000,
    async correr({ expect }) {
      const json = JSON.stringify({ v: 1, id: 'gemela', name: 'Gemela', role: 'Prueba', status: 'up', counters: [{ id: 'a', label: 'en cola', value: 7 }], machine: { cpu: 20 }, notes: [] });
      const fotos: string[] = [];
      await abrir(1320, async (p) => {
        for (const url of [PAGINA, OTRA]) {
          await p.goto(url, { waitUntil: 'domcontentloaded' });
          await p.waitForFunction(() => 'iswcLoader' in globalThis, null, { timeout: 60_000 });
          fotos.push(await p.evaluate(async (json) => {
            await (globalThis as unknown as { iswcLoader: { load(t: string): Promise<unknown> } }).iswcLoader.load('iswc-node-card');
            document.body.innerHTML = `<div style="width:320px"><iswc-node-card id="g"></iswc-node-card></div>`;
            const g = document.getElementById('g')!;
            g.setAttribute('node', json);
            await new Promise((r) => setTimeout(r, 500));
            const raiz = g.shadowRoot!;
            return `${Math.round(g.getBoundingClientRect().height)}|${raiz.querySelector('article')!.textContent!.replace(/\s+/g, ' ').trim()}`;
          }, json));
        }
      });
      expect('igual alto y texto', fotos[0] === fotos[1] && fotos[0]!.includes('Gemela'), fotos.join(' <> '));
    },
  },
  {
    nombre: 'W-NCD-06 la edad del dato avanza sola',
    categoria: 'what',
    // El primer arranque con el CDN en frío y el equipo cargado pasa de los 30 s de serie.
    timeoutMs: 120_000,
    async correr({ expect }) {
      await abrir(1320, async (p) => {
        await p.evaluate(() => { (document.getElementById('normal-mesa') as unknown as { node: unknown }).node = { v: 1, id: 'mesa', name: 'Portátil', status: 'up', at: Date.now() - 1000 }; });
        await p.waitForTimeout(200);
        const antes = (await leer(p, 'normal-mesa')).estado.join();
        await p.waitForTimeout(11_000);
        const despues = (await leer(p, 'normal-mesa')).estado.join();
        expect('pasa de «ahora mismo» a segundos', antes.includes('ahora mismo') && /hace \d+ s/.test(despues), `${antes} -> ${despues}`);
      });
    },
  },
  {
    nombre: 'W-NCD-07 el punto del estado se ve en los cuatro estados y lo secundario va mas tenue',
    categoria: 'what',
    // El primer arranque con el CDN en frío y el equipo cargado pasa de los 30 s de serie.
    timeoutMs: 120_000,
    async correr({ expect }) {
      await abrir(1320, async (p) => {
        const m = await p.evaluate(() => ['norte', 'sur', 'patio', 'mesa'].map((id) => {
          const raiz = document.getElementById(`normal-${id}`)!.shadowRoot!;
          const color = (sel: string) => { const e = raiz.querySelector(sel); return e ? getComputedStyle(e).color : ''; };
          return { punto: getComputedStyle(raiz.querySelector('.dot')!).backgroundColor, nombre: color('h3'), papel: color('.role') };
        }));
        expect('los cuatro puntos tienen color', m.every((x) => !/^transparent$|^rgba\(.*, 0\)$|\/ 0\)$/.test(x.punto)), m.map((x) => x.punto).join(' | '));
        expect('cada estado, su color', new Set(m.map((x) => x.punto)).size === 4, m.map((x) => x.punto).join(' | '));
        expect('el papel va más tenue que el nombre', m[0]!.papel !== m[0]!.nombre, `${m[0]!.papel} / ${m[0]!.nombre}`);
      });
    },
  },
  {
    nombre: 'W-NCD-05 a 375 y 1320 px, claro y oscuro, cabe, se lee y la compacta ocupa menos',
    categoria: 'what',
    // El primer arranque con el CDN en frío y el equipo cargado pasa de los 30 s de serie.
    timeoutMs: 120_000,
    async correr({ expect }) {
      for (const ancho of [375, 1320]) {
        await abrir(ancho, async (p) => {
          for (const tema of ['dark', 'light']) {
            await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, tema);
            await p.waitForTimeout(600);
            const m = await p.evaluate(() => {
              const letras: [string, string, string][] = [];
              let sale = 0;
              let chica = 99;
              for (const card of document.querySelectorAll('iswc-node-card')) {
                const raiz = card.shadowRoot!;
                const base = raiz.querySelector<HTMLElement>('.base')!;
                sale = Math.max(sale, base.scrollWidth - base.clientWidth);
                for (const el of base.querySelectorAll<HTMLElement>('h3 span, .role, .caption, .status b, .reason, .counters span, .meter .what, .meter .pct, .notes li > span')) {
                  if (el.hidden || el.getBoundingClientRect().width <= 1) continue;
                  chica = Math.min(chica, parseFloat(getComputedStyle(el).fontSize));
                  letras.push([el.textContent!.trim(), getComputedStyle(el).color, getComputedStyle(base).backgroundColor]);
                }
              }
              const alto = (id: string) => document.getElementById(id)!.getBoundingClientRect().height;
              return { sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth, sale, chica, letras, normal: alto('normal-norte'), compacta: alto('compact-norte') };
            });
            const donde = `${ancho} ${tema}`;
            expect(`${donde}: nada se sale`, m.sobra <= 0 && m.sale <= 0, `${m.sobra} ${m.sale}`);
            expect(`${donde}: letra de 13 px o más`, m.chica >= 13, String(m.chica));
            const pobres: string[][] = [];
            for (const l of m.letras) if (await contraste(p, l[1], l[2]) < 4.5) pobres.push(l);
            expect(`${donde}: contrasta`, m.letras.length > 20 && pobres.length === 0, JSON.stringify(pobres.slice(0, 5)));
            expect(`${donde}: la compacta ocupa menos`, m.compacta < m.normal * .75, `${m.compacta} / ${m.normal}`);
          }
        });
      }
    },
  },
]);
