// @contexto INDICE.md · agents/skills/README.md
/**
 * espejo-cdn.ts — el espejo local del CDN para las pruebas e2e.
 *
 * Las páginas del kit se sirven con el pin del CDN (jsDelivr). Cuando la máquina NO tiene red
 * (o el CDN no responde), el servidor de pruebas sirve el MISMO contenido desde el repo local del
 * kit: se extrae el `dist/cdn` del SHA pineado (el contenido de un SHA es inmutable) y se contesta a
 * las peticiones del CDN con esos ficheros. La prueba sigue siendo la misma: solo cambia de dónde
 * sale el byte.
 *
 *   - Kit: repo local de `Jeff-Aporta/is-webcomponents` (los SHA que usa la app: el pin de `deno.json`
 *     y los que aparecen en sus paginas) y los plugins que el propio kit registra.
 *   - DER: repo local de `Jeff-Aporta/DER` (el motor de navegador, el SHA de su import map).
 *
 * El HTML se reescribe en vuelo: las URLs del CDN pasan a ser locales (`/cdn-mirror/...`), de modo
 * que ni el import map ni los `import` del navegador salen a internet.
 *
 * Rutas: `ISWC_KIT_REPO` y `ISWC_DER_REPO` mandan sobre las rutas por defecto.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { serveDir } from '@std/http/file-server';

const RAIZ = Deno.cwd();

/** La URL del motor de DER (el del import map). */
export const URL_DER = 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/DER@7f340386ca8403af57b48c5a9724cfc3f61a5b4f/src/02-controllers/navegador/navegador.js';
/** El prefijo local que sustituye al CDN en el HTML. */
export const PREFIJO_MIRROR = '/cdn-mirror/';

const CANDIDATOS_KIT = [
  Deno.env.get('ISWC_KIT_REPO') ?? '',
  join(RAIZ, '..', 'is-webcomponents'),
  '/root/work/transversales/iswc-full/base/is-webcomponents',
  '/root/work/transversales/iswc-base',
];

/** Los repos locales del ecosistema (los plugins del kit, aunque se hayan renombrado). */
const REPOS_LOCALES = [
  '/root/work/transversales/iswc-full/base/iswc-ui-kit',
  '/root/work/transversales/iswc-full/base/iswc-data-kit',
  '/root/work/transversales/iswc-full/base/iswc-docs-kit',
  '/root/work/transversales/iswc-full/base/is-webcomponents',
];

const CANDIDATOS_DER = [
  Deno.env.get('ISWC_DER_REPO') ?? '',
  '/root/work/transversales/der',
  join(RAIZ, '..', 'DER'),
];

/** Un repo local que tiene ese SHA. */
function repoConSha(candidatos: string[], sha: string): string | null {
  for (const c of candidatos) {
    if (!c || !existsSync(join(c, '.git'))) continue;
    const code = new Deno.Command('git', { args: ['-C', c, 'cat-file', '-e', `${sha}^{commit}`], stdout: 'null', stderr: 'null' }).outputSync();
    if (code.success) return c;
  }
  return null;
}

/** Los SHA del kit que usa la app (el pin de `deno.json` y los que salen en sus paginas). */
function shasDeLaApp(): string[] {
  const shas = new Set<string>();
  const deno = JSON.parse(readFileSync(join(RAIZ, 'deno.json'), 'utf8')) as { imports?: Record<string, string> };
  const pin = deno.imports?.['@jeff-aporta/iswc-base/'] ?? '';
  const delPin = pin.match(/is-webcomponents@([0-9a-f]{40})/);
  if (delPin?.[1]) shas.add(delPin[1]);
  const carpetas = ['view', 'views', 'src'];
  const visitar = (dir: string): void => {
    if (!existsSync(dir)) return;
    for (const entrada of readdirSync(dir, { withFileTypes: true })) {
      if (entrada.name === 'node_modules' || entrada.name.startsWith('.')) continue;
      const ruta = join(dir, entrada.name);
      if (entrada.isDirectory()) {
        visitar(ruta);
        continue;
      }
      if (!/\.(html|ts|mjs|js|json)$/.test(entrada.name)) continue;
      let texto = '';
      try {
        texto = readFileSync(ruta, 'utf8');
      } catch {
        continue;
      }
      for (const m of texto.matchAll(/is-webcomponents@([0-9a-f]{40})/g)) if (m[1]) shas.add(m[1]);
    }
  };
  for (const c of carpetas) visitar(join(RAIZ, c));
  return [...shas];
}

