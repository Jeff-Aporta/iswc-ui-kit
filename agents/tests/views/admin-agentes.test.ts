// Prueba de la vista admin-agentes: (1) el template solo usa iswc-* y HTML base, (2) sus {{vars}} están
// documentadas, (3) el mock respeta el contrato Zod, (4) renderiza sin errores en Playwright (capturas a 1400 y 480).
import { chromium } from 'playwright';
import { launchBrowser } from '../e2e/browser.ts';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import {
  AdminJsonSchema,
  ScenarioDemoSchema,
  VARIABLES_ADMIN_AGENTS,
  ViewAdminAgentsVarsSchema,
} from '../../../views/schemas.ts';
import { mockAdminJson } from '../../../views/demo/mock-admin.mjs';
import { enrutarCdn, prepareMirror, serveForTheTests } from '../../scripts/gate/e2e/cdn-mirror.ts';

const Root = new URL('../../../', import.meta.url);
const TEMPLATE = await Deno.readTextFile(new URL('views/admin-agentes.template.html', Root));

const HTML_BASE = new Set([
  'html', 'head', 'meta', 'title', 'script', 'style', 'body', 'div', 'span', 'section', 'header', 'main', 'h1', 'h2', 'h3',
  'p', 'a', 'ul', 'li', 'code', 'strong', 'em', 'nav', 'footer', 'link', 'noscript',
]);

// Los casos se registran aquí y salen como lista de pruebas del formato común del kit (test:health).
const casos: { nombre: string; timeoutMs?: number; correr: () => void | Promise<void> }[] = [];
function caso(nombre: string, correr: () => void | Promise<void>, timeoutMs?: number): void {
  casos.push({ nombre: `vista admin-agentes: ${nombre}`, correr, timeoutMs });
}

function aserto(cond: boolean, msg: string): void {
  if (!cond) throw new Error(msg);
}

function withoutCommentsNorScripts(html: string): string {
  return html.replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/g, '<script></script>').replace(/<style[\s\S]*?<\/style>/g, '<style></style>');
}

