// @contexto INDICE.md · agents/skills/README.md
// optimizacion.test.ts — los MECANISMOS DE OPTIMIZACIÓN del kit base, aplicados por la LIB (plugin `iswc-ui-kit`).
//
// El kit (`iswc-base`) define los mecanismos de carga y de render (carga perezosa por tag y por vista, chunks
// `.min.mjs`, `?v=` con hash de contenido, precarga del cierre, hojas adoptadas, render reactivo sin repintar y el
// CONTRATO de rendimiento). Esta prueba comprueba, sobre lo publicado, que la LIB los aplica: no reimplementa
// ninguno y cumple el contrato del kit.
//
//   W-OPT-01  la LIB se construye con el conversor del kit (pineado por SHA de 40 hex), no con el suyo.
//   W-OPT-02  el contrato de rendimiento del kit se cumple en lo publicado (0 incumplimientos).
//   W-OPT-03  toda referencia al kit es por CDN con SHA de 40 hex (nada mutable: ni `@main`, ni `@latest`).
//   W-OPT-04  cada página de la LIB lleva el bloque del kit y su cierre va precargado desde `boot.js` (sin cascadas).
//   W-OPT-05  una sola implementación: la LIB no tiene copia local de los helpers del kit.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { resumenContrato, verificarContratoRendimiento } from '@jeff-aporta/iswc-base/build/contrato-rendimiento.ts';
import { leerPrecarga } from '@jeff-aporta/iswc-base/build/precarga-boot.ts';
import { APP_TAGS } from '../../../src/js/kit-tags.ts';

const RAIZ = Deno.cwd();

/** Los ficheros del repo que se pueden leer como texto (para buscar imports y URLs). */
function ficheros(base: string, fuera = new Set(['node_modules', 'dist', 'vendor', '.git', '.tmp', '.tmp-scss'])): string[] {
  const out: string[] = [];
  const visitar = (dir: string): void => {
    let entradas: Deno.DirEntry[] = [];
    try {
      entradas = [...Deno.readDirSync(dir)];
    } catch {
      return;
    }
    for (const e of entradas) {
      if (fuera.has(e.name)) continue;
      const ruta = join(dir, e.name);
      if (e.isDirectory) visitar(ruta);
      else out.push(ruta);
    }
  };
  visitar(base);
  return out;
}

/**
 * Los HTML de la LIB (la demo y las vistas). El `index.html` de la raiz NO es una pagina: redirige a la demo.
 */
