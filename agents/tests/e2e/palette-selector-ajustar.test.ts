// @contexto INDICE.md · agents/skills/README.md
// palette-selector-ajustar.test.ts — e2e del panel «Ajustar» del selector de paletas y de `<iswc-palette-adjust>`.
// Página de prueba: `view/segment-picker/` (lleva el `<iswc-palette-selector>` del pie y las paletas del kit declaradas).
//
//   W-ADJ-01  «Ajustar» muestra el editor; mover el brillo del fondo cambia `--iswc-bg-page` de la página
//   W-ADJ-02  el brillo es relativo al tema: el mismo valor aclara en light y oscurece en dark
//   W-ADJ-03  recargar conserva el ajuste (por paleta) y «Restablecer» lo borra
//   W-ADJ-04  una variante (con `variante` e `init.panda`) va agrupada bajo su base y al elegirla se aplica Panda
//   W-ADJ-05  al abrir «Ajustar» el panel crece y se recoloca: sigue entero en la ventana, con el selector en cualquier borde
//   W-ADJ-06  el botón «Ajustar» tiene nombre accesible, etiqueta visible e ícono
//   W-ADJ-07  cada control repinta su variable en los cuatro casos (claro/oscuro × panda)
//   W-ADJ-08  el color final igual al inicio deja el color plano (imagen `none`)
//   W-ADJ-09  con panda el fondo de página va invertido y el texto conserva el contraste AA
//   W-ADJ-10  los controles del editor están definidos (no son etiquetas huérfanas)
//   W-ADJ-11  el título de la página se ve con el color del perfil (`color="title"`)
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { type Browser } from 'playwright';
import { contraste } from './color.ts';
import { lanzarNavegador } from './navegador.ts';

const BASE = Deno.env.get('E2E_BASE_URL') ?? 'http://127.0.0.1:8851/';
const PAGINA = new URL('view/segment-picker/index.html', BASE).href;

/** Variable de color e imagen de cada entidad del perfil. */
const VARIABLES = {
  bg: { color: '--iswc-bg-page', imagen: '--iswc-bg-page-image' },
  card: { color: '--iswc-bg-elev', imagen: '--iswc-card-image' },
  title: { color: '--iswc-title', imagen: '--iswc-title-image' },
} as const;
type Entidad = keyof typeof VARIABLES;
const CASOS: Array<[('light' | 'dark'), boolean]> = [['light', false], ['light', true], ['dark', false], ['dark', true]];

type Pagina = Awaited<ReturnType<Browser['newPage']>>;
let navegador: Browser | null = null;
let pagina: Pagina | null = null;

async function abrir(): Promise<Pagina> {
  const contexto = await navegador!.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await contexto.newPage();
  await p.goto(PAGINA, { waitUntil: 'load' });
  await esperarSelector(p);
  return p;
}

async function esperarSelector(p: Pagina): Promise<void> {
  await p.waitForFunction(() => !!document.querySelector('iswc-palette-selector')?.shadowRoot?.querySelector('[role="option"]'), null, { timeout: 40_000 });
}

/** Luminancia aproximada (0..255) del fondo de la página (`--iswc-bg-page` resuelto). */
async function brilloPagina(p: Pagina): Promise<number> {
  return p.evaluate(() => {
    const e = document.createElement('div');
    e.style.background = 'var(--iswc-bg-page)';
    document.body.appendChild(e);
    const c = getComputedStyle(e).backgroundColor;
    e.remove();
    const cv = document.createElement('canvas');
    cv.width = 1;
    cv.height = 1;
    const g = cv.getContext('2d', { colorSpace: 'srgb' })!;
    g.fillStyle = c;
    g.fillRect(0, 0, 1, 1);
    const [r, gg, b] = g.getImageData(0, 0, 1, 1).data;
    return 0.2126 * r! + 0.7152 * gg! + 0.0722 * b!;
  });
}

