// @contexto INDICE.md · agents/skills/README.md
// imports-publicados.test.ts — el dist de la LIB solo puede pedir al kit rutas que el kit PUBLICA.
//
//   W-IMP-01  toda ruta del kit que pide el dist de la LIB existe en el kit pineado (si no, el CDN responde 404
//             y el modulo no carga: pasó con styles/palette-build.js y styles/palette-registry.js, que rompian
//             <iswc-palette-selector>).
//
// Lo comprueba el GUARDIAN DEL KIT (verificar-imports-publicados.ts), que vive en el propio kit y se ejecuta
// contra el dist de la LIB. Sin red no se puede comprobar: la prueba se SALTA (no se da por buena en falso).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../src/vendor/iswc-base/tools/pruebas.ts';

const Root = Deno.cwd();

/** La base del kit en el CDN (el pin de `deno.json`): `https://cdn.jsdelivr.net/gh/<repo>@<sha>/dist/cdn/`. */
function baseKit(): string {
  const cfg = JSON.parse(Deno.readTextFileSync(join(Root, 'deno.json'), 'utf8')) as { imports?: Record<string, string> };
  return cfg.imports?.['@jeff-aporta/iswc-base/'] ?? '';
}

/** El guardian del kit en el pin: revisa el dist de un consumidor y dice qué rutas no existen. */
function guardian(): string {
  return `${baseKit()}build/verificar-imports-publicados.ts`;
}

/** Corre el guardian del kit contra el dist de la LIB. `null` si no se puede (sin red o sin guardian). */
async function revisar(): Promise<{ rotas: string[]; detalle: string } | null> {
  const url = guardian();
  if (!url) return { rotas: ['la LIB no declara el alias @jeff-aporta/iswc-base/ en deno.json'], detalle: 'sin alias' };
  let health: Response;
  try {
    health = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(20_000) });
  } catch {
    return null;
  }
  if (!health.ok) return { rotas: [`el kit no publica el guardian ${url}`], detalle: `guardian ${health.status}` };
  const proceso = new Deno.Command(Deno.execPath(), {
    args: ['run', '-A', '--no-check', url, '--dist=dist/cdn', '--deno=deno.json'],
    cwd: Root,
    stdout: 'piped',
    stderr: 'piped',
  });
  const salida = await proceso.output();
  const texto = new TextDecoder().decode(salida.stdout);
  const rotas = texto.split('\n').filter((l) => l.trim().startsWith('ROTA ')).map((l) => l.trim());
  if (salida.code !== 0 && !rotas.length) {
    return { rotas: [`el guardian no pudo revisar el dist (codigo ${salida.code})`], detalle: new TextDecoder().decode(salida.stderr).slice(0, 300) };
  }
  return { rotas, detalle: texto.trim() };
}

export default definirPruebas([
  {
    nombre: 'imports W-IMP-01 el dist de la LIB solo pide rutas que el kit publica',
    categoria: 'what',
    async correr({ expect, saltar }) {
      if (!existsSync(join(Root, 'dist', 'cdn'))) {
        expect('el dist de la LIB existe', false, 'dist/cdn no esta: corre `deno task build`');
        return;
      }
      const informe = await revisar();
      if (!informe) {
        saltar('sin red: no se puede comprobar el guardian del kit');
        return;
      }
      expect('ninguna ruta rota del kit', informe.rotas.length === 0, informe.rotas.join(' | '));
    },
  },
]);