export type Espejo = { dir: string; bases: { owner: string; repo: string; sha: string; dir: string }[] };

/** Prepara el espejo (o `null` si esta maquina no tiene los repos locales). */
export async function prepararEspejo(): Promise<Espejo | null> {
  const dir = join(RAIZ, '.tmp', 'espejo-cdn');
  const shas = shasDeLaApp();
  const kitRepo = repoConSha(CANDIDATOS_KIT, shas[0] ?? '');
  const derRepo = repoConSha(CANDIDATOS_DER, '7f340386ca8403af57b48c5a9724cfc3f61a5b4f');
  if (!kitRepo || !derRepo) return null;
  Deno.mkdirSync(join(dir, 'tmp'), { recursive: true });
  const extraer = async (repo: string, sha: string, prefijo: string, rutas: string[]): Promise<string | null> => {
    const destino = join(dir, prefijo);
    if (!existsSync(join(destino, 'dist', 'cdn'))) {
      const tar = join(dir, 'tmp', `${prefijo}.tar`);
      const archivar = await new Deno.Command('git', {
        args: ['-C', repo, 'archive', '--format=tar', `--prefix=${prefijo}/`, sha, ...rutas],
        stdout: 'piped',
        stderr: 'piped',
      }).output();
      if (!archivar.success) return null;
      Deno.writeFileSync(tar, archivar.stdout);
      // El `tar` de Git (el que va en el PATH de Windows) lee `C:\...` como MAQUINA:ruta y falla
      // ("Cannot connect to C: resolve failed"): con `--force-local` la ruta es local. En los sistemas
      // con el `tar` del sistema (sin esa opción) se usa el segundo intento, que es el de siempre.
      let extract = await new Deno.Command('tar', { args: ['--force-local', '-xf', tar, '-C', dir] }).output();
      if (!extract.success) extract = await new Deno.Command('tar', { args: ['-xf', tar, '-C', dir] }).output();
      if (!extract.success) return null;
    }
    if (!existsSync(join(destino, 'dist', 'cdn'))) return null;
    return destino;
  };
  // Los SHA del kit: los de la app y los que traen los plugins (cada plugin tiene su pin del kit).
  const shasKit = new Set(shas);
  const plugins: { owner: string; repo: string; sha: string }[] = [];
  const bases: { owner: string; repo: string; sha: string; dir: string }[] = [];
  // Cada vuelta saca: los plugins del registro de un kit ya servido y sus pins del kit.
  for (let vuelta = 0; vuelta < 4; vuelta++) {
    for (const sha of [...shasKit]) {
      if (!repoConSha(CANDIDATOS_KIT, sha)) continue;
      // Todo lo publicado: los demos piden tambien `dist/scripts` y `dist/assets`.
      const destino = await extraer(kitRepo, sha, `kit-dist-${sha}`, ['dist']);
      if (!destino) continue;
      if (!bases.some((b) => b.repo === 'is-webcomponents' && b.sha === sha)) {
        bases.push({ owner: 'Jeff-Aporta', repo: 'is-webcomponents', sha, dir: destino });
      }
      const manifiesto = join(destino, 'dist', 'cdn', 'plugin.json');
      if (existsSync(manifiesto)) {
        try {
          const kit = (JSON.parse(await Deno.readTextFile(manifiesto)) as { kit?: { sha?: string } }).kit;
          if (kit?.sha) shasKit.add(kit.sha);
        } catch {
          /* el manifiesto no se lee: se sigue */
        }
      }
      const registro = join(destino, 'dist', 'cdn', 'plugins.json');
      if (!existsSync(registro)) continue;
      let delRegistro: { repo: string; sha: string }[] = [];
      try {
        delRegistro = (JSON.parse(readFileSync(registro, 'utf8')) as { plugins?: { repo: string; sha: string }[] }).plugins ?? [];
      } catch {
        delRegistro = [];
      }
      for (const plugin of delRegistro) {
        const partes = plugin.repo.split('/');
        const owner = partes[0] ?? 'Jeff-Aporta';
        const nombre = partes[1] ?? plugin.repo;
        if (plugins.some((p) => p.repo === nombre && p.sha === plugin.sha)) continue;
        // El plugin puede haberse RENOMBRADO (iswc-ui → iswc-ui-kit): se busca el SHA en los repos
        // locales del ecosistema y se sirve con el nombre que pide la URL (el del registro).
        const local = REPOS_LOCALES.find((r) => repoConSha([r], plugin.sha));
        if (!local) continue;
        const destinoPlugin = await extraer(local, plugin.sha, `plugin-${nombre}-${plugin.sha}`, ['dist/cdn']);
        if (!destinoPlugin) continue;
        plugins.push({ owner, repo: nombre, sha: plugin.sha });
        bases.push({ owner, repo: nombre, sha: plugin.sha, dir: destinoPlugin });
        // El plugin trae su propio pin del kit (`plugin.json` → `kit.sha`): tambien hay que servirlo.
        const manifiestoPlugin = join(destinoPlugin, 'dist', 'cdn', 'plugin.json');
        if (existsSync(manifiestoPlugin)) {
          try {
            const kit = (JSON.parse(await Deno.readTextFile(manifiestoPlugin)) as { kit?: { sha?: string } }).kit;
            if (kit?.sha) shasKit.add(kit.sha);
          } catch {
            /* el manifiesto no se lee: se sigue */
          }
        }
      }
    }
  }
  if (!bases.length) return null;
  // El motor de DER (el que usa el navegador): su modulo publico vive en `src/`.
  const derRepoDestino = join(dir, 'DER');
  const ficheroDer = join(derRepoDestino, 'src', '02-controllers', 'navegador', 'navegador.js');
  if (!existsSync(ficheroDer)) {
    const archivo = await new Deno.Command('git', {
      args: ['-C', derRepo, 'show', '7f340386ca8403af57b48c5a9724cfc3f61a5b4f:src/02-controllers/navegador/navegador.js'],
      stdout: 'piped',
      stderr: 'piped',
    }).output();
    if (!archivo.success) return null;
    Deno.mkdirSync(join(derRepoDestino, 'src', '02-controllers', 'navegador'), { recursive: true });
    Deno.writeFileSync(ficheroDer, archivo.stdout);
  }
  bases.push({ owner: 'Jeff-Aporta', repo: 'DER', sha: '7f340386ca8403af57b48c5a9724cfc3f61a5b4f', dir: derRepoDestino });
  return { dir, bases };
}

