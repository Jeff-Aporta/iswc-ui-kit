// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * paletas-uikit.test.ts — el catálogo propio del plugin (`src/palettes-uikit.json`, prefijo del plugin) cumple el contrato
 * de las paletas (fases 7 y 10 del plan de paletas declarativas):
 *
 *   W-PUK-01  forma válida y 30 paletas base nuevas con prefijo del plugin (`iswu-`)
 *   W-PUK-02  unicidad: cada base se distingue de las 25 del kit y de las demás (ΔE2000 >= 20 o tono >= 18° con saturación > 25)
 *   W-PUK-03  las variantes apuntan a una base existente con sus mismas semillas; cardenal tiene variantes
 *   W-PUK-04  en claro y oscuro, con y sin Panda: contraste AA del texto y del título, y card más clara que bg
 *   W-PUK-05  el catálogo publicado (`src/palettes.json`) trae las 25 del kit y las propias
 *   W-PUK-06  las propias empiezan por el prefijo del plugin (el del manifiesto): si no, el loader rechaza el archivo entero
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { PREFIJO } from '../../../src/js/kit-tags.ts';
import { derivarPerfil, sonDistintas } from '@jeff-aporta/iswc-base/styles/palette-perfil.min.mjs';

type Pal = { value: string; h: number; s: string; b: string; variante?: string; init?: unknown };
const RAIZ = Deno.cwd();
const leer = (r: string): Pal[] => JSON.parse(readFileSync(join(RAIZ, r), 'utf8'));
const propias = leer('src/palettes-uikit.json');
const publicadas = leer('src/palettes.json');
const PREFIJO_PALETA = `${PREFIJO}-`;
const kit = publicadas.filter((p) => !p.value.startsWith(PREFIJO_PALETA));
const bases = propias.filter((p) => !p.variante);
const variantes = propias.filter((p) => p.variante);
const rgb = (t: number[]) => [t[0]! / 255, t[1]! / 255, t[2]! / 255];
const lineal = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const lum = (c: number[]) => 0.2126 * lineal(c[0]!) + 0.7152 * lineal(c[1]!) + 0.0722 * lineal(c[2]!);
const contraste = (a: number[], b: number[]) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);

export default definirPruebas([
  {
    nombre: 'W-PUK-01 forma valida y 30 bases nuevas con prefijo del plugin',
    categoria: 'what',
    correr({ expect }) {
      const forma = propias.every((p) => new RegExp(`^${PREFIJO_PALETA}[a-z][a-z0-9-]*$`).test(p.value) && typeof p.h === 'number' && /%$/.test(p.s) && /%$/.test(p.b));
      expect(`todas tienen value ${PREFIJO_PALETA}*, h numerico y s/b en %`, forma, 'alguna paleta no cumple la forma');
      expect('hay 30 bases nuevas', bases.length === 30, `bases=${bases.length}`);
      expect('los value no se repiten', new Set(propias.map((p) => p.value)).size === propias.length, 'values repetidos');
    },
  },
  {
    nombre: 'W-PUK-02 cada base se distingue de las del kit y de las demas',
    categoria: 'what',
    correr({ expect }) {
      const malas: string[] = [];
      bases.forEach((p, i) => {
        for (const q of [...kit, ...bases.slice(0, i)]) if (!sonDistintas(p, q)) malas.push(`${p.value} ~ ${q.value}`);
      });
      expect('ninguna es demasiado cercana (iria como variante)', malas.length === 0, malas.join(', '));
    },
  },
  {
    nombre: 'W-PUK-03 las variantes tienen base y cardenal las tiene',
    categoria: 'what',
    correr({ expect }) {
      const todas = [...kit, ...propias];
      const malas = variantes.filter((v) => {
        const b = todas.find((p) => p.value === v.variante);
        return !b || b.h !== v.h || b.s !== v.s || b.b !== v.b;
      }).map((v) => v.value);
      expect('cada variante apunta a una base con sus mismas semillas', malas.length === 0, malas.join(', '));
      expect('cardenal tiene variantes', variantes.some((v) => v.variante === 'cardenal'), 'sin variantes de cardenal');
    },
  },
  {
    nombre: 'W-PUK-04 contraste AA y card mas clara que bg en claro y oscuro, con y sin Panda',
    categoria: 'what',
    correr({ expect }) {
      const fallos: string[] = [];
      for (const p of propias) {
        for (const tema of ['light', 'dark'] as const) {
          for (const panda of [false, true]) {
            const d = derivarPerfil(p, p.init, tema, panda);
            const bg = rgb(d.bg.inicio);
            if (contraste(rgb(d.texto), bg) < 4.5) fallos.push(`${p.value} ${tema} panda=${panda}: texto`);
            if (contraste(rgb(d.title.inicio), bg) < 4.5) fallos.push(`${p.value} ${tema} panda=${panda}: titulo`);
            if (!panda && lum(rgb(d.card.inicio)) < lum(bg)) fallos.push(`${p.value} ${tema}: card mas oscura que bg`);
          }
        }
      }
      expect('todas cumplen AA y card mas clara que bg', fallos.length === 0, fallos.slice(0, 6).join(' | '));
    },
  },
  {
    nombre: 'W-PUK-05 el catalogo publicado trae las 25 del kit y las propias',
    categoria: 'what',
    correr({ expect }) {
      expect('25 del kit', kit.length === 25, `kit=${kit.length}`);
      expect('total = 25 + propias', publicadas.length === 25 + propias.length, `total=${publicadas.length}`);
    },
  },
  {
    nombre: 'W-PUK-06 las propias empiezan por el prefijo del plugin (el del manifiesto)',
    categoria: 'what',
    correr({ expect }) {
      // El loader rechaza el archivo entero si alguna paleta no empieza por el prefijo del plugin
      // (`cargarPlugin`: «la paleta X debe empezar por <prefijo>-»): con el prefijo equivocado no se registra NINGUNA.
      const ajenas = propias.filter((p) => !p.value.startsWith(PREFIJO_PALETA)).map((p) => p.value);
      expect(`todas las propias empiezan por ${PREFIJO_PALETA}`, ajenas.length === 0, ajenas.join(', '));
      const manifiesto = join(RAIZ, 'dist/cdn/plugin.json');
      if (existsSync(manifiesto)) {
        const plugin = JSON.parse(readFileSync(manifiesto, 'utf8')) as { prefijo?: string };
        expect(`el manifiesto publicado declara el prefijo ${PREFIJO_PALETA}`, plugin.prefijo === PREFIJO_PALETA, `prefijo=${plugin.prefijo}`);
      }
    },
  },
]);