caso('template: solo componentes iswc-* y HTML base', () => {
  const marcado = withoutCommentsNorScripts(TEMPLATE);
  const etiquetas = new Set([...marcado.matchAll(/<([a-zA-Z][a-zA-Z0-9-]*)[\s>/]/g)].map((m) => (m[1] ?? '').toLowerCase()));
  const ajenas = [...etiquetas].filter((t) => !t.startsWith('iswc-') && !HTML_BASE.has(t));
  aserto(ajenas.length === 0, 'Etiquetas no permitidas: ' + ajenas.join(', '));
  aserto([...etiquetas].some((t) => t === 'iswc-split-panel'), 'Falta iswc-split-panel');
  for (const t of ['iswc-progress-bar', 'iswc-data-grid']) aserto(etiquetas.has(t), 'Falta ' + t);
  // CDN con SHA de 40 hex; nunca @main ni @latest.
  const cdn = [...TEMPLATE.matchAll(/cdn\.jsdelivr\.net\/gh\/[^/]+\/[^@/]+@([^/]+)\//g)].map((m) => m[1] ?? '');
  aserto(cdn.length > 0 && cdn.every((r) => /^[0-9a-f]{40}$/.test(r)), 'El CDN debe ir pineado por SHA: ' + cdn.join(','));
});

caso('template: todas las {{vars}} documentadas (y viceversa)', () => {
  const usadas = new Set([...TEMPLATE.matchAll(/\{\{\s*([a-z_][a-z0-9_]*)\s*\}\}/g)].map((m) => m[1] ?? ''));
  const documentadas = new Set(VARIABLES_ADMIN_AGENTS.map((v) => v.nombre));
  const withoutDoc = [...usadas].filter((v) => !documentadas.has(v));
  const withoutUse = [...documentadas].filter((v) => !usadas.has(v));
  aserto(withoutDoc.length === 0, 'Variables sin documentar: ' + withoutDoc.join(', '));
  aserto(withoutUse.length === 0, 'Variables documentadas que el template no usa: ' + withoutUse.join(', '));
  for (const min of ['app_nombre', 'app_id', 'api_base', 'titulo']) aserto(usadas.has(min), 'Falta la variable mínima ' + min);
  // El script no interpola {{vars}}: solo van en texto y atributos.
  const scripts = [...TEMPLATE.matchAll(/<script[\s\S]*?<\/script>/g)].map((m) => m[0]).join('\n');
  aserto(!/\{\{/.test(scripts), 'Las {{vars}} no pueden ir dentro de <script>');
  ViewAdminAgentsVarsSchema.parse({ app_nombre: 'x', app_id: 'x', api_base: 'x', titulo: 'x' });
});

caso('mock: respeta el contrato Zod en todos los escenarios', () => {
  for (const e of ScenarioDemoSchema.options) AdminJsonSchema.parse(mockAdminJson('demo', 'Demo', e));
});

const Types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css',
};

type CasoRender = { nombre: string; scenario: string; gridCaido: boolean };
const CASOS: readonly CasoRender[] = [
  { nombre: 'ok', scenario: 'ok', gridCaido: false },
  { nombre: 'vacio', scenario: 'vacio', gridCaido: false },
  { nombre: 'error', scenario: 'error', gridCaido: false },
  { nombre: 'sin-sesion', scenario: 'sin-sesion', gridCaido: false },
  { nombre: 'grid-caido', scenario: 'ok', gridCaido: true },
];

caso('render en Playwright: sin errores y capturas a 1400 y 480', async () => {
    // El servidor de la vista: el HTML se reescribe (el CDN pasa al espejo local) cuando esta maquina
    // no tiene red; el kit se sirve entonces desde el repo local (el MISMO SHA pineado).
    const espejo = await prepareMirror();
    const servidor = Deno.serve({ port: 0, hostname: '127.0.0.1', onListen: () => {} }, serveForTheTests(espejo, Root.pathname));
    const base = `http://127.0.0.1:${servidor.addr.port}`;
    const salida = new URL('.tmp/capturas/', Root);
    await Deno.mkdir(salida, { recursive: true });
    const navegador = await launchBrowser();
    try {
      for (const [ancho, alto] of [[1400, 900], [480, 900]] as const) {
        for (const caso of CASOS) {
          const etiqueta = `[${caso.nombre}@${ancho}]`;
          const pagina = await navegador.newPage({ viewport: { width: ancho, height: alto } });
          // Sin red, el CDN se sirve con el espejo local del kit (el mismo SHA pineado).
          if (espejo) await enrutarCdn(pagina, espejo, base);
          if (caso.gridCaido) await pagina.route(/iswc-datos[@/]/, (ruta) => ruta.abort());
          const failures: string[] = [];
          pagina.on('pageerror', (e) => failures.push('pageerror: ' + e.message));
          pagina.on('console', (m) => {
            const esperado = /Failed to fetch|401|api\.demo\.invalid|ERR_|falta en local/.test(m.text()) || (caso.gridCaido && /Failed to load resource/.test(m.text()));
            if ((m.type() === 'error') && !esperado) failures.push('console: ' + m.text());
          });
          await pagina.goto(`${base}/views/demo/index.html?escenario=${caso.scenario}`);
          const marco = pagina.frameLocator('#vista');
          await marco.locator('html[data-app-ready]').waitFor({ state: 'attached', timeout: 60000 });
          await marco.locator('#actualizado:not(:has-text("cargando"))').waitFor({ timeout: 60000 });
          if (caso.scenario === 'ok') {
            await marco.locator(caso.gridCaido ? '#errores-respaldo tr' : 'iswc-data-grid[rows]:not([rows=""]), iswc-data-grid').first().waitFor({ timeout: 60000 });
            await pagina.waitForTimeout(4000);
          } else {
            await pagina.waitForTimeout(1500);
          }
          const f = pagina.frames().find((x) => x !== pagina.mainFrame());
          if (!f) throw new Error('sin iframe');
          const info = await f.evaluate(() => {
            const g = document.getElementById('errores');
            const filasGrid = g && 'rows' in g && Array.isArray(g.rows) ? g.rows.length : 0;
            return {
              definidos: ['iswc-split-panel', 'iswc-progress-bar', 'iswc-empty-state'].every((t) => !!customElements.get(t)),
              grid: !!customElements.get('iswc-data-grid'),
              splits: document.querySelectorAll('iswc-split-panel').length,
              banner: !(document.getElementById('banner')?.hidden ?? true),
              burbujas: document.querySelectorAll('#chat-admin iswc-stream-bubble').length,
              errores: document.getElementById('errores-n')?.textContent ?? '',
              ancho: document.documentElement.scrollWidth,
              titulo: document.title,
              filasGrid,
              filasRespaldo: document.querySelectorAll('#errores-respaldo tr').length,
              barra: document.getElementById('vig-barra')?.getAttribute('value') ?? '',
            };
          });
          const dump = etiqueta + ' ' + JSON.stringify(info);
          aserto(info.definidos, dump + ' componentes iswc sin definir');
          aserto(info.splits === 3, dump + ' split panels');
          aserto(info.titulo.includes('Administrador de Demo API'), dump + ' título no sustituido');
          if (caso.nombre === 'ok') aserto(!info.banner && info.burbujas >= 2 && info.errores === '14' && info.grid && info.filasGrid === 14 && info.barra !== '0', dump);
          if (caso.gridCaido) aserto(!info.grid && info.filasRespaldo === 15 && !info.banner, dump);
          if (caso.nombre === 'error' || caso.nombre === 'sin-sesion') aserto(info.banner, dump + ' debía mostrar el banner');
          if (caso.nombre === 'vacio') aserto(!info.banner && info.burbujas === 0 && info.errores === '0', dump);
          aserto(info.ancho <= ancho + 2, dump + ' desborde horizontal');
          aserto(failures.length === 0, etiqueta + ' ' + failures.join(' | '));
          await pagina.screenshot({ path: new URL(`admin-agentes-${caso.nombre}-${ancho}.png`, salida).pathname.replace(/^\/([A-Za-z]:)/, '$1') });
          await pagina.close();
        }
      }
    } finally {
      await navegador.close();
      await servidor.shutdown();
    }
}, 300_000);

export default definirPruebas(casos.map((c) => ({ nombre: c.nombre, categoria: 'what' as const, timeoutMs: c.timeoutMs, correr: async () => { await c.correr(); } })));