/** El fichero local que responde a esa ruta del espejo (`/cdn-mirror/<owner>/<repo>@<sha>/…`). */
export function ficheroDelEspejo(espejo: Espejo, ruta: string): string | null {
  if (!ruta.startsWith(PREFIJO_MIRROR)) return null;
  // El sello `?v=` no forma parte del fichero.
  const sinConsulta = ruta.split('?')[0] ?? ruta;
  const resto = sinConsulta.slice(PREFIJO_MIRROR.length);
  if (!resto || resto.includes('..')) return null;
  for (const base of espejo.bases) {
    const prefijo = `${base.owner}/${base.repo}@${base.sha}/`;
    if (!resto.startsWith(prefijo)) continue;
    const dentro = resto.slice(prefijo.length);
    const fichero = join(base.dir, dentro);
    if (existsSync(fichero) && statSync(fichero).isFile()) return fichero;
  }
  return null;
}

/** Un fichero de texto (el HTML, el JSON y el JS: todos pueden llevar URLs del CDN). */
export function esTexto(fichero: string): boolean {
  return /\.(html|json|mjs|js|css)$/.test(fichero);
}

/** El tipo de contenido de un fichero. */
export function tipoDe(fichero: string): string {
  if (fichero.endsWith('.css')) return 'text/css';
  if (fichero.endsWith('.json')) return 'application/json';
  if (fichero.endsWith('.html')) return 'text/html';
  if (fichero.endsWith('.svg')) return 'image/svg+xml';
  return 'text/javascript';
}

