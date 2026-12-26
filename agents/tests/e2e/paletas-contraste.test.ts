// @contexto INDICE.md · agents/skills/README.md
// paletas-contraste.test.ts — todo lo que se lee en la página que compara paletas contrasta con su fondo REAL.
//
// Se mide el color pintado, no el declarado: cada capa translúcida se compone sobre la de debajo y un degradado se mide
// en sus dos extremos. La página trae los componentes de cada familia, con el selector, «Ajustar» y un diálogo abiertos.
//
//   W-CTX-01..09  tres paletas por tres modos (claro, oscuro y claro con Panda): 0 textos por debajo de WCAG AA
//   W-CTX-10      los pasos anterior y siguiente recorren el catálogo y dicen la paleta puesta
//   W-CTX-11      un botón cambia de variante después de montado y su color por defecto cambia con ella
//   W-CTX-13      una paleta retirada que sigue guardada en las preferencias abre con la paleta por defecto, sin error ni 404
//   W-CTX-14      todas las vistas de `view/` contrastan en claro y en las dos versiones Panda, iconos incluidos
//   W-CTX-12      todo botón de la página tiene nombre, y el paginador y el anillo enseñan su dato entero
import { type Browser, type Page } from 'playwright';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { lanzarNavegador } from './navegador.ts';