async function abrirAjustar(p: Pagina): Promise<void> {
  await esperarSelector(p);
  await p.evaluate(() => {
    const s = document.querySelector('iswc-palette-selector') as HTMLElement & { open(): void };
    s.scrollIntoView();
    s.open();
    // El editor puede estar ya abierto (las pruebas comparten la página): solo se abre si está cerrado.
    const box = s.shadowRoot!.querySelector<HTMLElement>('.adjust')!;
    if (box.hidden) (s.shadowRoot!.querySelector('.adjust-toggle') as HTMLElement).click();
  });
  await p.waitForFunction(() => !!document.querySelector('iswc-palette-selector')!.shadowRoot!.querySelector('iswc-palette-adjust')?.shadowRoot?.querySelector('[data-campo="lum"]'), null, { timeout: 20_000 });
}

/** Fija el brillo del fondo con el teclado del rango (End = +100). */
async function brilloBg(p: Pagina, tecla: 'End' | 'Home'): Promise<void> {
  // El editor puede estar cerrado (las pruebas se saltan por cooldown): se abre y se espera.
  await abrirAjustar(p);
  await p.evaluate(() => {
    const ed = document.querySelector('iswc-palette-selector')!.shadowRoot!.querySelector('iswc-palette-adjust')!;
    const r = ed.shadowRoot!.querySelector('iswc-color-range[data-campo="lum"]') as HTMLElement;
    (r.shadowRoot!.querySelector('[role="slider"]') as HTMLElement).focus();
  });
  await p.keyboard.press(tecla);
  await p.waitForTimeout(150);
}

async function tema(p: Pagina, t: 'light' | 'dark'): Promise<void> {
  await p.evaluate((x) => { document.documentElement.dataset.theme = x; }, t);
  await p.waitForTimeout(100);
}

/** Pestaña del editor (fondo, tarjetas o títulos). */
async function openTab(p: Pagina, ent: Entidad): Promise<void> {
  await p.evaluate((e) => {
    const ed = document.querySelector('iswc-palette-selector')!.shadowRoot!.querySelector('iswc-palette-adjust')!;
    (ed.shadowRoot!.querySelector(`[data-tab="${e}"]`) as HTMLElement).click();
  }, ent);
  await p.waitForTimeout(80);
}

/** «Restablecer a la paleta»: borra el ajuste guardado y vuelve al `init`. */
async function resetProfile(p: Pagina): Promise<void> {
  await p.evaluate(() => {
    const ed = document.querySelector('iswc-palette-selector')!.shadowRoot!.querySelector('iswc-palette-adjust')!;
    (ed.shadowRoot!.querySelector('[part="reset"]') as HTMLElement).click();
  });
  await p.waitForTimeout(150);
}

/** Mueve un control del editor (como el usuario: el control avisa con `iswc-input`). */
async function moveControl(p: Pagina, campo: string, valor: number, final = false): Promise<void> {
  await p.evaluate(({ campo, valor, final }) => {
    const ed = document.querySelector('iswc-palette-selector')!.shadowRoot!.querySelector('iswc-palette-adjust')!;
    const r = ed.shadowRoot!;
    const c = final
      ? r.querySelector(`[data-grupo$="-to"] [data-campo="${campo}"]`)
      : [...r.querySelectorAll('[data-grupo]')].find((g) => g.getAttribute('data-grupo')!.endsWith('-base'))!.querySelector(`[data-campo="${campo}"]`);
    (c as unknown as { fijar(v: number, confirmar: boolean): void }).fijar(valor, false);
  }, { campo, valor, final });
  await p.waitForTimeout(200);
}

