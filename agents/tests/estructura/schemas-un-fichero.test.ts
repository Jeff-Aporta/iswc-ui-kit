// @contexto INDICE.md · agents/skills/README.md
// schemas-un-fichero.test.ts — los tipos y los schemas de un modulo viven en UN solo fichero
// `schemas.ts`, al lado del modulo que los usa (decision del autor, 11-dic-2026).
//
//   W-SCHEMA-01  no queda ninguna carpeta `schemas/` en el repo
//   W-SCHEMA-02  nadie importa un fichero de la carpeta `schemas/` (la ruta vieja `…/schemas.ts`)
//   W-SCHEMA-03  cada grupo de modulos tiene su `schemas.ts` junto a los modulos
//   W-SCHEMA-04  los tipos del repo se declaran con `type` (nunca `interface`)
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';

const RAIZ = Deno.cwd();

/** Las carpetas que no se miran (el build, las dependencias y el historial). */
const IGNORADAS = new Set(['node_modules', 'dist', 'vendor', '.git', '.tmp', '.tmp-scss']);

/** Los grupos de modulos que tienen un `schemas.ts` (uno por carpeta que tenia `schemas/`). */
const GRUPOS = [
  'src/js/components/iswm/files',
  'src/js/components/iswm/media',
  'src/js/components/iswu/actions',
  'src/js/components/iswu/code',
  'src/js/components/iswu/feedback',
  'src/js/components/iswu/forms',
  'src/js/components/iswu/layout',
  'src/js/components/iswu/navigation',
  'src/js/components/iswu/overlays',
  'src/js/consts',
];

/** Recorre el repo y devuelve las carpetas que se llaman `schemas`. */
const carpetasSchemas = (base: string): string[] => {
  const encontradas: string[] = [];
  const visitar = (dir: string) => {
    let entradas: string[] = [];
    try {
      entradas = [...Deno.readDirSync(dir).map((e) => e.name)];
    } catch {
      return;
    }
    for (const nombre of entradas) {
      if (IGNORADAS.has(nombre)) continue;
      const ruta = join(dir, nombre);
      let esDir = false;
      try {
        esDir = Deno.statSync(ruta).isDirectory;
      } catch {
        continue;
      }
      if (!esDir) continue;
      if (nombre === 'schemas') encontradas.push(ruta);
      else visitar(ruta);
    }
  };
  visitar(base);
  return encontradas;
};

/** Los ficheros del repo que se pueden leer como texto (para buscar imports). */
const ficherosTexto = (base: string): string[] => {
  const encontrados: string[] = [];
  const visitar = (dir: string) => {
    let entradas: Deno.DirEntry[] = [];
    try {
      entradas = [...Deno.readDirSync(dir)];
    } catch {
      return;
    }
    for (const entrada of entradas) {
      if (IGNORADAS.has(entrada.name)) continue;
      const ruta = join(dir, entrada.name);
      if (entrada.isDirectory) visitar(ruta);
      else if (/\.(ts|tsx|mjs|js|md|html)$/.test(entrada.name)) encontrados.push(ruta);
    }
  };
  visitar(base);
  return encontrados;
};

export default definirPruebas([
  {
    nombre: 'W-SCHEMA-01 no queda ninguna carpeta schemas/ en el repo',
    categoria: 'what',
    correr({ expect }) {
      const carpetas = carpetasSchemas(RAIZ);
      expect('ninguna carpeta schemas/', carpetas.length === 0, `siguen estas carpetas: ${carpetas.join(', ')}`);
    },
  },
  {
    nombre: 'W-SCHEMA-02 nadie importa un fichero de schemas/ (la ruta vieja)',
    categoria: 'what',
    correr({ expect }) {
      const patron = /["'](\.[^"']*)\/schemas\/[\w.-]+\.schemas\.(ts|js|mjs)["']/;
      const culpables: string[] = [];
      for (const fichero of ficherosTexto(RAIZ)) {
        const texto = readFileSync(fichero, 'utf8');
        if (patron.test(texto)) culpables.push(fichero.slice(RAIZ.length + 1));
      }
      expect('ninguna importacion por la ruta vieja', culpables.length === 0, `piden la ruta vieja: ${culpables.join(', ')}`);
    },
  },
  {
    nombre: 'W-SCHEMA-03 cada grupo de modulos tiene su schemas.ts',
    categoria: 'what',
    correr({ expect }) {
      for (const grupo of GRUPOS) {
        const destino = join(RAIZ, grupo, 'schemas.ts');
        expect(`el grupo ${grupo} tiene su schemas.ts`, existsSync(destino), `falta ${grupo}/schemas.ts`);
      }
    },
  },
  {
    nombre: 'W-SCHEMA-04 los schemas.ts declaran los tipos con type (nunca interface)',
    categoria: 'what',
    correr({ expect }) {
      const culpables: string[] = [];
      for (const grupo of GRUPOS) {
        const destino = join(RAIZ, grupo, 'schemas.ts');
        if (!existsSync(destino)) continue;
        const texto = readFileSync(destino, 'utf8');
        if (/^\s*(export\s+)?interface\s+[A-Za-z_$]/m.test(texto)) culpables.push(`${grupo}/schemas.ts`);
      }
      expect('ninguna interface en los schemas.ts', culpables.length === 0, `siguen con interface: ${culpables.join(', ')}`);
    },
  },
]);