const PAGE_URL = new URL('view/paletas/index.html', Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/').href;
const PALETTES = ['delfin', 'olivino', 'iswu-lila-palido'];
const MODES = { claro: ['light', false], oscuro: ['dark', false], panda: ['light', true] } as const;

let browser: Browser | null = null;
let page: Page | null = null;

/** La página cargada en una paleta y un modo. */
async function openPage(palette = PALETTES[0]!, theme = 'light', panda = false): Promise<Page> {
  const p = page!;
  await p.goto(PAGE_URL, { waitUntil: 'load' });
  await p.waitForSelector('html[data-app-ready]', { state: 'attached', timeout: 60_000 });
  await p.waitForFunction(() => document.querySelector('.iswc-pie iswc-palette-selector')?.hasAttribute('palettes'), null, { timeout: 60_000 });
  await p.evaluate(({ palette, theme, panda }) => {
    const root = document.documentElement;
    root.dataset.palette = palette;
    root.dataset.theme = theme;
    root.toggleAttribute('data-panda', panda);
  }, { palette, theme, panda });
  await p.waitForTimeout(800);
  // Sin esto, una paleta sin registrar se pintaria con la de por defecto y se mediria esa.
  const painted = await p.evaluate(async (value) => {
    const catalog = JSON.parse(document.querySelector('.iswc-pie iswc-palette-selector')!.getAttribute('palettes')!) as { value: string; h: number; s: string; b: string }[];
    const { h, s, b } = catalog.find((entry) => entry.value === value)!;
    const seeds = ['h', 's', 'b'].map((seed) => getComputedStyle(document.documentElement).getPropertyValue(`--iswc-brand-${seed}`).trim());
    return { wanted: [String(h), s, b].join(' '), seeds: seeds.join(' ') };
  }, palette);
  if (painted.wanted !== painted.seeds) throw new Error(`la pagina no pinta ${palette}: ${JSON.stringify(painted)}`);
  return p;
}

/** Los textos medidos a la vista y los que no contrastan. */
function audit(p: Page): Promise<{ measured: number; bad: string[] }> {
  return p.evaluate(() => {
    const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const paint = (color: string, base: number[], alpha = 1): number[] => {
      pen.globalAlpha = 1;
      pen.fillStyle = `rgb(${base})`;
      pen.fillRect(0, 0, 1, 1);
      pen.globalAlpha = alpha;
      pen.fillStyle = color;
      pen.fillRect(0, 0, 1, 1);
      return [...pen.getImageData(0, 0, 1, 1).data].slice(0, 3);
    };
    const luminance = (rgb: number[]): number => {
      const [r, g, b] = rgb.map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const parentOf = (node: Element): Element | null => node.assignedSlot ?? node.parentElement ?? (node.getRootNode() as ShadowRoot).host ?? null;
    const chain = (el: Element): Element[] => {
      const out: Element[] = [];
      for (let at: Element | null = el; at; at = parentOf(at)) out.push(at);
      return out;
    };
    const readable = (root: Document | ShadowRoot): Element[] =>
      [...root.querySelectorAll('*')].flatMap((el) => [
        ...((el.localName === 'iswc-icon' && el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) || [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) && !['SCRIPT', 'STYLE', 'TITLE', 'OPTION'].includes(el.tagName) && el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ? [el] : []),
        ...(el.shadowRoot ? readable(el.shadowRoot) : []),
      ]);
    // Lo que se ve detras de un elemento es lo de su padre con sus propias capas encima: se guarda por nodo.
    const memo = new Map<Element, { back: number[][]; alpha: number }>();
    const behind = (node: Element | null): { back: number[][]; alpha: number } => {
      if (!node) return { back: [[255, 255, 255], [255, 255, 255]], alpha: 1 };
      const known = memo.get(node);
      if (known) return known;
      const parent = behind(parentOf(node));
      const style = getComputedStyle(node);
      const stops = style.backgroundImage.includes('gradient(') ? style.backgroundImage.match(/(?:rgba?|oklch|oklab|color)\([^()]*\)/g) ?? [] : [];
      const back = parent.back.map((base, end) => {
        // El disco de un día elegido lo pinta un pseudoelemento que cubre la celda entera.
        const discs = ['::before', '::after'].map((pseudo) => getComputedStyle(node, pseudo))
          .filter((disc) => disc.content !== 'none' && disc.position === 'absolute' && parseFloat(disc.width) >= node.clientWidth * 0.8 && parseFloat(disc.height) >= node.clientHeight * 0.8);
        const flat = discs.reduce((at, disc) => paint(disc.backgroundColor, at), paint(style.backgroundColor, base));
        return stops.length ? paint(stops.at(end ? -1 : 0)!, flat) : flat;
      });
      const own = { back, alpha: parent.alpha * Number(style.opacity) };
      memo.set(node, own);
      return own;
    };
    const ratio = (el: Element): number => {
      const { back, alpha } = behind(el);
      const color = getComputedStyle(el).color;
      return Math.min(...back.map((base) => {
        const [a, b] = [luminance(paint(color, base, alpha)), luminance(base)];
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      }));
    };
    const all = readable(document).filter((el) => {
      const box = el.getBoundingClientRect();
      return box.width > 1 && box.height > 1 && !chain(el).some((node) => node.matches(`:disabled, [disabled], [aria-disabled="true"]${el.localName === 'iswc-icon' ? '' : ', [aria-hidden="true"]'}`));
    });
    const bad = all.flatMap((el) => {
      const style = getComputedStyle(el);
      const size = parseFloat(style.fontSize);
      const minimum = el.localName === 'iswc-icon' || size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700) ? 3 : 4.5;
      const value = ratio(el);
      const host = (el.getRootNode() as ShadowRoot).host?.localName ?? 'página';
      return value < minimum ? [`${host} ${el.localName}.${el.className} «${(el.getAttribute('icon') ?? el.textContent!.trim()).slice(0, 24)}» ${value.toFixed(2)}`] : [];
    });
    return { measured: all.length, bad: [...new Set(bad)] };
  });
}

/** Mide la página en reposo, con el selector y «Ajustar» abiertos, y con el diálogo abierto. */
async function auditAll(p: Page): Promise<{ measured: number; bad: string[] }> {
  const rest = await audit(p);
  await p.locator('.iswc-pie iswc-palette-selector').locator('[part="trigger"]').click();
  await p.waitForTimeout(400);
  const list = await audit(p);
  await p.locator('.iswc-pie iswc-palette-selector').locator('[part="adjust-toggle"]').click();
  await p.waitForTimeout(800);
  const adjust = await audit(p);
  await p.keyboard.press('Escape');
  await p.locator('#abrir').click();
  await p.waitForTimeout(500);
  const dialog = await audit(p);
  const all = [rest, list, adjust, dialog];
  return { measured: all.reduce((sum, { measured }) => sum + measured, 0), bad: [...new Set(all.flatMap(({ bad }) => bad))] };
}

const contrastTests = PALETTES.flatMap((palette) => Object.entries(MODES).map(([mode, [theme, panda]]) => ({ palette, mode, theme, panda })));

export default definirPruebas([
  ...contrastTests.map(({ palette, mode, theme, panda }, index) => ({
    nombre: `W-CTX-${String(index + 1).padStart(2, '0')} todo contrasta con ${palette} en ${mode}`,
    categoria: 'what' as const,
    timeoutMs: 150_000,
    async correr({ expect }: { expect: (what: string, ok: boolean, detail?: string) => void }) {
      const { measured, bad } = await auditAll(await openPage(palette, theme, panda));
      expect(`se miden mas de 700 textos (${measured})`, measured > 700);
      expect(`0 textos sin contraste (${bad.length})`, bad.length === 0, bad.slice(0, 25).join(' | '));
    },
  })),
  {
    nombre: 'W-CTX-10 anterior y siguiente recorren el catalogo y dicen la paleta puesta',
    categoria: 'what',
    timeoutMs: 90_000,
    async correr({ expect }) {
      const p = await openPage();
      const read = () => p.evaluate(() => ({ palette: document.documentElement.dataset.palette, label: document.getElementById('actual')!.textContent }));
      const start = await read();
      await p.locator('#siguiente').click();
      await p.waitForTimeout(300);
      const next = await read();
      await p.locator('#anterior').click();
      await p.waitForTimeout(300);
      const back = await read();
      expect(`siguiente cambia la paleta (${next.palette})`, next.palette !== start.palette && next.label !== start.label);
      expect(`anterior vuelve (${back.palette})`, back.palette === start.palette && back.label === start.label);
    },
  },
  {
    nombre: 'W-CTX-11 cambiar la variante despues de montar cambia el color por defecto',
    categoria: 'what',
    timeoutMs: 90_000,
    async correr({ expect }) {
      const p = await openPage();
      const seen = await p.evaluate(async () => {
        const box = document.createElement('div');
        box.style.color = 'rgb(12, 34, 56)';
        box.innerHTML = '<iswc-button id="a">Uno</iswc-button><iswc-button id="b" variant="plain">Dos</iswc-button><iswc-button id="c" variant="plain" color="danger">Tres</iswc-button>';
        document.querySelector('main')!.append(box);
        const wait = () => new Promise((done) => setTimeout(done, 700));
        const color = (id: string) => getComputedStyle(box.querySelector(id)!.shadowRoot!.querySelector('[part~="base"], button, a')!).color;
        await wait();
        const before = { solid: color('#a'), plain: color('#b'), danger: color('#c') };
        box.querySelector('#a')!.setAttribute('variant', 'plain');
        await wait();
        return { ...before, after: color('#a') };
      });
      expect(`plain hereda la letra de su contexto (${seen.plain})`, seen.plain === 'rgb(12, 34, 56)');
      expect(`plain con color declarado lo conserva (${seen.danger})`, seen.danger !== seen.plain);
      expect(`al pasar a plain tambien hereda (${seen.solid} -> ${seen.after})`, seen.solid !== seen.after && seen.after === seen.plain);
    },
  },
  {
    nombre: 'W-CTX-12 todo boton tiene nombre y el paginador y el anillo ensenan su dato entero',
    categoria: 'what',
    timeoutMs: 90_000,
    async correr({ expect }) {
      const p = await openPage();
      const seen = await p.evaluate(() => {
        const buttons = (root: Document | ShadowRoot): Element[] => [...root.querySelectorAll('*')].flatMap((el) => [...(el.matches('button, [role="button"]') && el.checkVisibility() ? [el] : []), ...(el.shadowRoot ? buttons(el.shadowRoot) : [])]);
        const slotted = (el: Element): string => el.textContent!.trim() + [...el.querySelectorAll('slot')].map((slot) => slot.assignedNodes({ flatten: true }).map((node) => node.textContent).join('')).join('').trim();
        const unnamed = buttons(document).filter((el) => !(el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('title') || slotted(el)));
        const ring = document.querySelector('iswc-progress-ring')!.shadowRoot!.querySelector('.ring-label')!;
        return {
          unnamed: unnamed.map((el) => `${(el.getRootNode() as ShadowRoot).host?.localName ?? 'página'} ${el.className}`),
          pages: document.querySelector('iswc-pagination')!.shadowRoot!.textContent!,
          ring: { text: ring.textContent, cut: ring.scrollWidth > ring.clientWidth + 1 || ring.scrollHeight > ring.clientHeight + 1 },
          fonts: [getComputedStyle(document.querySelector('h1')!).fontFamily, getComputedStyle(document.body).fontFamily],
        };
      });
      expect(`botones sin nombre: ${seen.unnamed.join(' | ') || 'ninguno'}`, seen.unnamed.length === 0);
      expect('el paginador llega a la pagina 9', seen.pages.includes('9'));
      expect(`el anillo dice 65% sin cortarse (${JSON.stringify(seen.ring)})`, seen.ring.text === '65%' && !seen.ring.cut);
      expect('el titulo usa la letra de la pagina', seen.fonts[0] === seen.fonts[1]);
    },
  },
  {
    nombre: 'W-CTX-14 todas las vistas del kit contrastan en claro y en las dos versiones Panda',
    categoria: 'what',
    timeoutMs: 420_000,
    async correr({ expect }) {
      const root = new URL('../../../view/', import.meta.url);
      const views = [...Deno.readDirSync(root)].filter((entry) => entry.isDirectory && !['demo', 'estudio', 'rendimiento'].includes(entry.name)).map((entry) => entry.name).sort();
      const bad: string[] = [];
      let measured = 0;
      const visit = async (view: string): Promise<void> => {
        // Cada vista en su contexto: la base de datos del navegador es de una sola pestaña.
        const context = await browser!.newContext({ viewport: { width: 1400, height: 1000 }, reducedMotion: 'reduce' });
        const p = await context.newPage();
        try {
          await p.goto(new URL(`../${view}/index.html`, PAGE_URL).href, { waitUntil: 'load' });
          await p.waitForSelector('html[data-app-ready]', { state: 'attached', timeout: 60_000 });
          await p.addStyleTag({ content: '*, *::before, *::after { transition: none !important; }' });
          for (const [theme, panda] of [['light', false], ['light', true], ['dark', true]] as const) {
            await p.evaluate(({ theme, panda }) => {
              document.documentElement.dataset.theme = theme;
              document.documentElement.toggleAttribute('data-panda', panda);
            }, { theme, panda });
            await p.waitForTimeout(900);
            const result = await audit(p);
            measured += result.measured;
            bad.push(...result.bad.map((line) => `${view} ${theme}${panda ? ' panda' : ''}: ${line}`));
          }
        } finally {
          await context.close();
        }
      };
      const queue = [...views];
      await Promise.all(Array.from({ length: 4 }, async () => {
        for (let view = queue.shift(); view; view = queue.shift()) await visit(view);
      }));
      expect(`${views.length} vistas y ${measured} textos e iconos`, views.length > 40 && measured > 4000);
      expect(`0 sin contraste (${bad.length})`, bad.length === 0, bad.slice(0, 15).join(' | '));
    },
  },
  {
    nombre: 'W-CTX-13 una paleta retirada y guardada cae a la paleta por defecto sin error ni 404',
    categoria: 'what',
    timeoutMs: 90_000,
    async correr({ expect }) {
      const context = await browser!.newContext();
      await context.addInitScript(() => localStorage.setItem('iswc:app-cfg', JSON.stringify({ palette: 'iswu-cardenal-brasa', theme: 'light' })));
      const p = await context.newPage();
      const problems: string[] = [];
      p.on('pageerror', (error) => problems.push(error.message));
      p.on('response', (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`));
      try {
        await p.goto(PAGE_URL, { waitUntil: 'load' });
        await p.waitForSelector('html[data-app-ready]', { state: 'attached', timeout: 60_000 });
        await p.waitForTimeout(1500);
        const seen = await p.evaluate(() => {
          const seeds = (): string => ['h', 's', 'b'].map((seed) => getComputedStyle(document.documentElement).getPropertyValue(`--iswc-brand-${seed}`).trim()).join(' ');
          const stored = seeds();
          const label = document.querySelector('.iswc-pie iswc-palette-selector')!.shadowRoot!.querySelector('.trigger__label')!.textContent;
          document.documentElement.dataset.palette = 'delfin';
          return { stored, fallback: seeds(), label };
        });
        expect(`se pinta con la paleta por defecto (${seen.stored})`, seen.stored === seen.fallback && seen.stored !== '');
        expect(`el selector dice una paleta que existe (${seen.label})`, !!seen.label && !seen.label.startsWith('iswu-'));
        expect('sin errores ni 404', problems.length === 0, problems.join(' | '));
      } finally {
        await context.close();
      }
    },
  },
], {
  async antes() {
    browser = await lanzarNavegador();
    page = await (await browser.newContext({ viewport: { width: 1400, height: 1000 } })).newPage();
  },
  async despues() {
    await browser?.close();
  },
});
