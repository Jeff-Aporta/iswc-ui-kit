// @contexto INDICE.md · agents/skills/README.md
// color.ts — helper de las pruebas de navegador: el contraste WCAG entre dos colores, en el formato que
// quiera el CSS (hex, rgb(), color(srgb …), oklch(…)). El navegador resuelve el color a rgb: se pinta en
// un elemento y se lee su `backgroundColor` computado.
import { type Browser } from 'playwright';

type Pagina = Awaited<ReturnType<Browser['newPage']>>;

/** El color computado de un color CSS cualquiera, en `rgb(r, g, b)`. */
export async function colorEnRgb(p: Pagina, color: string): Promise<string> {
  return p.evaluate((c) => {
    // El canvas pinta el color y lo devuelve en bytes srgb (hex, rgb(), color(srgb …) y oklch(…) alike).
    const cv = document.createElement('canvas');
    cv.width = 1;
    cv.height = 1;
    const g = cv.getContext('2d', { colorSpace: 'srgb' })!;
    g.fillStyle = '#000000';
    g.fillRect(0, 0, 1, 1);
    g.fillStyle = c;
    g.fillRect(0, 0, 1, 1);
    const d = g.getImageData(0, 0, 1, 1).data;
    return `rgb(${d[0]}, ${d[1]}, ${d[2]})`;
  }, color);
}

/** Contraste WCAG (1..21) entre dos colores CSS cualesquiera. */
export async function contraste(p: Pagina, colorA: string, colorB: string): Promise<number> {
  const [a, b] = await Promise.all([colorEnRgb(p, colorA), colorEnRgb(p, colorB)]);
  return p.evaluate(({ a, b }) => {
    const lum = (c: string): number => {
      const m = c.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0];
      const canal = (x: number): number => {
        const v = x / 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      };
      return 0.2126 * canal(m[0]!) + 0.7152 * canal(m[1]!) + 0.0722 * canal(m[2]!);
    };
    const la = lum(a);
    const lb = lum(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }, { a, b });
}
