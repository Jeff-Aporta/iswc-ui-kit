// @contexto INDICE.md · src/js/rendimiento/bundle.md
/**
 * bundle.ts — utilidades de carga del bundle en el navegador (transversal, sin dependencias).
 *
 * - `precargar(url, as)`: `<link rel="preload">` (idempotente) para lo crítico descubierto tarde.
 * - `precargarModulos(urls)`: `<link rel="modulepreload">` para el cierre de módulos de una ruta.
 * - `importarEnReposo(cargar)`: importa un módulo NO crítico en un rato libre (código dividido).
 * - `htmlPrecargas(urls)`: el mismo bloque como texto, para escribirlo en el HTML en el build.
 * Ver `bundle.md`.
 */
import { enReposo, type OpcionesReposo } from './carga-diferida.ts';

const vistos = new Set<string>();

/** Añade un `<link>` al `<head>` una sola vez por `rel`+`href`. */
function enlazar(rel: string, href: string, extra: Record<string, string> = {}): HTMLLinkElement | null {
  const clave = `${rel} ${href}`;
  if (typeof document === 'undefined' || vistos.has(clave)) return null;
  if (document.head.querySelector(`link[rel="${rel}"][href="${CSS.escape(href)}"]`)) {
    vistos.add(clave);
    return null;
  }
  vistos.add(clave);
  const l = document.createElement('link');
  l.rel = rel;
  l.href = href;
  for (const [k, v] of Object.entries(extra)) l.setAttribute(k, v);
  document.head.appendChild(l);
  return l;
}

/** `<link rel="preload" as=…>`; `fetch` y `font` van con `crossorigin` (si no, el navegador no reutiliza la descarga). */
export function precargar(url: string, as: 'fetch' | 'font' | 'image' | 'style' | 'script', extra: Record<string, string> = {}): HTMLLinkElement | null {
  const cors: Record<string, string> = as === 'fetch' || as === 'font' ? { crossorigin: 'anonymous' } : {};
  return enlazar('preload', url, { as, ...cors, ...extra });
}

/** `<link rel="modulepreload">` por cada URL (sin repetir). */
export function precargarModulos(urls: Iterable<string>): HTMLLinkElement[] {
  const out: HTMLLinkElement[] = [];
  for (const u of urls) {
    const l = enlazar('modulepreload', u);
    if (l) out.push(l);
  }
  return out;
}

/** Importa un módulo NO crítico en un rato libre (`cargar` = `() => import('./x.js')`). */
export function importarEnReposo<T>(cargar: () => Promise<T>, opciones: OpcionesReposo = {}): Promise<T> {
  return enReposo(() => cargar(), opciones).then((p) => p);
}

const escapar = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** El bloque de precargas como HTML (para escribirlo en el `<head>` en el build). */
export function htmlPrecargas({ modulos = [], recursos = [] }: { modulos?: string[]; recursos?: { href: string; as: string }[] }): string {
  const lineas = [
    ...modulos.map((m) => `<link rel="modulepreload" href="${escapar(m)}" />`),
    ...recursos.map((r) => `<link rel="preload" href="${escapar(r.href)}" as="${escapar(r.as)}"${r.as === 'fetch' || r.as === 'font' ? ' crossorigin' : ''} />`),
  ];
  return lineas.join('\n');
}
