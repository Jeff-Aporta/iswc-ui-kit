// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
import { mockAdminJson } from './mock-admin.mjs';
const q = new URLSearchParams(location.search);
const escenario = q.get('escenario') ?? 'ok';
const vars = {
  app_id: q.get('app_id') ?? 'demo-api',
  app_nombre: q.get('app_nombre') ?? 'Demo API <test & "demo">',
  api_base: 'https://api.demo.invalid',
  titulo: q.get('titulo') ?? 'Administrador de Demo API',
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const plantilla = await (await fetch('../admin-agentes.template.html')).text();
let html = plantilla.replace(/\{\{\s*([a-z_]+)\s*\}\}/g, (m, n) => (n in vars ? esc(vars[n]) : m));
// Mock del EP: se inyecta en la página renderizada (solo en la demo; el template no sabe de mocks).
const mockJs = `(${function (cfg) {
  const real = globalThis.fetch.bind(globalThis);
  globalThis.fetch = async (url, init) => {
    const u = String(url);
    if (!u.startsWith(cfg.base + '/admin.json')) return real(url, init);
    const auth = new Headers(init && init.headers).get('Authorization');
    const json = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json' } });
    if (cfg.escenario === 'error') throw new TypeError('Failed to fetch');
    if (cfg.escenario === 'sin-sesion' || !auth) return json({ error: 'no autorizado' }, 401);
    return json(cfg.datos(), 200);
  };
}})(${JSON.stringify({ base: vars.api_base, escenario })})`;
// El generador de datos vive en el padre: se evalúa allí (horas siempre relativas a "ahora").
const datos = JSON.stringify(mockAdminJson(vars.app_id, vars.app_nombre, escenario));
const mockFinal = mockJs.replace('cfg.datos()', () => 'JSON.parse(' + JSON.stringify(datos) + ')');
html = html.replace('<head>', () => '<head><script>' + mockFinal + '<\/script>');
// Si no hay JWT, la vista recibe 401: la demo siembra uno de mentira salvo en "sin-sesion".
if (escenario !== 'sin-sesion') html = html.replace('<head>', () => "<head><script>try{sessionStorage.setItem('iswc:sesion',JSON.stringify({token:'demo.jwt.token',usuario:'demo'}))}catch{}<\/script>");
document.getElementById('vista').srcdoc = html;
