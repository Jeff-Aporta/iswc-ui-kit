// @contexto INDICE.md · src/components/navigation/pagination.md
import { emit, emitCancelable, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { crearNodo } from '@jeff-aporta/iswc-base/core/dom.min.mjs';
import { INTENT, getNumberAttr } from '@jeff-aporta/iswc-base/core/attrs.min.mjs';
import { setStringAttr } from '@jeff-aporta/iswc-base/core/attrs-basics.min.mjs';
import { PaginationTextosSchema, type PaginationChangeDetail, type PaginationModo, type PaginationSizeDetail, type PaginationTextos, type PaginationEventos, type PagerDirection, type PagerNavigateDetail } from './schemas.ts';
import '../forms/select';
import css from 'iswc:css';

/**
 * <iswc-pagination> — LA pieza de la paginación, con tres modos (grupo 18 del plan del ecosistema):
 *
 *   mode="numbers"   (default) pista de números desplazable (flechas, Shift+rueda, arrastre táctil)
 *                    y selector de tamaño opcional.
 *   mode="range"     pie de tabla: «Filas por página», «1–30 de 106» y botones de primera, anterior,
 *                    siguiente y última (usa `total`).
 *   mode="prev-next" anterior / siguiente con el título de cada una (el pie de una hoja de
 *                    documentación, de un artículo o de un paso de un tutorial).
 *
 * El tag viejo `<iswc-pager>` es su alias: la MISMA pieza con el modo `prev-next` ya fijado.
 *
 * Attributes
 *   mode                           numbers (default) | range | prev-next
 *   layout                         PUENTE (se retira el 12-dic-2027): numbers | range → `mode`
 *   page, pages                    página actual y total (1-based)
 *   page-size                      tamaño actual (si no es una de las opciones, vale la primera)
 *   elements-per-page              opciones de tamaño, separadas por comas o espacios (default 15 30 50)
 *   hide-page-size                 oculta el selector de tamaño
 *   total                          elementos del catálogo; si son menos que la opción menor, no hay selector
 *   disabled, compact              bloquea la navegación · versión baja para columnas estrechas
 *   variant, color                 apariencia del número actual (los de `iswc-button`)
 *   label                          aria-label de la navegación
 *   prev, next                     (modo prev-next) título de la página anterior / siguiente
 *   prev-href, next-href           (modo prev-next) destino; con href el lado es un enlace
 *   prev-label, next-label         (modo prev-next) rótulo pequeño (default «← Anterior» / «Siguiente →»)
 *
 * Propiedad `textos`: textos para lectores de pantalla.
 * Eventos: iswc-page-change { page }, iswc-page-size-change { pageSize }, iswc-pager-navigate { direction, href }.
 * CSS parts: base, resumen, carril, pista, tamano (y prev, next, label, title en el modo prev-next).
 */

const OBSERVED = ['mode', 'layout', 'page', 'pages', 'page-size', 'elements-per-page', 'hide-page-size', 'total', 'disabled', 'compact', 'variant', 'color', 'label', 'prev', 'next', 'prev-href', 'next-href', 'prev-label', 'next-label'] as const;
const TAMANOS = [15, 30, 50];
registrarTerminos('es', {
  desplazarPaginasDerecha: 'Desplazar páginas a la derecha',
  desplazarPaginasIzquierda: 'Desplazar páginas a la izquierda',
  elementosPorPagina: 'Elementos por página',
  filasPorPagina: 'Filas por página:',
  rangoDeTotal: '{desde}–{hasta} de {total}',
  primeraPagina: 'Primera página',
  paginaAnterior: 'Página anterior',
  paginaSiguiente: 'Página siguiente',
  ultimaPagina: 'Última página',
  irAPaginaN: 'Ir a la página {n}',
  paginacion: 'Paginación',
  paginaDeTotal: 'Página {n} de {total}',
  paginaN: 'Página {n}',
});

/** Tamaños positivos únicos de una lista separada por comas o espacios; `[]` si no hay ninguno válido. */
function parseSizes(raw: string | null): number[] {
  const nums = (raw ?? '').trim().split(/[\s,]+/).map(Number).filter((n) => Number.isFinite(n) && n > 0);
  return [...new Set(nums)];
}

const rellenar = (plantilla: string, n: number, total = 0): string => plantilla.replace('{n}', String(n)).replace('{total}', String(total));

class IswcPagination extends IswcReactive {
  static override tag = 'iswc-pagination';
  declare static events: PaginationEventos;
  static override css = css;
  static override deps = ['iswc-button', 'iswc-icon'];
  static override observed = [...OBSERVED];

  #root: ShadowRoot;
  #abort: AbortController | null = null;
  #caja: ResizeObserver | null = null;
  #gen = 0;
  /** Lo que el consumidor fijó en `textos`; el resto sale de `t()` en el idioma heredado. */
  #propios: Partial<PaginationTextos> = {};

  constructor() {
    super();
    this.#root = this.shadowRoot!;
  }

  override onConnected(): void {
    // El modo por defecto se fija al conectar (nunca en el constructor: el DOM prohibe atributos ahí).
    if (!this.hasAttribute('mode') && !this.hasAttribute('layout')) this.setAttribute('mode', this.modoPorDefecto());
    this.#pintar();
    this.#caja = new ResizeObserver(() => {
      const pista = this.#root.querySelector<HTMLElement>('.pista');
      if (pista) this.#flechas(pista);
    });
    this.#caja.observe(this);
  }

  override onDisconnected(): void {
    this.#abort?.abort();
    this.#abort = null;
    this.#caja?.disconnect();
    this.#caja = null;
  }

  override onAttributeChanged(): void { this.#pintar(); }

  /** Repinta al cambiar el idioma heredado (el primer pintado lo hace `onConnected`). */
  override actualizado(): void {
    if (this.mounted) this.#pintar();
  }

  /** El modo por defecto de la pieza (el alias `iswc-pager` lo fija en `prev-next`). */
  protected modoPorDefecto(): PaginationModo { return 'numbers'; }

  /**
   * El modo de la pieza: `numbers` (pista de números), `range` (pie de tabla) o `prev-next`
   * (anterior / siguiente con título). El atributo `layout` es el puente viejo: manda `mode`.
   */
  get modo(): PaginationModo {
    const attr = this.getAttribute('mode');
    if (attr === 'numbers' || attr === 'range' || attr === 'prev-next') return attr;
    const porDefecto = this.modoPorDefecto();
    if (porDefecto !== 'numbers') return porDefecto;
    const puente = this.getAttribute('layout');
    if (puente === 'range' || puente === 'numbers') return puente;
    return porDefecto;
  }
  set modo(v: PaginationModo) { this.setAttribute('mode', v); }

  /** Página actual (1-based, mínimo 1). */
  get page(): number { return Math.max(1, getNumberAttr(this, 'page', 1) || 1); }
  set page(v: number) { this.setAttribute('page', String(Math.max(1, Number(v) || 1))); }

  /** Total de páginas (mínimo 1). En el modo `range` con `total`, se deriva de total / page-size. */
  get pages(): number {
    const total = this.total;
    if (this.modo === 'range' && total != null) return Math.max(1, Math.ceil(total / this.pageSize));
    return Math.max(1, getNumberAttr(this, 'pages', 1) || 1);
  }
  set pages(v: number) { this.setAttribute('pages', String(Math.max(1, Number(v) || 1))); }

  /** Tamaño efectivo: `page-size` si es una de las opciones; si no, la primera opción. */
  get pageSize(): number {
    const opciones = this.elementsPerPage;
    const n = getNumberAttr(this, 'page-size', 0);
    return opciones.includes(n) ? n : opciones[0]!;
  }
  set pageSize(v: number) { this.setAttribute('page-size', String(Math.max(1, Number(v) || TAMANOS[0]!))); }

  /** Opciones de tamaño. */
  get elementsPerPage(): number[] {
    const lista = parseSizes(this.getAttribute('elements-per-page'));
    return lista.length ? lista : TAMANOS;
  }
  set elementsPerPage(v: number[] | string) {
    this.setAttribute('elements-per-page', parseSizes(Array.isArray(v) ? v.join(' ') : v).join(' '));
  }

  /** Total de elementos del catálogo. */
  get total(): number | null {
    if (!this.hasAttribute('total')) return null;
    const n = Number(this.getAttribute('total'));
    return Number.isFinite(n) && n >= 0 ? n : null;
  }
  set total(v: number | null) {
    if (v == null || !Number.isFinite(v) || v < 0) this.removeAttribute('total');
    else this.setAttribute('total', String(Math.floor(v)));
  }

  /** Bloquea navegación y selector de tamaño. */
  get disabled(): boolean { return this.hasAttribute('disabled'); }
  set disabled(v: boolean) { this.setBooleanAttr('disabled', v); }

  /** Título de la página anterior (vacío = sin lado anterior). */
  get prev(): string { return this.getAttribute('prev') ?? ''; }
  set prev(v: string) { setStringAttr(this, 'prev', v); }

  /** Título de la página siguiente (vacío = sin lado siguiente). */
  get next(): string { return this.getAttribute('next') ?? ''; }
  set next(v: string) { setStringAttr(this, 'next', v); }

  /** Destino de la página anterior (opcional). */
  get prevHref(): string { return this.getAttribute('prev-href') ?? ''; }
  set prevHref(v: string) { setStringAttr(this, 'prev-href', v); }

  /** Destino de la página siguiente (opcional). */
  get nextHref(): string { return this.getAttribute('next-href') ?? ''; }
  set nextHref(v: string) { setStringAttr(this, 'next-href', v); }

  /** Textos para lectores de pantalla; se mezclan con los de por defecto. */
  get textos(): PaginationTextos {
    const porDefecto: PaginationTextos = {
      pagina: this.t('paginaN'),
      irA: this.t('irAPaginaN'),
      resumen: this.t('paginaDeTotal'),
      izquierda: this.t('desplazarPaginasIzquierda'),
      derecha: this.t('desplazarPaginasDerecha'),
      tamano: this.t('elementosPorPagina'),
    };
    return { ...porDefecto, ...this.#propios };
  }
  set textos(v: Partial<PaginationTextos>) {
    const r = PaginationTextosSchema.partial().safeParse(v);
    if (!r.success) return;
    this.#propios = r.data;
    if (this.isConnected) this.#pintar();
  }

  #ir(destino: number): void {
    if (this.disabled || destino === this.page || destino < 1 || destino > this.pages) return;
    this.page = destino;
    emit<PaginationChangeDetail>(this, 'iswc-page-change', { page: destino });
  }

  #boton(clase: string, attrs: Record<string, string | boolean | null>, alPulsar: (() => void) | null, ...hijos: (Node | string)[]): HTMLElement {
    const b = crearNodo('iswc-button', { class: clase, shape: 'pill', ...attrs }, ...hijos);
    if (alPulsar) b.addEventListener('iswc-click', alPulsar);
    return b;
  }

  #selector(): HTMLElement | null {
    const opciones = this.elementsPerPage;
    const total = this.total;
    const pocos = total != null && total < Math.min(...opciones);
    if (this.hasAttribute('hide-page-size') || opciones.length < 2 || pocos) return null;
    const select = crearNodo(
      'iswc-select',
      { class: 'tamano', part: 'tamano', value: String(this.pageSize), title: this.textos.tamano, 'aria-label': this.textos.tamano, disabled: this.disabled },
      ...opciones.map((n) => crearNodo('iswc-option', { value: String(n) }, String(n))),
    );
    select.addEventListener('iswc-change', (ev) => {
      const n = Number((ev.target as HTMLSelectElement).value);
      if (!Number.isFinite(n) || n <= 0 || n === this.pageSize) return;
      this.pageSize = n;
      emit<PaginationSizeDetail>(this, 'iswc-page-size-change', { pageSize: n });
    });
    return select;
  }

  /** Modo tabla: tamaño con rótulo visible, rango y cuatro botones de ícono cuadrados. */
  #pintarRango(): void {
    const { page, pages, disabled, pageSize } = this;
    const total = this.total ?? pages * pageSize;
    const desde = total ? (page - 1) * pageSize + 1 : 0;
    const hasta = Math.min(total, page * pageSize);
    const ico = (icon: string): HTMLElement => crearNodo('iswc-icon', { icon, 'aria-hidden': 'true' });
    const nav = (clase: string, label: string, icon: string, destino: number, off: boolean): HTMLElement =>
      this.#boton('flecha ' + clase, { variant: 'text', padding: 'square', shape: null, 'aria-label': label, disabled: disabled || off }, () => this.#ir(destino), ico(icon));
    const select = this.#selector();
    const tamano = select ? crearNodo('label', { class: 'tamano-caja', part: 'tamano-caja' }, crearNodo('span', { class: 'tamano-rotulo' }, this.t('filasPorPagina')), select) : null;
    const sinExtremos = this.hasAttribute('hide-first-last');
    this.#root.replaceChildren(crearNodo(
      'nav',
      { class: 'base rango', part: 'base', 'aria-label': this.getAttribute('label') || this.t('paginacion') },
      tamano,
      crearNodo('span', { class: 'rango-texto', part: 'resumen', 'aria-live': 'polite', 'aria-atomic': 'true' },
        this.t('rangoDeTotal').replace('{desde}', String(desde)).replace('{hasta}', String(hasta)).replace('{total}', String(total))),
      crearNodo('div', { class: 'botones', part: 'carril' },
        sinExtremos ? null : nav('primera', this.t('primeraPagina'), 'mdi:page-first', 1, page <= 1),
        nav('anterior', this.t('paginaAnterior'), 'mdi:chevron-left', page - 1, page <= 1),
        nav('siguiente', this.t('paginaSiguiente'), 'mdi:chevron-right', page + 1, page >= pages),
        sinExtremos ? null : nav('ultima', this.t('ultimaPagina'), 'mdi:page-last', pages, page >= pages)),
    ));
  }

  /**
   * Modo «anterior / siguiente con título»: el pie de una hoja de documentación, de un artículo o de
   * un paso de un tutorial. Cada lado es un enlace si tiene `href` y un botón si no lo tiene.
   */
  #pintarPrevNext(): void {
    const lados: HTMLAnchorElement[] = [];
    for (const dir of ['prev', 'next'] as const) {
      const titulo = this.getAttribute(dir) ?? '';
      const href = this.getAttribute(`${dir}-href`) ?? '';
      const a = crearNodo(
        'a',
        { class: `side ${dir}`, part: dir, 'data-dir': dir, hidden: titulo.trim() === '' },
        crearNodo('small', { class: 'label', part: 'label' }),
        crearNodo('span', { class: 'title', part: 'title' }),
      ) as HTMLAnchorElement;
      a.querySelector('.label')!.textContent = this.getAttribute(`${dir}-label`) || (dir === 'prev' ? `← ${this.t('anterior')}` : `${this.t('siguiente')} →`);
      a.querySelector('.title')!.textContent = titulo;
      if (href) {
        a.href = href;
        a.removeAttribute('role');
        a.removeAttribute('tabindex');
      } else {
        a.removeAttribute('href');
        a.setAttribute('role', 'button');
        a.tabIndex = 0;
      }
      a.addEventListener('click', this.#onClick);
      a.addEventListener('keydown', this.#onKey);
      lados.push(a);
    }
    this.#root.replaceChildren(crearNodo(
      'nav',
      { class: 'base', part: 'base', 'aria-label': this.getAttribute('label') || this.t('paginacion') },
      ...lados,
    ));
  }

  #onClick = (e: MouseEvent): void => {
    const a = e.currentTarget as HTMLAnchorElement;
    const direction = a.dataset.dir as PagerDirection;
    const detail: PagerNavigateDetail = { direction, href: a.getAttribute('href') ?? '' };
    if (!emitCancelable(this, 'iswc-pager-navigate', detail) || !detail.href) e.preventDefault();
  };

  /** Sin href el lado es un botón: Enter y Espacio lo activan. */
  #onKey = (e: KeyboardEvent): void => {
    const a = e.currentTarget as HTMLAnchorElement;
    if (a.hasAttribute('href') || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    a.click();
  };

  #pintar(): void {
    const modo = this.modo;
    if (modo === 'prev-next') {
      this.#abort?.abort();
      this.#pintarPrevNext();
      return;
    }
    if (modo === 'range') {
      this.#abort?.abort();
      this.#pintarRango();
      return;
    }
    const { page, pages, disabled } = this;
    const t = this.textos;
    const variante = this.getAttribute('variant') || 'filled';
    const colorBruto = this.getAttribute('color');
    const color = colorBruto && INTENT.includes(colorBruto) ? colorBruto : 'brand';
    const numeros = Array.from({ length: pages }, (_, i) => i + 1).map((item) => item === page
      ? this.#boton('pagina', { variant: variante, color, 'aria-current': 'page', 'aria-label': rellenar(t.pagina, item) }, null, String(item))
      : this.#boton('pagina', { variant: 'text', 'aria-label': rellenar(t.irA, item), disabled }, () => this.#ir(item), String(item)));
    const carril = crearNodo(
      'div',
      { class: 'carril', part: 'carril' },
      this.#boton('flecha flecha-prev', { variant: 'text', color, 'aria-label': t.izquierda, disabled }, () => this.#mover(-1), crearNodo('iswc-icon', { icon: 'mdi:chevron-left' })),
      crearNodo('div', { class: 'pista', part: 'pista', role: 'group' }, ...numeros),
      this.#boton('flecha flecha-next', { variant: 'text', color, 'aria-label': t.derecha, disabled }, () => this.#mover(1), crearNodo('iswc-icon', { icon: 'mdi:chevron-right' })),
    );
    this.#root.replaceChildren(crearNodo(
      'nav',
      { class: 'base', part: 'base', 'aria-label': this.getAttribute('label') || this.t('paginacion') },
      crearNodo('span', { class: 'resumen', part: 'resumen', 'aria-live': 'polite', 'aria-atomic': 'true' }, rellenar(t.resumen, page, pages)),
      carril,
      this.#selector(),
    ));
    this.#ligar();
  }

  /** Flechas, Shift+rueda y arrastre táctil recorren la pista. El número cambia la página. */
  #ligar(): void {
    this.#abort?.abort();
    const ac = new AbortController();
    this.#abort = ac;
    const gen = ++this.#gen;
    const pista = this.#root.querySelector<HTMLElement>('.pista');
    if (!pista) return;
    const { signal } = ac;
    pista.addEventListener('scroll', () => this.#flechas(pista), { signal, passive: true });
    pista.addEventListener('wheel', (ev) => {
      const lateral = ev.shiftKey || Math.abs(ev.deltaX) > Math.abs(ev.deltaY);
      if (!lateral) return;
      const dx = ev.shiftKey && Math.abs(ev.deltaY) >= Math.abs(ev.deltaX) ? ev.deltaY : ev.deltaX;
      if (!dx) return;
      ev.preventDefault();
      pista.scrollLeft += dx;
    }, { signal, passive: false });
    this.#arrastre(pista, signal);
    requestAnimationFrame(() => { if (gen === this.#gen) this.#centrar(pista); });
  }

  /** Arrastre táctil con inercia; un arrastre real no cuenta como clic sobre un número. */
  #arrastre(pista: HTMLElement, signal: AbortSignal): void {
    let id = -1;
    let origen = 0;
    let inicio = 0;
    let ultimoX = 0;
    let ultimoT = 0;
    let vel = 0;
    let inercia = 0;
    const frenar = (): void => {
      if (inercia) cancelAnimationFrame(inercia);
      inercia = 0;
    };
    pista.addEventListener('pointerdown', (ev) => {
      if (ev.pointerType === 'mouse' || this.disabled) return;
      frenar();
      id = ev.pointerId;
      origen = ultimoX = ev.clientX;
      inicio = pista.scrollLeft;
      ultimoT = ev.timeStamp;
      vel = 0;
      pista.setPointerCapture(id);
    }, { signal });
    pista.addEventListener('pointermove', (ev) => {
      if (ev.pointerId !== id) return;
      const dt = ev.timeStamp - ultimoT;
      if (dt > 0) vel = (ev.clientX - ultimoX) / dt;
      ultimoX = ev.clientX;
      ultimoT = ev.timeStamp;
      pista.scrollLeft = inicio - (ev.clientX - origen);
    }, { signal });
    pista.addEventListener('pointerup', (ev) => {
      if (ev.pointerId !== id) return;
      const movido = Math.abs(ev.clientX - origen);
      id = -1;
      if (movido > 6) {
        const cortar = (click: Event): void => {
          click.stopPropagation();
          click.preventDefault();
        };
        pista.addEventListener('click', cortar, { capture: true, once: true });
      }
      if (Math.abs(vel) < 0.04) return;
      let paso = vel * 16;
      const correr = (): void => {
        pista.scrollLeft -= paso;
        paso *= 0.92;
        inercia = Math.abs(paso) > 0.4 ? requestAnimationFrame(correr) : 0;
      };
      inercia = requestAnimationFrame(correr);
    }, { signal });
    pista.addEventListener('pointercancel', (ev) => {
      if (ev.pointerId === id) id = -1;
      frenar();
    }, { signal });
    signal.addEventListener('abort', frenar);
  }

  #mover(dir: number): void {
    const pista = this.#root.querySelector<HTMLElement>('.pista');
    if (!pista || this.disabled) return;
    pista.scrollBy({ left: dir * Math.max(pista.clientWidth * 0.85, 1), behavior: 'smooth' });
  }

  #centrar(pista: HTMLElement): void {
    const actual = pista.querySelector<HTMLElement>('[aria-current="page"]');
    if (actual) {
      const caja = pista.getBoundingClientRect();
      const chip = actual.getBoundingClientRect();
      const izq = chip.left - caja.left + pista.scrollLeft;
      pista.scrollLeft = Math.max(0, izq - (pista.clientWidth - chip.width) / 2);
    }
    this.#flechas(pista);
  }

  #flechas(pista: HTMLElement): void {
    const prev = this.#root.querySelector<HTMLElement>('.flecha-prev');
    const next = this.#root.querySelector<HTMLElement>('.flecha-next');
    if (!prev || !next) return;
    const marcar = (nodo: HTMLElement, visible: boolean): void => {
      nodo.classList.toggle('oculta', !visible);
      nodo.toggleAttribute('aria-hidden', !visible);
      nodo.toggleAttribute('disabled', !visible || this.disabled);
    };
    marcar(prev, pista.scrollLeft > 1);
    marcar(next, pista.scrollLeft + pista.clientWidth < pista.scrollWidth - 1);
  }
}

define(IswcPagination, 'IswcPagination');

/**
 * <iswc-pager> — Alias de <iswc-pagination>: la MISMA pieza con el modo `prev-next` ya fijado
 * (anterior / siguiente con el título de cada una). El tag viejo sigue enrutando.
 */
class IswcPager extends IswcPagination {
  static override tag = 'iswc-pager';

  /** El alias es la misma pieza con el modo prev-next ya fijado. */
  protected override modoPorDefecto(): PaginationModo { return 'prev-next'; }
}

define(IswcPager, true);