function paginas(): string[] {
  const out = ['view/demo/index.html'];
  const carpeta = join(RAIZ, 'view');
  if (!existsSync(carpeta)) return out;
  for (const e of readdirSync(carpeta, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const html = join('view', e.name, 'index.html');
    if (existsSync(join(RAIZ, html))) out.push(html);
  }
  return out;
}

export default definirPruebas([
  {
    nombre: 'W-OPT-01 la LIB se construye con el conversor del kit (pineado por SHA de 40 hex)',
    categoria: 'what',
    correr({ expect }) {
      const build = readFileSync(join(RAIZ, 'src', 'utils', 'build.ts'), 'utf8');
      const sha = build.match(/is-webcomponents@([0-9a-f]{40})/);
      expect('el build usa el conversor del kit', build.includes('construir-app.ts'), 'no llama a construirApp del kit');
      expect('el pin del kit es un SHA de 40 hex', sha != null, `no hay SHA de 40 hex en src/utils/build.ts`);
    },
  },
  {
    nombre: 'W-OPT-02 el contrato de rendimiento del kit se cumple en lo publicado',
    categoria: 'what',
    async correr({ expect, saltar }) {
      if (!existsSync(join(RAIZ, 'dist', 'cdn'))) {
        saltar('la LIB no está construida (deno task build)');
        return;
      }
      const fallos = await verificarContratoRendimiento({
        raiz: RAIZ,
        salida: 'dist/cdn',
        prefijo: 'iswu',
        plugin: true,
        mutable: true,
        html: paginas(),
      });
      expect('el contrato de rendimiento se cumple', fallos.length === 0, resumenContrato(fallos));
    },
  },
  {
    nombre: 'W-OPT-03 toda referencia al kit es por CDN con SHA de 40 hex (nada mutable)',
    categoria: 'what',
    correr({ expect }) {
      const mutable: string[] = [];
      // Solo lo que se publica (el codigo y las paginas): las herramientas del repo llevan la URL en plantillas.
      const raices = ['src', 'view'];
      const sueltas = ['deno.json', 'index.html'];
      const rutas = [...raices.flatMap((r) => ficheros(join(RAIZ, r))), ...sueltas.map((r) => join(RAIZ, r))];
      for (const ruta of rutas) {
        if (!/\.(ts|mjs|js|json|html)$/.test(ruta)) continue;
        const texto = readFileSync(ruta, 'utf8');
        for (const m of texto.matchAll(/is-webcomponents@([^/"'\s)]+)/g)) {
          const pin = m[1]!;
          if (/^[0-9a-f]{40}$/.test(pin)) continue;
          if (pin.includes('$')) continue;
          mutable.push(`${ruta}: ${pin}`);
        }
      }
      expect('no hay ninguna referencia mutable al kit', mutable.length === 0, mutable.slice(0, 5).join(' | '));
    },
  },
  {
    nombre: 'W-OPT-04 cada página de la LIB lleva el bloque de precarga del kit (el cierre, sin cascadas)',
    categoria: 'what',
    correr({ expect }) {
      const sinMarcas: string[] = [];
      const sinPrecarga: string[] = [];
      // El cierre de cada página vive en `boot.js`, no en su HTML.
      const preload = leerPrecarga(readFileSync(join(RAIZ, 'dist', 'cdn', 'boot.js'), 'utf8'));
      for (const html of paginas()) {
        const texto = readFileSync(join(RAIZ, html), 'utf8');
        if (!texto.includes('<template data-iswc="precarga:inicio"></template>')) {
          sinMarcas.push(html);
          continue;
        }
        if (!/<script src="[^"]*dist\/cdn\/boot\.js/.test(texto) || !preload[html.replaceAll('\\', '/')]?.modulos.length) sinPrecarga.push(html);
      }
      expect('ninguna página se queda sin el bloque de precarga', sinMarcas.length === 0, sinMarcas.slice(0, 5).join(' | '));
      expect('ninguna página se queda sin precargar el cierre', sinPrecarga.length === 0, sinPrecarga.slice(0, 5).join(' | '));
    },
  },
  {
    nombre: 'W-OPT-05 una sola implementación: la LIB no tiene copia local de los helpers del kit',
    categoria: 'what',
    correr({ expect }) {
      // Los helpers del kit (loader, molde reactivo, plantilla, caché de respuestas) se importan por CDN: una copia
      // local sería una segunda implementación del mismo mecanismo.
      const copias = ['response-cache.ts', 'plantilla.ts', 'iswc-reactive.ts', 'loader.ts', 'iswc-element.ts'];
      const encontradas: string[] = [];
      for (const nombre of copias) {
        for (const ruta of ficheros(join(RAIZ, 'src'))) {
          if (ruta.endsWith(join('base', nombre)) || ruta.endsWith(join('utils', nombre))) encontradas.push(ruta);
        }
      }
      expect('no hay copias locales de los helpers del kit', encontradas.length === 0, encontradas.join(' | '));
      // Y el registro de tags: cada tag público de la LIB tiene su módulo publicado.
      const manifiesto = join(RAIZ, 'dist', 'cdn', 'plugin.json');
      if (!existsSync(manifiesto)) return;
      const publicado = JSON.parse(readFileSync(manifiesto, 'utf8')) as { tags?: Record<string, string> };
      const sinModulo = APP_TAGS.filter((tag) => !publicado.tags?.[tag]);
      expect('todo tag público tiene su módulo publicado', sinModulo.length === 0, sinModulo.slice(0, 5).join(' | '));
    },
  },
]);
