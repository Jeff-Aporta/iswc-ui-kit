// @contexto INDICE.md · src/components/layout/README.md
import { emit, IswcElement } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import {
  SCROLL_MEMORY_ATTRS,
  ScrollMemory,
  bindScrollMemoryApi,
} from '@jeff-aporta/iswc-base/core/prefs.min.mjs';
import type { Breakpoint, BreakpointDetalle, BreakpointFlags, LerpwFn } from './breakpoint-host.schemas.js';

/**
 * Motor compartido de los contenedores: mide su propio tamaño y publica el breakpoint.
 *
 * Lo heredan `iswc-flex-layout` (el flexible, con su modo bloque) y `iswc-grid-layout` (la rejilla):
 * el motor vive UNA vez (aquí) y cada contenedor adopta SU hoja hermana.
 */

export const BREAKPOINTS = ['xs', 'sm', 'md', 'lg', 'xl'] as const;

/** Anchos ancla de cada breakpoint. */
export const BREAKPOINT_W: Record<string, number> = { xs: 0, sm: 480, md: 600, lg: 800, xl: 1200 };

/** Escalera de comparaciones: `<` en xs y xl, `<=` en el resto. */
export function sizewFor(width: number): Breakpoint {
  return width < 480 ? 'xs'
    : width <= 600 ? 'sm'
      : width <= 800 ? 'md'
        : width < 1200 ? 'lg' : 'xl';
}

/** Banderas acumulativas: todo breakpoint menor o igual que el actual va en true. */
export function flagsFor(sizew: string): BreakpointFlags {
  const idx = BREAKPOINTS.indexOf(sizew as Breakpoint);
  const flags: BreakpointFlags = {};
  for (const bp of BREAKPOINTS) flags[bp] = BREAKPOINTS.indexOf(bp) <= idx;
  return flags;
}

/** Progreso lineal (sin recortar) del ancho entre dos anclas. */
export function lerpFor(width: number, b0: string = 'sm', b1: string = 'xl'): number {
  const w0 = BREAKPOINT_W[b0] ?? 0;
  const w1 = BREAKPOINT_W[b1] ?? 0;
  return w1 === w0 ? 0 : (width - w0) / (w1 - w0);
}

export class BreakpointHost extends IswcElement {
  static override shadowInit: ShadowRootInit | null = null;
  #ro: ResizeObserver | null = null;
  #width = -1;
  #height = -1;
  #scroll: ScrollMemory | null = null;

  /** Las subclases concatenan esto a su lista de atributos observados. */
  static get scrollMemoryAttrs(): readonly string[] {
    return SCROLL_MEMORY_ATTRS;
  }

  override onConnected(): void {
    const ro = new ResizeObserver(() => this.measureSize());
    this.#ro = ro;
    ro.observe(this);
    this.measureSize();
    if (!this.#scroll) {
      const sm = new ScrollMemory(this, { tag: this.localName || 'iswc-layout', restorePolicy: 'always' });
      this.#scroll = sm;
      bindScrollMemoryApi(this, sm);
    }
    this.#scroll.connect();
  }

  override onDisconnected(): void {
    this.#scroll?.disconnect();
    this.#ro?.disconnect();
    this.#ro = null;
    this.#width = -1;
    this.#height = -1;
  }

  override onAttributeChanged(name: string, prev: string | null, next: string | null): void {
    if (SCROLL_MEMORY_ATTRS.includes(name)) this.#scroll?.onAttributeChanged(name, prev, next);
  }

  get clientWidthMeasured(): number {
    return Math.max(0, this.#width);
  }

  get clientHeightMeasured(): number {
    return Math.max(0, this.#height);
  }

  get sizew(): Breakpoint {
    return sizewFor(this.clientWidthMeasured);
  }

  get boolszw(): BreakpointFlags {
    return flagsFor(this.sizew);
  }

  lerpw(b0: string = 'sm', b1: string = 'xl'): number {
    return lerpFor(this.clientWidthMeasured, b0, b1);
  }

  /** Ancho del host en px (medido; cae a clientWidth si aún no hay observador). */
  getWidth(): number {
    return this.#width >= 0 ? Math.max(0, this.#width) : Math.max(0, this.clientWidth);
  }

  /** Alto del host en px (medido; cae a clientHeight si aún no hay observador). */
  getHeight(): number {
    return this.#height >= 0 ? Math.max(0, this.#height) : Math.max(0, this.clientHeight);
  }

  /** Rectángulo del host en el viewport (plano, como el DOMRect). */
  rect(): { x: number; y: number; width: number; height: number; top: number; left: number; right: number; bottom: number } {
    const r = this.getBoundingClientRect();
    return {
      x: r.x, y: r.y, width: r.width, height: r.height,
      top: r.top, left: r.left, right: r.right, bottom: r.bottom,
    };
  }

  /** Alias de `rect()`. */
  getRect(): { x: number; y: number; width: number; height: number; top: number; left: number; right: number; bottom: number } {
    return this.rect();
  }

  /** Mide el host y publica el breakpoint si el tamaño cambio. */
  measureSize(): void {
    const width = this.clientWidth;
    const height = this.clientHeight;
    const same = width === this.#width && height === this.#height;
    this.#width = width;
    this.#height = height;
    if (same) return;
    const sizew = sizewFor(width);
    const boolszw = flagsFor(sizew);
    this.setAttribute('data-sizew', sizew);
    for (const bp of BREAKPOINTS) this.toggleAttribute(`data-szw-${bp}`, boolszw[bp]);
    this.style.setProperty('--clientw', String(width));
    this.style.setProperty('--clienth', String(height));
    this.style.setProperty('--lerpw', String(Math.round(lerpFor(width) * 1e4) / 1e4));
    const detalle: BreakpointDetalle = {
      width,
      height,
      sizew,
      boolszw,
      lerpw: (b0?: string, b1?: string) => lerpFor(width, b0, b1),
    };
    emit(this, 'iswc-breakpoint', detalle);
  }

  /**
   * Landmark accesible: `role="region"` solo con etiqueta (norma ARIA) y la orientacion refleja la direccion.
   */
  syncAriaLandmark(orientacion: 'horizontal' | 'vertical'): void {
    const label = (this.getAttribute('label') ?? '').trim();
    const labelledby = (this.getAttribute('labelledby') ?? '').trim();
    if (label || labelledby) this.setAttribute('role', 'region');
    else this.removeAttribute('role');
    if (label) this.setAttribute('aria-label', label);
    else this.removeAttribute('aria-label');
    if (labelledby) this.setAttribute('aria-labelledby', labelledby);
    else this.removeAttribute('aria-labelledby');
    // `aria-orientation` no es valido en un landmark (role=region): la direccion
    // se deja en un dato, que es donde la leen los estilos.
    this.dataset.orientacion = orientacion;
    this.removeAttribute('aria-orientation');
  }
}
