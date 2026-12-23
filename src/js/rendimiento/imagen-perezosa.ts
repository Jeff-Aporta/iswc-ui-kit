// @contexto INDICE.md · src/js/rendimiento/imagen-perezosa.md
/**
 * imagen-perezosa.ts — cargador de imágenes perezoso y responsivo (transversal, sin dependencias).
 *
 * - `nombreVariante` / `srcsetDe`: la convención de nombres del generador de miniaturas
 *   (`agents/scripts/rendimiento/thumbs.ts`): `foto.webp` → `foto-320.webp`.
 * - `atributosImagen`: los atributos de una `<img>` (o `iswc-figure`) según sea la del LCP o no:
 *   la del LCP va `eager` + `fetchpriority="high"`; el resto `lazy` + `decoding="async"`.
 * - `observarPerezosas`: para lo que no es `<img>` nativo (fondos, `iswc-figure` dentro de shadow):
 *   pasa `data-src`/`data-srcset` a `src`/`srcset` cuando el nodo se acerca al viewport.
 * Ver `imagen-perezosa.md`.
 */

/** Anchos por defecto de las variantes (px). */
export const ANCHOS = [160, 320, 640] as const;

/** Nombre de la variante de `src` con ancho `ancho`: `a/b.webp` → `a/b-320.webp` (conserva `?query`). */
export function nombreVariante(src: string, ancho: number, formato = 'webp'): string {
  const [ruta = '', query] = src.split(/(?=[?#])/);
  const punto = ruta.lastIndexOf('.');
  const base = punto > ruta.lastIndexOf('/') ? ruta.slice(0, punto) : ruta;
  return `${base}-${ancho}.${formato}${query ?? ''}`;
}

/** `srcset` con las variantes de `src` (`a-160.webp 160w, a-320.webp 320w, …`). */
export function srcsetDe(src: string, anchos: readonly number[] = ANCHOS, formato = 'webp'): string {
  return anchos.map((w) => `${nombreVariante(src, w, formato)} ${w}w`).join(', ');
}

/** Opciones de `atributosImagen`. */
export interface OpcionesImagen {
  /** La imagen es la del LCP (o del primer pantallazo): carga ya y con prioridad alta. */
  lcp?: boolean;
  /** `sizes` de la imagen (por defecto, todo el ancho). */
  sizes?: string;
  /** Anchos de las variantes; `[]` = sin `srcset` (no hay miniaturas). */
  anchos?: readonly number[];
  /** Formato de las variantes. */
  formato?: string;
}

/** Atributos de carga de una imagen: `src`, `srcset`, `sizes`, `loading`, `decoding` y `fetchpriority`. */
export function atributosImagen(src: string, { lcp = false, sizes = '100vw', anchos = ANCHOS, formato = 'webp' }: OpcionesImagen = {}): Record<string, string> {
  const a: Record<string, string> = { src, loading: lcp ? 'eager' : 'lazy', decoding: lcp ? 'sync' : 'async' };
  if (anchos.length) {
    a.srcset = srcsetDe(src, anchos, formato);
    a.sizes = sizes;
  }
  if (lcp) a.fetchpriority = 'high';
  return a;
}

/** Aplica `atributosImagen` a un elemento (img nativa o componente que los observe). */
export function aplicarImagen(el: Element, src: string, opciones: OpcionesImagen = {}): Element {
  for (const [k, v] of Object.entries(atributosImagen(src, opciones))) el.setAttribute(k, v);
  return el;
}

/** Pasa los `data-*` diferidos a los atributos reales. */
function activar(el: Element): void {
  for (const nombre of ['srcset', 'sizes', 'src']) {
    const v = el.getAttribute(`data-${nombre}`);
    if (v !== null) {
      el.setAttribute(nombre, v);
      el.removeAttribute(`data-${nombre}`);
    }
  }
  el.setAttribute('data-cargada', '');
}

/**
 * Observa los nodos con `data-src` (o `data-srcset`) bajo `raiz` y los activa al acercarse al viewport
 * (`margen` por defecto 200px). Sin `IntersectionObserver`, los activa ya. Devuelve una función que
 * deja de observar.
 */
export function observarPerezosas(raiz: ParentNode = document, { margen = '200px', selector = '[data-src],[data-srcset]' } = {}): () => void {
  const nodos = [...raiz.querySelectorAll(selector)];
  if (typeof IntersectionObserver !== 'function') {
    nodos.forEach(activar);
    return () => {};
  }
  const io = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      activar(e.target);
    }
  }, { rootMargin: margen });
  nodos.forEach((n) => io.observe(n));
  return () => io.disconnect();
}
