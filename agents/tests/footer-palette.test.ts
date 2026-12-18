// @contexto INDICE.md · agents/skills/README.md
// footer-palette.test.ts — el pie de la paleta y el modo en TODAS las páginas de la LIB.
//
//   W-PIE-01  el pie es el MISMO markup en todas las páginas (una sola implementación: lo pone el build)
//   W-PIE-02  el pie trae los dos controles del KIT (el selector de paleta y el interruptor de modo)
//              y no rehace su propio `<select>`/`<button>`
//   W-PIE-03  el pie se pinta con tokens `--iswc-*` y sin `px` (su hoja: `src/styles/footer.scss`)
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

/** El bloque `<footer …>…</footer>` de una página (el pie), sin su sangría (cada página va indentada a su modo). */
function pie(html: string): string | null {
  const m = html.match(/<footer[^>]*data-iswc-pie[^>]*>[\s\S]*?<\/footer>/);
  return m ? m[0].split('\n').map((l) => l.trim()).join('\n') : null;
}

export default definirPruebas([
  {
    nombre: 'W-PIE-01 el pie es el mismo markup en todas las paginas',
    categoria: 'what',
    correr({ expect }) {
      const distintos: string[] = [];
      let primero: string | null = null;
      for (const pagina of paginas()) {
        const bloque = pie(readFileSync(join(RAIZ, pagina), 'utf8'));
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
      const faltan: string[] = [];
      const propios: string[] = [];
      for (const pagina of paginas()) {
        const bloque = pie(readFileSync(join(RAIZ, pagina), 'utf8')) ?? '';
        if (!bloque.includes('iswc-palette-selector') || !bloque.includes('iswc-theme-toggle')) faltan.push(pagina);
        if (/<(select|button)\b/.test(bloque)) propios.push(pagina);
      }
      expect('el pie con los dos controles del kit', faltan.length === 0, `sin los controles: ${faltan.join(', ')}`);
      expect('el pie no rehace sus controles', propios.length === 0, `con controles propios: ${propios.join(', ')}`);
    },
  },
  {
    nombre: 'W-PIE-03 el pie se pinta con tokens y sin px',
    categoria: 'what',
    correr({ expect }) {
      const hoja = join(RAIZ, 'src/styles/footer.scss');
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
