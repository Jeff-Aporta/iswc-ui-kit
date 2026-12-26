// @contexto INDICE.md · src/components/media/theme-img.md
import { emit, IswcElement, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { MEDIA_SHAPE } from '@jeff-aporta/iswc-base/core/attrs.min.mjs';
import { setStringAttr } from '@jeff-aporta/iswc-base/core/attrs-basics.min.mjs';
import {
  findThemeContainer,
  readTheme,
  watchThemeContainer,
} from '@jeff-aporta/iswc-base/core/dom.min.mjs';
import { type MediaShape } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type ThemeImgEventos } from './schemas.ts';
import css from 'iswc:css';

/**
 * <iswc-theme-img> — una sola imagen que cambia dark ↔ light según el tema.
 *
 * Evita el anti-patrón de dos <img> con :host-context (ambos visibles a la vez
 * si el CSS de hide falla o el slot del padre los pone en fila).
 *
 * Caja = 1em × 1em (escala con font-size del contexto, como iswc-avatar / iswc-icon).
 *
 * Attributes
 *   src-dark / src-light  URLs (ambas recomendadas; si falta una, usa la otra)
 *   alt                   string
 *   shape                 circle | rounded | square (opcional) — MEDIA_SHAPE
 *   fit                   contain | cover (default contain → CSS var)
 *   theme                 dark | light — forzado; si falta, lee el contenedor
 *   loading               lazy | eager
 *   srcset / sizes        variantes por ancho (solo si ambos temas usan la misma imagen)
 *   fetchpriority         high | low | auto (la imagen del LCP va `high`)
 *   ratio                 proporción de la imagen (`16/9`, `4/3`, `1`): reserva su alto mientras
 *                         carga. Sin él, se recuerda la proporción real de la última carga.
 *
 * Estados accesibles (F0.3 g12 [media/loading]):
 *   aria-busy="true" mientras se carga el src activo
 *   data-loading     mientras se carga
 *   data-error       si la imagen falla (404 / CORS / formato)
 *   emite `iswc-error { src }` en fallo
 *
 * CSS Parts: ::part(image)
 */

