// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
/**
 * paletas-uikit.test.ts — el catálogo propio del plugin (`src/palettes-uikit.json`, prefijo `iswu-`) cumple el contrato
 * de las paletas (fases 7 y 10 del plan de paletas declarativas):
 *
 *   W-PUK-01  forma válida, prefijo `iswu-`, sin repetidas y saturación de semilla de 42 % como máximo
 *   W-PUK-02  unicidad: el color principal de cada una dista ΔE2000 >= 12 de TODO el catálogo (las 25 del kit y las propias,
 *             variantes incluidas: la que se ve igual que su base sobra)
 *   W-PUK-03  las variantes apuntan a una base existente
 *   W-PUK-04  en claro y oscuro, con y sin Panda: contraste AA del texto y del título, y card más clara que bg
 *   W-PUK-06  el prefijo de las paletas es el del plugin (`plugin.json → prefijo`): con otro, el kit las rechaza TODAS
 *   W-PUK-05  el catálogo publicado (`src/palettes.json`) trae las 25 del kit y las propias
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { derivarPerfil } from '@jeff-aporta/iswc-base/styles/palette-perfil.min.mjs';
import { hslToRgb } from '@jeff-aporta/iswc-base/styles/palette-build.min.mjs';

type Pal = { value: string; h: number; s: string; b: string; variante?: string; init?: unknown };
type RgbUnit = { r: number; g: number; b: number };
const RAIZ = Deno.cwd();
const leer = (r: string): Pal[] => JSON.parse(readFileSync(join(RAIZ, r), 'utf8'));
const propias = leer('src/palettes-uikit.json');
const publicadas = leer('src/palettes.json');
const kit = publicadas.filter((p) => !p.value.startsWith('iswu-'));
const variantes = propias.filter((p) => p.variante);
/** La distancia de color del kit, de su fuente AL PIN de deno.json (lo publicado no la exporta). */
const KIT_PIN = /is-webcomponents@[0-9a-f]{40}/.exec(readFileSync(join(RAIZ, 'deno.json'), 'utf8'))![0];
const { deltaE2000 } = await import(`https://cdn.jsdelivr.net/gh/Jeff-Aporta/${KIT_PIN}/src/styles/palette-color.ts`) as { deltaE2000(a: RgbUnit, b: RgbUnit): number };
/** El color principal de una paleta. */
const mainOf = (p: Pal) => {
  const [r, g, b] = hslToRgb(p.h, parseFloat(p.s) / 100, parseFloat(p.b) / 100) as [number, number, number];
  return { r: r / 255, g: g / 255, b: b / 255 };
};
const rgb = (t: number[]) => [t[0]! / 255, t[1]! / 255, t[2]! / 255];
const lineal = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const lum = (c: number[]) => 0.2126 * lineal(c[0]!) + 0.7152 * lineal(c[1]!) + 0.0722 * lineal(c[2]!);
const contraste = (a: number[], b: number[]) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);

export default definirPruebas([
  {
    nombre: 'W-PUK-06 el prefijo de las paletas es el del plugin',
    categoria: 'what',
    correr({ expect }) {
      const { prefijo } = JSON.parse(readFileSync(join(RAIZ, 'dist/cdn/plugin.json'), 'utf8')) as { prefijo: string };
      const enCdn = leer('dist/cdn/palettes.json');
      const ajenas = [...propias, ...enCdn.filter((p) => !kit.some((k) => k.value === p.value))].filter((p) => !p.value.startsWith(prefijo)).map((p) => p.value);
      expect(`todas empiezan por ${prefijo}`, ajenas.length === 0, ajenas.join(', '));
      expect('lo publicado es lo del catalogo', enCdn.length === publicadas.length, `cdn=${enCdn.length} src=${publicadas.length}`);
    },
  },
  {
    nombre: 'W-PUK-01 forma valida, prefijo iswu- y paletas sobrias',
    categoria: 'what',
    correr({ expect }) {
      const forma = propias.every((p) => /^iswu-[a-z][a-z0-9-]*$/.test(p.value) && typeof p.h === 'number' && /%$/.test(p.s) && /%$/.test(p.b));
      expect('todas tienen value iswu-*, h numerico y s/b en %', forma, 'alguna paleta no cumple la forma');
      expect('los value no se repiten', new Set(propias.map((p) => p.value)).size === propias.length, 'values repetidos');
      const vivid = propias.filter((p) => parseFloat(p.s) > 42).map((p) => `${p.value} ${p.s}`);
      expect('ninguna pasa de 42 % de saturacion', propias.length > 0 && vivid.length === 0, vivid.join(', '));
    },
  },
  {
    nombre: 'W-PUK-02 cada una se distingue de todo el catalogo',
    categoria: 'what',
    correr({ expect }) {
      const close: string[] = [];
      propias.forEach((p, i) => {
        for (const q of [...kit, ...propias.slice(0, i)]) {
          const distance = deltaE2000(mainOf(p), mainOf(q));
          if (distance < 12) close.push(`${p.value} ~ ${q.value} ${distance.toFixed(1)}`);
        }
      });
      expect('ninguna dista menos de 12 de otra', close.length === 0, close.join(', '));
    },
  },
  {
    nombre: 'W-PUK-03 toda variante apunta a una base que existe',
    categoria: 'what',
    correr({ expect }) {
      const todas = [...kit, ...propias];
      const malas = variantes.filter((v) => !todas.some((p) => p.value === v.variante && !p.variante)).map((v) => v.value);
      expect('todas tienen su base', malas.length === 0, malas.join(', '));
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
]);