/** El HTML con las URLs del CDN apuntando al espejo local. */
export function reescribirCdn(html: string): string {
  return html.replace(
    /https:\/\/cdn\.jsdelivr\.net\/gh\/([^/"']+)\/([^@"'/]+)@([0-9a-f]{40})\//g,
    (_todo, owner: string, repo: string, sha: string) => `${PREFIJO_MIRROR}${owner}/${repo}@${sha}/`,
  );
}

/**
 * Enruta en el navegador las peticiones del CDN al espejo local (jsDelivr y githack): el loader del
 * kit construye las URLs de los plugins en tiempo de ejecucion, asi que reescribir el HTML no basta.
 */
export async function enrutarCdn(pagina: { route: (patron: string, manejador: (ruta: any) => Promise<void>) => Promise<void> }, espejo: Espejo, base: string): Promise<void> {
  await pagina.route('**/*', async (ruta: any) => {
    const url = ruta.request().url();
    const jsdelivr = url.match(/^https:\/\/cdn\.jsdelivr\.net\/gh\/([^/]+)\/([^@/]+)@([0-9a-f]{40})\/(.*)$/);
    const githack = url.match(/^https:\/\/raw\.githack\.com\/([^/]+)\/([^/]+)\/([0-9a-f]{40})\/(.*)$/);
    const encaja = jsdelivr ?? githack;
    if (!encaja) {
      await ruta.continue();
      return;
    }
    const local = ficheroDelEspejo(espejo, `${PREFIJO_MIRROR}${encaja[1]}/${encaja[2]}@${encaja[3]}/${encaja[4]}`);
    if (Deno.env.get('ESPEJO_DEBUG')) console.log(`[espejo] ${encaja[2]}@${encaja[3].slice(0, 8)} ${encaja[4].slice(0, 60)} -> ${local ? 'espejo' : 'red'}`);
    if (!local) {
      await ruta.continue();
      return;
    }
    await ruta.fulfill({
      status: 200,
      contentType: tipoDe(local),
      headers: { 'access-control-allow-origin': '*' },
      body: new TextDecoder().decode(await Deno.readFile(local)),
    });
  });
}

/**
 * El servidor de las pruebas: el HTML se reescribe (el CDN pasa al espejo local) y el espejo se sirve
 * como fichero estatico. Sin espejo (esta maquina no tiene el repo del kit) el HTML sale tal cual.
 */
export function servirParaLasPruebas(espejo: Espejo | null, raiz: string): (req: Request) => Response | Promise<Response> {
  // La raiz llega como `URL.pathname`: en Windows eso es "/D:/ruta", que no existe tal cual
  // (la barra inicial convierte la unidad en una carpeta). Sin esta correccion, `serveDir` responde
  // 500 a todo y la vista se queda en blanco sin que se vea el motivo.
  const raizReal = decodeURIComponent(raiz).replace(/^\/(?=[A-Za-z]:)/, '');
  return async (req: Request): Promise<Response> => {
    const url = new URL(req.url);
    if (espejo) {
      const local = ficheroDelEspejo(espejo, url.pathname);
      if (local) {
        const cabeceras = { 'content-type': tipoDe(local), 'access-control-allow-origin': '*' };
        if (esTexto(local)) {
          const texto = reescribirCdn(await Deno.readTextFile(local));
          return new Response(texto, { headers: cabeceras });
        }
        return new Response(await Deno.readFile(local), { headers: cabeceras });
      }
    }
    if (espejo) {
      // Todo fichero de texto de la app (el HTML y los modulos construidos) lleva URLs del CDN:
      // se reescriben al espejo local (si no, el navegador sale a internet).
      try {
        // Una carpeta es su `index.html`: sin esto saldria sin reescribir y la pagina cargaria dos nucleos.
        const archivo = join(raizReal, decodeURIComponent(url.pathname), url.pathname.endsWith('/') ? 'index.html' : '');
        if (existsSync(archivo) && /\.(html|mjs|js|css|json)$/.test(archivo)) {
          const texto = reescribirCdn(await Deno.readTextFile(archivo));
          const cabeceras = { 'content-type': tipoDe(archivo), 'access-control-allow-origin': '*' };
          return new Response(texto, { headers: cabeceras });
        }
      } catch {
        /* se sirve con serveDir */
      }
    }
    return serveDir(req, { fsRoot: raizReal, quiet: true });
  };
}