/** Valor computado de una variable CSS del `<html>`. */
async function variable(p: Pagina, nombre: string): Promise<string> {
  return p.evaluate((v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim(), nombre);
}

export default definirPruebas([
  {
    nombre: 'W-ADJ-05 el panel sigue entero en la ventana al crecer con «Ajustar»',
    categoria: 'what',
    async correr({ expect }) {
      navegador ??= await lanzarNavegador();
      for (const [width, height] of [[1280, 620], [390, 700], [320, 480]] as const) {
        const p = await (await navegador.newContext({ viewport: { width, height } })).newPage();
        await p.goto(PAGINA, { waitUntil: 'load' });
        await esperarSelector(p);
        for (const borde of ['top:4px;left:4px', 'top:4px;right:4px', 'bottom:4px;left:4px', 'bottom:4px;right:4px']) {
          await p.evaluate((css) => {
            const s = document.querySelector('iswc-palette-selector') as HTMLElement & { close?(): void };
            if (!s.shadowRoot!.querySelector<HTMLElement>('.panel')!.hidden) document.body.click();
            document.body.appendChild(s);
            s.style.cssText = `position:fixed;${css};z-index:9999`;
            const caja = s.shadowRoot!.querySelector<HTMLElement>('.adjust')!;
            if (!caja.hidden) s.shadowRoot!.querySelector<HTMLElement>('.adjust-toggle')!.click();
          }, borde);
          await abrirAjustar(p);
          await p.waitForTimeout(300);
          const r = await p.evaluate(() => {
            const raiz = document.querySelector('iswc-palette-selector')!.shadowRoot!;
            const b = raiz.querySelector('.panel')!.getBoundingClientRect();
            return { x: b.left, y: b.top, dx: innerWidth - b.right, dy: innerHeight - b.bottom, alto: b.height, ajuste: raiz.querySelector('.adjust')!.getBoundingClientRect().height };
          });
          expect(`${width}x${height} en ${borde}`, r.alto > 0 && Math.min(r.x, r.y, r.dx, r.dy) >= -0.5 && r.ajuste >= 80, JSON.stringify(r));
        }
        await p.context().close();
      }
    },
  },
  {
    nombre: 'W-ADJ-01 Ajustar muestra el editor y el brillo cambia el fondo de la pagina',
    categoria: 'what',
    async correr({ expect }) {
      const p = pagina!;
      await tema(p, 'light');
      const antes = await brilloPagina(p);
      await abrirAjustar(p);
      const hay = await p.evaluate(() => document.querySelector('iswc-palette-selector')!.shadowRoot!.querySelectorAll('iswc-palette-adjust')[0]!.shadowRoot!.querySelectorAll('iswc-angle-dial, iswc-color-range').length);
      expect('el editor trae dials y rangos', hay >= 3, `controles=${hay}`);
      await brilloBg(p, 'Home');
      const menos = await brilloPagina(p);
      expect('brillo -100 oscurece el fondo en light', menos < antes - 20, `antes=${antes} menos=${menos}`);
    },
  },
  {
    nombre: 'W-ADJ-02 el brillo es relativo al tema (light y dark van en sentido contrario)',
    categoria: 'what',
    async correr({ expect }) {
      const p = pagina!;
      await tema(p, 'light');
      await brilloBg(p, 'End');
      const claro = await brilloPagina(p);
      await tema(p, 'dark');
      const oscuro = await brilloPagina(p);
      expect('+100 en light llega a casi blanco', claro > 235, `light=${claro}`);
      expect('+100 en dark llega a casi negro', oscuro < 25, `dark=${oscuro}`);
    },
  },
  {
    nombre: 'W-ADJ-03 recargar conserva el ajuste y Restablecer lo borra',
    categoria: 'what',
    async correr({ expect }) {
      const p = pagina!;
      await tema(p, 'light');
      await p.reload({ waitUntil: 'load' });
      await esperarSelector(p);
      await p.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
      await p.waitForSelector('style[data-iswc-perfil-usuario]', { state: 'attached', timeout: 8000 }).catch(() => null);
      expect('tras recargar el ajuste sigue aplicado', await p.evaluate(() => !!document.head.querySelector('style[data-iswc-perfil-usuario]')), 'sin la hoja del ajuste');
      await abrirAjustar(p);
      await p.evaluate(() => {
        const ed = document.querySelector('iswc-palette-selector')!.shadowRoot!.querySelector('iswc-palette-adjust')!;
        (ed.shadowRoot!.querySelector('[part="reset"]') as HTMLElement).click();
      });
      await p.waitForTimeout(200);
      expect('Restablecer quita la hoja', await p.evaluate(() => !document.head.querySelector('style[data-iswc-perfil-usuario]')), 'la hoja sigue');
      expect('Restablecer borra lo guardado', await p.evaluate(() => !(localStorage.getItem('iswc:app-cfg') ?? '').includes('perfil-')), 'perfil- sigue en app-cfg');
    },
  },
  {
    nombre: 'W-ADJ-04 una variante va bajo su base y al elegirla se aplica Panda',
    categoria: 'what',
    async correr({ expect }) {
      const p = pagina!;
      await p.evaluate(async (url) => {
        const reg = await import(url);
        document.querySelector('iswc-palette-selector')!.setAttribute('con-plugins', '');
        const base = { value: 'zz-base', label: 'ZZ Base', family: 'zz', origin: '', mood: '', h: 120, s: '50%', b: '40%' };
        reg.registrarPaletas('t/zz', [base, { ...base, value: 'zz-noche', label: 'Noche', variante: 'zz-base', init: { panda: true, bg: { lum: -20 } } }]);
      }, '@jeff-aporta/iswc-base/styles/palette-registry.min.mjs');
      const orden = await p.evaluate(() => [...document.querySelector('iswc-palette-selector')!.shadowRoot!.querySelectorAll('[role="option"]')].map((o) => (o as HTMLElement).dataset.palette));
      const i = orden.indexOf('zz-base');
      expect('la variante va justo despues de su base', i >= 0 && orden[i + 1] === 'zz-noche', `orden=${orden.slice(Math.max(0, i - 1), i + 3).join(',')}`);
      await p.evaluate(() => {
        const s = document.querySelector('iswc-palette-selector')!;
        (s.shadowRoot!.querySelector('[data-palette="zz-noche"]') as HTMLElement).click();
      });
      await p.waitForTimeout(200);
      expect('elegir la variante activa Panda', await p.evaluate(() => document.documentElement.hasAttribute('data-panda')), 'sin data-panda');
    },
  },
  {
    nombre: 'W-ADJ-06 el botón Ajustar tiene nombre accesible, etiqueta visible e ícono',
    categoria: 'what',
    async correr({ expect }) {
      const p = pagina!;
      await abrirAjustar(p);
      const b = await p.evaluate(() => {
        const btn = document.querySelector('iswc-palette-selector')!.shadowRoot!.querySelector('.adjust-toggle') as HTMLElement;
        const ico = btn.querySelector('iswc-icon');
        const r = btn.getBoundingClientRect();
        return {
          aria: btn.getAttribute('aria-label'),
          labelText: (btn.textContent ?? '').trim(),
          icon: ico?.getAttribute('icon') ?? '',
          width: Math.round(r.width),
          height: Math.round(r.height),
          expanded: btn.getAttribute('aria-expanded'),
          controls: btn.getAttribute('aria-controls'),
        };
      });
      expect('tiene nombre accesible', !!b.aria, `aria-label=${b.aria}`);
      expect('el nombre accesible contiene la etiqueta visible', !!b.aria && b.labelText.length > 0 && b.aria.includes(b.labelText), `aria-label=${b.aria} texto=${b.labelText}`);
      expect('se ve la etiqueta', b.labelText.includes('Ajustar'), `texto=${b.labelText}`);
      expect('tiene ícono', b.icon.length > 0, 'sin ícono');
      expect('el botón se ve', b.width > 40 && b.height > 16, `caja=${b.width}x${b.height}`);
      expect('el botón dice si está abierto', b.expanded === 'true', `aria-expanded=${b.expanded}`);
      expect('el botón apunta al panel', !!b.controls, `aria-controls=${b.controls}`);
    },
  },
  {
    nombre: 'W-ADJ-07 cada control repinta su variable en claro y oscuro, con y sin panda',
    categoria: 'what',
    async correr({ expect }) {
      const p = pagina!;
      await abrirAjustar(p);
      for (const [t, panda] of CASOS) {
        await p.evaluate(({ t, panda }) => {
          document.documentElement.dataset.theme = t;
          document.documentElement.toggleAttribute('data-panda', panda);
        }, { t, panda });
        await p.waitForTimeout(120);
        for (const ent of ['bg', 'card', 'title'] as Entidad[]) {
          await openTab(p, ent);
          await resetProfile(p);
          const v = VARIABLES[ent];
          // Tono, brillo y saturación cambian el COLOR de la entidad. El brillo va al final: en blanco o negro, la saturación no cambia nada.
          for (const [campo, valor] of [['hue', 35], ...(ent === 'title' ? [] : [['sat', 0] as [string, number]]), ['lum', -30]] as Array<[string, number]>) {
            const before = await variable(p, v.color);
            await moveControl(p, campo, valor);
            const after = await variable(p, v.color);
            expect(`${t}${panda ? '+panda' : ''} ${ent}.${campo} repinta ${v.color}`, before !== after, `antes=${before} despues=${after}`);
          }
          // El color final crea el degradado y el ÁNGULO lo inclina (cambia la imagen).
          await moveControl(p, 'lum', 40, true);
          const withGradient = await variable(p, v.imagen);
          expect(`${t}${panda ? '+panda' : ''} ${ent}.to crea degradado`, withGradient.includes('linear-gradient'), `imagen=${withGradient}`);
          const angleBefore = await variable(p, v.imagen);
          await moveControl(p, 'angle', 90);
          const angleAfter = await variable(p, v.imagen);
          expect(`${t}${panda ? '+panda' : ''} ${ent}.angle inclina el degradado`, angleBefore !== angleAfter, `antes=${angleBefore} despues=${angleAfter}`);
        }
      }
    },
  },
  {
    nombre: 'W-ADJ-08 el color final igual al inicio deja el color plano (imagen none)',
    categoria: 'what',
    async correr({ expect }) {
      const p = pagina!;
      await abrirAjustar(p);
      await openTab(p, 'bg');
      await resetProfile(p);
      await moveControl(p, 'lum', 40, true);
      expect('con color final hay degradado', (await variable(p, VARIABLES.bg.imagen)).includes('linear-gradient'), await variable(p, VARIABLES.bg.imagen));
      await moveControl(p, 'lum', 0, true);
      await moveControl(p, 'hue', 0, true);
      expect('el color final igual al inicio deja color plano', (await variable(p, VARIABLES.bg.imagen)) === 'none', await variable(p, VARIABLES.bg.imagen));
    },
  },
  {
    nombre: 'W-ADJ-09 con panda el fondo de página va invertido y el texto conserva el contraste AA',
    categoria: 'what',
    async correr({ expect }) {
      const p = pagina!;
      await abrirAjustar(p);
      for (const t of ['light', 'dark'] as const) {
        await p.evaluate((x) => {
          document.documentElement.dataset.theme = x;
          document.documentElement.removeAttribute('data-panda');
        }, t);
        await p.waitForTimeout(150);
        await openTab(p, 'bg');
        await resetProfile(p);
        const withoutPanda = await variable(p, VARIABLES.bg.color);
        await p.evaluate(() => document.documentElement.setAttribute('data-panda', ''));
        await p.waitForTimeout(200);
        const withPanda = await variable(p, VARIABLES.bg.color);
        expect(`${t}: con panda el fondo de página es el contrario`, withoutPanda !== withPanda, `sin=${withoutPanda} con=${withPanda}`);
        // El ajuste de bg sigue mandando sobre el fondo invertido.
        await moveControl(p, 'lum', 70);
        const adjusted = await variable(p, VARIABLES.bg.color);
        expect(`${t}: el ajuste de bg manda con panda`, adjusted !== withPanda, `antes=${withPanda} despues=${adjusted}`);
        const pageText = await variable(p, '--iswc-text-page');
        const ratio = await contraste(p, pageText, adjusted);
        expect(`${t}: el texto conserva el contraste AA`, ratio >= 4.5, `contraste=${ratio.toFixed(2)} texto=${pageText} fondo=${adjusted}`);
        await p.evaluate(() => document.documentElement.removeAttribute('data-panda'));
      }
    },
  },
  {
    nombre: 'W-ADJ-10 los controles del editor están definidos (no son etiquetas huérfanas)',
    categoria: 'what',
    async correr({ expect }) {
      const p = pagina!;
      await abrirAjustar(p);
      const r = await p.evaluate(() => {
        const ed = document.querySelector('iswc-palette-selector')!.shadowRoot!.querySelector('iswc-palette-adjust')!;
        const controls = [...ed.shadowRoot!.querySelectorAll('iswc-angle-dial, iswc-color-range')];
        return {
          total: controls.length,
          orphans: controls.filter((c) => !c.shadowRoot).length,
          withSlider: controls.filter((c) => !!c.shadowRoot?.querySelector('[role="slider"]')).length,
        };
      });
      expect('todos los controles tienen sombra', r.orphans === 0, `huérfanos=${r.orphans} de ${r.total}`);
      expect('todos los controles son deslizadores', r.withSlider === r.total, `con deslizador=${r.withSlider} de ${r.total}`);
    },
  },
  {
    nombre: 'W-ADJ-11 el título de la página se ve con el color del perfil (color="title")',
    categoria: 'what',
    async correr({ expect }) {
      const p = pagina!;
      await abrirAjustar(p);
      await openTab(p, 'title');
      await resetProfile(p);
      // El encabezado no lo pide la pagina: se carga su modulo (el que registra el tag).
      await p.evaluate(async (url) => {
        await import(url);
      }, new URL('dist/cdn/js/components/iswu/layout/heading.min.mjs', BASE).href);
      // Un encabezado con `color="title"` toma el color de TÍTULOS del perfil (`--iswc-title`).
      const titleColor = async (): Promise<string> => p.evaluate(() => {
        let h = document.querySelector('iswc-heading[color="title"]') as (HTMLElement & { shadowRoot: ShadowRoot | null }) | null;
        if (!h) {
          h = document.createElement('iswc-heading');
          h.setAttribute('color', 'title');
          h.textContent = 'Titulo';
          document.body.appendChild(h);
        }
        return getComputedStyle(h.shadowRoot?.querySelector('h1') ?? h).color;
      });
      const before = await titleColor();
      await moveControl(p, 'lum', 60);
      const after = await titleColor();
      expect('el titulo se repinta al mover el brillo de la pestaña Titulos', before !== after, `antes=${before} despues=${after}`);
      // El color del encabezado es el del perfil mezclado con el texto (el mix del nivel 1).
      const elDelPerfil = await p.evaluate(() => {
        const sonda = document.createElement('div');
        sonda.style.color = 'color-mix(in srgb, var(--iswc-title), var(--iswc-text) 15%)';
        document.body.appendChild(sonda);
        const c = getComputedStyle(sonda).color;
        sonda.remove();
        return c;
      });
      expect('el encabezado pinta el color del perfil', after === elDelPerfil, `titulo=${after} perfil=${elDelPerfil}`);
    },
  },
], {
  antes: async () => {
    navegador = await lanzarNavegador();
    pagina = await abrir();
  },
  despues: async () => {
    await navegador?.close().catch(() => {});
    navegador = null;
    pagina = null;
  },
});
