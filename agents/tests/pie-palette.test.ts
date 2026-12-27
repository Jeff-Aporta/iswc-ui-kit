// @contexto INDICE.md · agents/skills/README.md
// pie-palette.test.ts — el pie de la paleta y el modo en TODAS las páginas de la LIB.
//
//   W-PIE-01  el pie es la MISMA etiqueta, una vez, en todas las páginas (lo pone el build)
//   W-PIE-02  el pie trae los dos controles del KIT (el selector de paleta y el interruptor de modo)
//              y no rehace su propio `<select>`/`<button>`
//   W-PIE-03  el pie se pinta con tokens `--iswc-*` y sin `px` (su hoja: `src/styles/pie.scss`)
//   W-PIE-04  los tags del pie están en el registro de la LIB (`APP_TAGS`), así que hacen upgrade
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../src/vendor/iswc-base/tools/pruebas.ts';

const RAIZ = Deno.cwd();

/** Las carpetas donde viven las páginas de la LIB. */
const CARPETAS = ['view'];

/** Todas las páginas HTML de la LIB (rutas relativas al repo). */
function paginas(): string[] {
  const salida: string[] = [];
  const visitar = (dir: string) => {
    let entradas: Deno.DirEntry[] = [];
    try {
      entradas = [...Deno.readDirSync(dir)];
    } catch {
      return;
    }
    for (const entrada of entradas) {
      const ruta = join(dir, entrada.name);
      if (entrada.isDirectory) visitar(ruta);
      else if (entrada.name.endsWith('.html')) salida.push(ruta.slice(RAIZ.length + 1));
    }
  };
  for (const carpeta of CARPETAS) {
    const base = join(RAIZ, carpeta);
    if (existsSync(base)) visitar(base);
  }
  return salida.sort();
}

/** La etiqueta del pie de una página; `null` si no está o está más de una vez. */
function footer(html: string): string | null {
  const found = html.match(/<iswu-page-footer[^>]*>[\s\S]*?<\/iswu-page-footer>/g) ?? [];
  return found.length === 1 ? found[0]! : null;
}

/** Lo que pinta la etiqueta: el módulo que la define. */
const FOOTER_MODULE = readFileSync(join(RAIZ, 'src/js/base/pie.ts'), 'utf8');

export default definirPruebas([
  {
    nombre: 'W-PIE-01 el pie es el mismo markup en todas las paginas',
    categoria: 'what',
    correr({ expect }) {
      const distintos: string[] = [];
      let primero: string | null = null;
      for (const pagina of paginas()) {
        const bloque = footer(readFileSync(join(RAIZ, pagina), 'utf8'));
        if (!bloque) {
          distintos.push(`${pagina} (sin pie)`);
          continue;
        }
        if (primero === null) primero = bloque;
        else if (bloque !== primero) distintos.push(pagina);
      }
      expect('el pie es identico en todas las paginas', distintos.length === 0, `difieren: ${distintos.join(', ')}`);
    },
  },
  {
    nombre: 'W-PIE-02 el pie trae los dos controles del kit y no rehace los suyos',
    categoria: 'what',
    correr({ expect }) {
      const markup = FOOTER_MODULE.match(/innerHTML = '([^']*)'/)?.[1] ?? '';
      expect('la etiqueta pinta los dos controles del kit', markup.includes('<iswc-palette-selector') && markup.includes('<iswc-theme-toggle'), `pinta: ${markup}`);
      expect('el pie no rehace sus controles', !/<(select|button)\b/.test(markup), `con controles propios: ${markup}`);
      const missing = paginas().filter((pagina) => !readFileSync(join(RAIZ, pagina), 'utf8').includes('js/base/pie.min.mjs'));
      expect('cada pagina carga el modulo de la etiqueta', missing.length === 0, `sin el modulo: ${missing.join(', ')}`);
    },
  },
  {
    nombre: 'W-PIE-03 el pie se pinta con tokens y sin px',
    categoria: 'what',
    correr({ expect }) {
      const hoja = join(RAIZ, 'src/styles/pie.scss');
      const css = readFileSync(hoja, 'utf8');
      expect('la hoja del pie existe', existsSync(hoja), `falta ${hoja}`);
      expect('sin px en la hoja del pie', !/\d+px\b/.test(css), 'la hoja del pie trae medidas en px');
      expect('sin color literal en la hoja del pie', !/#[0-9a-fA-F]{3,8}\b|rgba?\(/i.test(css), 'la hoja del pie trae colores literales');
    },
  },
  {
    nombre: 'W-PIE-04 los tags del pie estan en el registro de la LIB',
    categoria: 'what',
    correr({ expect }) {
      const registro = readFileSync(join(RAIZ, 'src/js/kit-tags.ts'), 'utf8');
      for (const tag of ['iswc-palette-selector', 'iswc-theme-toggle']) {
        expect(`${tag} en APP_TAGS`, registro.includes(`'${tag}'`), `${tag} no está en el registro`);
      }
    },
  },
]);