(() => {
  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = /* html */ `
    <img class="img" part="image" alt="" decoding="async" draggable="false" />
  `;

  const OBSERVED = ['src-dark', 'src-light', 'alt', 'shape', 'fit', 'theme', 'loading', 'ratio', 'srcset', 'sizes', 'fetchpriority'];
  const VALID_SHAPE = new Set<string>(MEDIA_SHAPE);
  const VALID_FIT = new Set(['contain', 'cover']);
  type Shape = MediaShape;
  type Fit = 'contain' | 'cover';
  type Theme = 'dark' | 'light';

  function asShape(s: string | null): Shape | null {
    return s !== null && VALID_SHAPE.has(s) ? s as Shape : null;
  }
  function asFit(s: string | null): Fit {
    return s !== null && VALID_FIT.has(s) ? s as Fit : 'contain';
  }
  function asTheme(v: string | null): Theme | null {
    return v === 'light' || v === 'dark' ? v : null;
  }
  function asThemeInput(v: unknown): Theme | null {
    return v === 'light' || v === 'dark' ? v : null;
  }

  class IswcThemeImg extends IswcElement {
    static override tag = 'iswc-theme-img';
    declare static events: ThemeImgEventos;
    static override css = css;

    static override observed = [...OBSERVED];

    #img!: HTMLImageElement;
    #unwatch: (() => void) | null = null;

    constructor() {
      super();
      const shadow = this.shadowRoot!;
      shadow.appendChild(TEMPLATE.content.cloneNode(true));
      this.#img = shadow.querySelector<HTMLImageElement>('.img')!;
      // F0.3 g12 [media/loading]: aria-busy durante la carga + iswc-error al
      // fallar la imagen. Antes el fallo era silencioso y la UI se quedaba
      // con un hueco vacío.
      this.#img.addEventListener('load', this.#onLoad);
      this.#img.addEventListener('error', this.#onError);
    }

    /** La imagen ya cargó: quita las marcas de carga. */
    #onLoad = (): void => {
      // Recuerda la proporción real: un cambio de tema o de src no vuelve a dejar la caja en 0.
      const { naturalWidth: w, naturalHeight: h } = this.#img;
      if (w > 0 && h > 0) this.style.setProperty('--_ratio-real', `${w} / ${h}`);
      this.removeAttribute('aria-busy');
      this.removeAttribute('data-loading');
    };

    /**
     * F0.3 g12 [media/error-state]: emite `iswc-error` cuando la imagen no
     * carga (404, CORS, formato no soportado). También añade
     * `data-error` para que el consumidor pueda pintar un fallback CSS
     * si lo desea.
     */
    #onError = (): void => {
      this.removeAttribute('aria-busy');
      this.removeAttribute('data-loading');
      this.setAttribute('data-error', '');
      emit(this, 'iswc-error', { src: this.#img?.src ?? '' });
    };

    override onConnected() {
      this.#watch();
      this.#sync();
    }

    override onDisconnected() {
      const unwatch = this.#unwatch;
      if (unwatch) unwatch();
      this.#unwatch = null;
    }

    override onAttributeChanged() {
      this.#sync();
    }

    get srcDark(): string { return this.getAttribute('src-dark') ?? ''; }
    set srcDark(v: string) { setStringAttr(this, 'src-dark', v); }

    get srcLight(): string { return this.getAttribute('src-light') ?? ''; }
    set srcLight(v: string) { setStringAttr(this, 'src-light', v); }

    get alt(): string { return this.getAttribute('alt') ?? ''; }
    set alt(v: string | null | undefined) { setStringAttr(this, 'alt', v ?? ''); }

    get shape(): Shape | null { return asShape(this.getAttribute('shape')); }
    set shape(v: Shape | string | null | undefined) { setStringAttr(this, 'shape', asShape(typeof v === 'string' ? v : null)); }

    get fit(): Fit { return asFit(this.getAttribute('fit')); }
    set fit(v: Fit | string | null | undefined) { setStringAttr(this, 'fit', asFit(typeof v === 'string' ? v : null)); }

    /** Tema forzado; vacío = seguir contenedor. */
    get theme(): Theme | null { return asTheme(this.getAttribute('theme')); }
    set theme(v: Theme | string | null | undefined) { setStringAttr(this, 'theme', asThemeInput(v)); }

    get themeContainer(): Element { return findThemeContainer(this); }

    /** Tema efectivo (forzado o del contenedor). */
    get activeTheme(): 'dark' | 'light' {
      const forced = this.theme;
      return forced ?? (readTheme(this.themeContainer) as 'dark' | 'light');
    }

    #watch() {
      const prev = this.#unwatch;
      if (prev) prev();
      const container = this.themeContainer;
      this.#unwatch = watchThemeContainer(container, () => this.#sync());
    }

    #sync() {
      if (!this.#img) return;
      const theme = this.activeTheme;
      // data-active-theme (NO data-theme): data-theme entraría en THEME_SCOPE
      // y closest() devolvería este host → el switch deja de seguir a <html>.
      this.setAttribute('data-active-theme', theme);

      const dark = this.srcDark;
      const light = this.srcLight;
      const src = theme === 'light' ? light || dark : dark || light;
      // F0.3 g12 [media/loading]: marcamos busy antes de cambiar src; los
      // listeners `load`/`error` limpian el atributo. Si src no cambia,
      // evitamos parpadeo del spinner.
      if (src && this.#img.src !== new URL(src, location.href).href) {
        this.setAttribute('aria-busy', 'true');
        this.setAttribute('data-loading', '');
        this.removeAttribute('data-error');
      }
      // Antes del src: loading, prioridad y variantes (si no, el navegador pide la grande o la pide ya).
      const loading = this.getAttribute('loading');
      if (loading === 'lazy' || loading === 'eager') this.#img.loading = loading;
      else this.#img.removeAttribute('loading');
      const prioridad = this.getAttribute('fetchpriority');
      if (prioridad === 'high' || prioridad === 'low' || prioridad === 'auto') this.#img.setAttribute('fetchpriority', prioridad);
      else this.#img.removeAttribute('fetchpriority');
      const srcset = (this.getAttribute('srcset') ?? '').trim();
      if (srcset && (!dark || !light || dark === light)) {
        this.#img.sizes = this.getAttribute('sizes') ?? '100vw';
        this.#img.srcset = srcset;
      } else {
        this.#img.removeAttribute('srcset');
        this.#img.removeAttribute('sizes');
      }
      // Forzar src: getAttribute vs .src (absoluto) puede no coincidir.
      if (src) this.#img.src = src;

      const ratio = (this.getAttribute('ratio') ?? '').trim();
      if (/^\d+(\.\d+)?(\s*\/\s*\d+(\.\d+)?)?$/.test(ratio)) this.style.setProperty('--_ratio', ratio);
      else this.style.removeProperty('--_ratio');

      this.#img.alt = this.alt;
    }
  }

  define(IswcThemeImg, 'IswcThemeImg');
})();
