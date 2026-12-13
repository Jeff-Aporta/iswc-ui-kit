// @contexto INDICE.md · src/components/forms/date-range-picker.md
import { emit, IswcElement, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { observarIdioma, registrarTerminos, resolverLocale, termino } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import {
  addMonths,
  daysInMonth,
  isoOf,
  monthKey,
  monthLabels,
  parseISO,
  startOfMonth,
  toISO,
} from './utils/date-utils.js';
import { limiteInferior, limiteSuperior, mesAncla, mesesDelRango } from './utils/rango-meses.js';
import './date-picker.js';
import css from 'iswc:css';
import { type DateRangePickerEventos } from './schemas.ts';

/**
 * <iswc-date-range-picker> — Rango de fechas en UN scroll continuo.
 *
 * Los meses del rango visible (min/max) se apilan en un solo contenedor que se
 * desplaza en vertical (por defecto) o en horizontal (orientation="horizontal").
 * Cada mes es un <iswc-date-picker mode="range"> sin marco, sin flechas y sin
 * los selects de mes y año: el encabezado lo pone este componente, fijo
 * (sticky), y un separador marca el cambio de año.
 *
 * El rango vive aquí y se empuja a todos los meses, así que el segundo clic
 * puede caer en cualquier mes y la banda se pinta continua aunque el rango
 * cruce meses y años.
 *
 * Atributos: value ("inicio/fin"), min, max (ISO; por defecto 12 meses atrás
 *            y 12 adelante), orientation (vertical|horizontal), month (ancla
 *            yyyy-mm), shortcuts ("this-week last-7-days …" | "none"), locale,
 *            first-day-of-week, weekday-width, show-outside-days,
 *            show-week-numbers, disable-past, disable-future, disabled-dates,
 *            disabled-days, disabled, readonly
 * Slots: shortcut (atajos propios con data-range="inicio/fin")
 * Events: iswc-change { start, end } · iswc-month-change { month }
 */

(() => {
  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = /* html */ `
    <div part="base" class="base">
      <div part="shortcuts" class="shortcuts" role="group" hidden>
        <div class="presets"></div>
        <slot name="shortcut"></slot>
      </div>
      <div part="scroll" class="scroll">
        <div part="months" class="months"></div>
      </div>
    </div>
  `;

  const OBSERVED: string[] = [
    'value', 'min', 'max', 'orientation', 'month', 'shortcuts', 'locale',
    'first-day-of-week', 'weekday-width', 'show-outside-days',
    'show-week-numbers', 'disable-past', 'disable-future', 'disabled-dates',
    'disabled-days', 'disabled', 'readonly',
  ];

  /** Atributos que se copian tal cual a cada mes. */
  const MIRRORED: string[] = [
    'locale', 'first-day-of-week', 'weekday-width', 'show-outside-days',
    'show-week-numbers', 'disable-past', 'disable-future', 'disabled-dates',
    'disabled-days', 'disabled', 'readonly',
  ];

  registrarTerminos('es', {
    atajos: 'Atajos',
    esteAnio: 'Este año',
    estaSemana: 'Esta semana',
    mesActual: 'Mes actual',
    mesSiguiente: 'Mes siguiente',
    restablecer: 'Limpiar',
    semanaPasada: 'Semana pasada',
    ultimos7Dias: 'Últimos 7 días',
  });

  /** Atajo → clave del término (`core/localize.ts`; el inglés vive en `core/i18n/en.ts`). */
  const TERMINO_ATAJO: Record<string, string> = {
    'this-week': 'estaSemana',
    'last-week': 'semanaPasada',
    'last-7-days': 'ultimos7Dias',
    'current-month': 'mesActual',
    'next-month': 'mesSiguiente',
    'this-year': 'esteAnio',
    reset: 'restablecer',
  };

  const PRESETS: string[] = Object.keys(TERMINO_ATAJO);

  function shift(date: Date, days: number): Date {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
  }

  /** Lunes de la semana de `date` (los atajos siguen la semana ISO). */
  function weekStart(date: Date): Date {
    return shift(date, -((date.getDay() + 6) % 7));
  }

  function endOfMonth(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0);
  }

  function presetRange(key: string | undefined): [string, string] | null {
    const today = new Date();
    switch (key) {
      case 'this-week': {
        const from = weekStart(today);
        return [toISO(from), toISO(shift(from, 6))];
      }
      case 'last-week': {
        const from = shift(weekStart(today), -7);
        return [toISO(from), toISO(shift(from, 6))];
      }
      case 'last-7-days':
        return [toISO(shift(today, -6)), toISO(today)];
      case 'current-month':
        return [toISO(startOfMonth(today)), toISO(endOfMonth(today))];
      case 'next-month': {
        const next = addMonths(today, 1);
        return [toISO(next), toISO(endOfMonth(next))];
      }
      case 'this-year':
        return [`${today.getFullYear()}-01-01`, `${today.getFullYear()}-12-31`];
      default:
        return null;
    }
  }

  /** Un mes del rango, con su seccion en el DOM. */
  interface Seccion {
    key: string;
    el: HTMLElement;
    head: HTMLElement;
    body: HTMLElement;
    picker: HTMLElement | null;
  }

  class IswcDateRangePicker extends IswcElement {
    static override tag = 'iswc-date-range-picker';
    declare static events: DateRangePickerEventos;
    static override css = css;
    static override deps = ['iswc-button'];

    static override observed = [...OBSERVED, 'bg', 'border-color'];

    #shortcuts!: HTMLElement;
    #presets!: HTMLElement;
    #scroll!: HTMLElement;
    #months!: HTMLElement;
    #secciones = new Map<string, Seccion>();
    #observador: IntersectionObserver | null = null;
    /** Mes al que se desplaza el scroll (yyyy-mm). */
    #anchor = '';
    /** Mes que se ve arriba del scroll (yyyy-mm). */
    #mesVisible = '';
    /** El ancla ya se alineo con el alto real de los meses. */
    #alineado = false;
    #rafScroll = 0;

    constructor() {
      super();
      const shadow = this.shadowRoot!;
      shadow.appendChild(TEMPLATE.content.cloneNode(true));
      this.#shortcuts = shadow.querySelector<HTMLElement>('.shortcuts')!;
      this.#presets = shadow.querySelector<HTMLElement>('.presets')!;
      this.#scroll = shadow.querySelector<HTMLElement>('.scroll')!;
      this.#months = shadow.querySelector<HTMLElement>('.months')!;
      this.#shortcuts.addEventListener('click', this.#onShortcut);
      this.#scroll.addEventListener('scroll', this.#onScroll, { passive: true });
    }

    /** `locale` publico puede ser undefined (API previa), asi que no hereda de `IswcReactive`: se inscribe aparte en el
     *  observador de idioma para repintar los atajos al cambiar `lang` o al llegar un diccionario. */
    #idioma = {
      solicitarRender: (): void => {
        this.#renderShortcuts();
        this.#markActiveShortcut();
        this.#renderEncabezados();
      },
    };

    override onConnected(): void {
      this.dataset.orientation = this.orientation;
      this.#anchor = this.#anchorFromState();
      this.#renderMeses();
      this.#renderShortcuts();
      this.#sync();
      observarIdioma(this.#idioma, true);
      this.#scrollToAnchor('auto');
    }

    override onDisconnected(): void {
      observarIdioma(this.#idioma, false);
      this.#observador?.disconnect();
      this.#observador = null;
    }

    override onAttributeChanged(name: string, _oldVal: string | null, newVal: string | null): void {
      if (name === 'value') this.#anchor = this.#anchorFromState();
      if (name === 'orientation') {
        this.dataset.orientation = this.orientation;
        this.#observador?.disconnect();
        this.#observador = null;
        this.#renderMeses();
      }
      if (name === 'min' || name === 'max' || name === 'month') this.#renderMeses();
      if (name === 'shortcuts' || name === 'locale') this.#renderShortcuts();
      this.#sync();
    }

    /* ── API ──────────────────────────────────────────────────────────── */

    get value(): string { return this.getAttribute('value') ?? ''; }
    set value(v: string | number | null | undefined) { v ? this.setAttribute('value', String(v)) : this.removeAttribute('value'); }

    get start(): string | null { return this.#parts()[0]; }
    get end(): string | null { return this.#parts()[1]; }

    /** Limite inferior del rango (ISO). Por defecto: 12 meses atras. */
    get min(): string { return this.#limiteMin(); }
    set min(v: string | null) { v ? this.setAttribute('min', v) : this.removeAttribute('min'); }

    /** Limite superior del rango (ISO). Por defecto: 12 meses adelante. */
    get max(): string { return this.#limiteMax(); }
    set max(v: string | null) { v ? this.setAttribute('max', v) : this.removeAttribute('max'); }

    /** Direccion del scroll: vertical (por defecto) u horizontal. */
    get orientation(): 'vertical' | 'horizontal' {
      return this.getAttribute('orientation') === 'horizontal' ? 'horizontal' : 'vertical';
    }
    set orientation(v: string) { this.setAttribute('orientation', v === 'horizontal' ? 'horizontal' : 'vertical'); }

    get locale(): string | undefined { return this.getAttribute('locale') || document.documentElement.lang || undefined; }
    set locale(v: string | null) { v ? this.setAttribute('locale', v) : this.removeAttribute('locale'); }

    /** Mes al que se desplaza el scroll, `yyyy-mm`. */
    get month(): string { return this.#anchor; }
    set month(v: string | number) { this.setAttribute('month', String(v)); }

    get disabled(): boolean { return this.hasAttribute('disabled'); }
    set disabled(v: boolean) { this.toggleAttribute('disabled', !!v); }

    get readonly(): boolean { return this.hasAttribute('readonly'); }
    set readonly(v: boolean) { this.toggleAttribute('readonly', !!v); }

    clear(): void {
      this.removeAttribute('value');
      emit(this, 'iswc-change', { start: null, end: null });
    }

    /** Desplaza el scroll hasta el mes de una fecha (o al ancla actual). */
    scrollToMonth(iso: string): void {
      const d = parseISO(iso);
      if (!d) return;
      const key = monthKey(d);
      const sec = this.#secciones.get(key);
      if (!sec) return;
      this.#anchor = key;
      this.#scrollToAnchor('smooth');
    }

    /* ── Interno: el rango de meses ───────────────────────────────────── */

    #parts(): [string | null, string | null] {
      const [a, b] = this.value.split(/\s*[/,|]\s*/).filter(Boolean);
      return [a && parseISO(a) ? a : null, b && parseISO(b) ? b : null];
    }

    /** Primer dia del rango: el atributo `min` o, por defecto, hace 12 meses. */
    #limiteMin(): string {
      return limiteInferior(this.getAttribute('min'));
    }

    /** Ultimo dia del rango: el atributo `max` o, por defecto, dentro de 12 meses. */
    #limiteMax(): string {
      return limiteSuperior(this.getAttribute('max'));
    }

    /** Primer mes visible (`yyyy-mm`). */
    #primerMes(): string {
      const d = parseISO(this.#limiteMin());
      return monthKey(d || startOfMonth(new Date()));
    }

    /** Ultimo mes visible (`yyyy-mm`). */
    #ultimoMes(): string {
      const d = parseISO(this.#limiteMax());
      return monthKey(d || startOfMonth(new Date()));
    }

    /** Lista de meses visibles, del primero al ultimo. */
    #listaMeses(): string[] {
      return mesesDelRango(this.getAttribute('min'), this.getAttribute('max'));
    }

    #anchorFromState(): string {
      return mesAncla(this.value, this.getAttribute('month'));
    }

    /* ── Interno: el DOM de los meses ─────────────────────────────────── */

    #renderMeses(): void {
      this.#alineado = false;
      const lista = this.#listaMeses();
      const idioma = this.locale ?? '';
      const meses = lista.map((key: string) => {
        const d = parseISO(`${key}-01`);
        const year = d ? d.getFullYear() : 0;
        const month = d ? d.getMonth() : 0;
        return { key, year, month, etiqueta: monthLabels(idioma, { width: 'long', year })[month] ?? key };
      });

      const nodos: Node[] = [];
      const nuevas = new Map<string, Seccion>();
      let anioPrevio = -1;
      for (const mes of meses) {
        if (mes.year !== anioPrevio) {
          anioPrevio = mes.year;
          nodos.push(this.#separadorAnio(mes.year));
        }
        const sec = this.#seccion(mes.key);
        sec.head.textContent = `${mes.etiqueta} ${mes.year}`;
        nuevas.set(mes.key, sec);
        nodos.push(sec.el);
      }

      // Las secciones que se quedan sin mes se desmontan (su picker tambien).
      for (const [key, sec] of this.#secciones) {
        if (!nuevas.has(key)) {
          this.#desmontar(sec);
          sec.el.remove();
        }
      }
      this.#secciones = nuevas;
      this.#months.replaceChildren(...nodos);
      this.#observar();
      this.#sync();
    }

    #separadorAnio(year: number): HTMLElement {
      const sep = document.createElement('div');
      sep.className = 'year-sep';
      sep.setAttribute('part', 'year-separator');
      const antes = document.createElement('span');
      antes.className = 'year-sep-line';
      const label = document.createElement('span');
      label.className = 'year-sep-label';
      label.textContent = String(year);
      const despues = document.createElement('span');
      despues.className = 'year-sep-line';
      sep.append(antes, label, despues);
      return sep;
    }

    /** Crea (o reutiliza) la seccion de un mes. */
    #seccion(key: string): Seccion {
      const existente = this.#secciones.get(key);
      if (existente) return existente;
      const el = document.createElement('section');
      el.className = 'month';
      el.setAttribute('part', 'month');
      el.dataset.month = key;
      const head = document.createElement('div');
      head.className = 'month-head';
      head.setAttribute('part', 'month-header');
      const body = document.createElement('div');
      body.className = 'month-body';
      el.append(head, body);
      return { key, el, head, body, picker: null };
    }

    /** Vuelve a pintar los encabezados (cambio de idioma). */
    #renderEncabezados(): void {
      const idioma = this.locale ?? '';
      for (const sec of this.#secciones.values()) {
        const d = parseISO(`${sec.key}-01`);
        if (!d) continue;
        const year = d.getFullYear();
        const etiqueta = monthLabels(idioma, { width: 'long', year })[d.getMonth()] ?? sec.key;
        sec.head.textContent = `${etiqueta} ${year}`;
      }
    }

    /* ── Interno: los meses dentro del scroll ─────────────────────────── */

    #observar(): void {
      this.#observador?.disconnect();
      const horizontal = this.orientation === 'horizontal';
      this.#observador = new IntersectionObserver((entries: IntersectionObserverEntry[]) => {
        for (const entry of entries) {
          const sec = this.#seccionDe(entry.target as HTMLElement);
          if (!sec) continue;
          if (entry.isIntersecting) this.#montar(sec);
          else this.#desmontar(sec);
        }
      }, {
        root: this.#scroll,
        rootMargin: horizontal ? '0px 150%' : '150% 0px',
      });
      for (const sec of this.#secciones.values()) this.#observador.observe(sec.el);
    }

    #seccionDe(el: HTMLElement): Seccion | undefined {
      for (const sec of this.#secciones.values()) {
        if (sec.el === el) return sec;
      }
      return undefined;
    }

    /** Monta el calendario de un mes (carga perezosa). */
    #montar(sec: Seccion): void {
      if (sec.picker) return;
      const picker = document.createElement('iswc-date-picker');
      picker.setAttribute('mode', 'range');
      picker.setAttribute('frameless', '');
      picker.setAttribute('nav', 'none');
      picker.setAttribute('views', 'day');
      picker.setAttribute('fixed-weeks', '');
      picker.setAttribute('month', sec.key);
      picker.addEventListener('iswc-change', this.#onPickerChange);
      picker.addEventListener('iswc-day-hover', this.#onPickerHover);
      picker.addEventListener('iswc-day-focus', this.#onPickerFocus);
      // Los eventos de los hijos no son API de iswc-date-range-picker.
      for (const type of ['iswc-view-change', 'iswc-day-hover', 'iswc-day-focus', 'iswc-month-change']) {
        picker.addEventListener(type, (e: Event) => e.stopPropagation());
      }
      sec.picker = picker;
      sec.body.appendChild(picker);
      this.#syncPicker(picker, sec.key);
      this.#medirAlto();
    }

    /** Desmonta el calendario de un mes (el mes sigue occupying su sitio). */
    #desmontar(sec: Seccion): void {
      if (!sec.picker) return;
      sec.picker.remove();
      sec.picker = null;
    }

    /**
     * Todos los meses miden lo mismo (el calendario fuerza semanas fijas): se mide
     * uno y se deja como alto minimo, para que el scroll no salte al montar.
     * El alto va al host (asi lo heredan el scroll y los meses) y, la primera
     * vez, se vuelve a alinear el ancla: hasta medir, el mes se desplaza mal.
     */
    #medirAlto(): void {
      requestAnimationFrame(() => {
        const sec = [...this.#secciones.values()].find((s: Seccion) => s.picker);
        if (!sec) return;
        const alto = sec.el.offsetHeight;
        if (!alto) return;
        const fuente = parseFloat(getComputedStyle(this).fontSize) || 16;
        this.style.setProperty('--iswc-month-h', `${(alto / fuente).toFixed(3)}em`);
        if (this.#alineado) return;
        this.#alineado = true;
        this.#scrollToAnchor('auto');
      });
    }

    /* ── Interno: el rango y los meses ────────────────────────────────── */

    /** Empuja valor, limites y opciones a un mes concreto. */
    #syncPicker(picker: HTMLElement, key: string): void {
      picker.setAttribute('month', key);
      const value = this.value;
      if (value) picker.setAttribute('value', value);
      else picker.removeAttribute('value');
      picker.setAttribute('min', this.#limiteMin());
      picker.setAttribute('max', this.#limiteMax());
      for (const name of MIRRORED) {
        const v = this.getAttribute(name);
        if (v == null) picker.removeAttribute(name);
        else picker.setAttribute(name, v);
      }
    }

    #sync(): void {
      for (const sec of this.#secciones.values()) {
        if (sec.picker) this.#syncPicker(sec.picker, sec.key);
      }
      this.#pintarRango();
      this.#markActiveShortcut();
    }

    /** Marca los meses que toca el rango: la banda se ve continua. */
    #pintarRango(): void {
      const [start, end] = this.#parts();
      const desde = start ?? null;
      const hasta = end ?? null;
      for (const sec of this.#secciones.values()) {
        const d = parseISO(`${sec.key}-01`);
        if (!d) continue;
        const primero = isoOf(d.getFullYear(), d.getMonth(), 1);
        const ultimo = isoOf(d.getFullYear(), d.getMonth(), daysInMonth(d.getFullYear(), d.getMonth()));
        const dentro = !!desde && !!hasta && primero <= hasta && ultimo >= desde;
        const completo = dentro && primero >= desde && ultimo <= hasta;
        sec.el.toggleAttribute('data-in-range', dentro);
        sec.el.toggleAttribute('data-range-full', completo);
        sec.el.toggleAttribute('data-range-edge', dentro && !completo);
      }
    }

    #onScroll = (): void => {
      if (this.#rafScroll) return;
      this.#rafScroll = requestAnimationFrame(() => {
        this.#rafScroll = 0;
        this.#avisarMesVisible();
      });
    };

    /** El mes que queda pegado arriba del scroll (para `iswc-month-change`). */
    #avisarMesVisible(): void {
      const horizontal = this.orientation === 'horizontal';
      const pos = horizontal ? this.#scroll.scrollLeft : this.#scroll.scrollTop;
      let visible = '';
      for (const sec of this.#secciones.values()) {
        const inicio = horizontal ? sec.el.offsetLeft : sec.el.offsetTop;
        if (inicio <= pos + 1) visible = sec.key;
        else break;
      }
      if (!visible) visible = this.#primerMes();
      if (visible === this.#mesVisible) return;
      this.#mesVisible = visible;
      emit(this, 'iswc-month-change', { month: visible });
    }

    #scrollToAnchor(behavior: ScrollBehavior): void {
      const sec = this.#secciones.get(this.#anchor);
      if (!sec) return;
      const horizontal = this.orientation === 'horizontal';
      // El alto real de un mes se mide al montarlo: hasta entonces los meses
      // miden su alto de reserva y el desplazamiento caeria en el mes equivocado.
      this.#montar(sec);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const destino = horizontal ? sec.el.offsetLeft : sec.el.offsetTop;
          this.#scroll.scrollTo({
            [horizontal ? 'left' : 'top']: destino,
            behavior,
          });
          this.#mesVisible = this.#anchor;
        });
      });
    }

    /** Deja el mes a la vista con el menor desplazamiento posible. */
    #scrollToKey(key: string): void {
      const sec = this.#secciones.get(key);
      if (!sec) return;
      const horizontal = this.orientation === 'horizontal';
      const inicio = horizontal ? sec.el.offsetLeft : sec.el.offsetTop;
      const alto = horizontal ? sec.el.offsetWidth : sec.el.offsetHeight;
      const visto = horizontal ? this.#scroll.scrollLeft : this.#scroll.scrollTop;
      const tamano = horizontal ? this.#scroll.clientWidth : this.#scroll.clientHeight;
      let destino = visto;
      if (inicio < visto) destino = inicio;
      else if (inicio + alto > visto + tamano) destino = inicio + alto - tamano;
      if (destino === visto) return;
      this.#scroll.scrollTo({ [horizontal ? 'left' : 'top']: destino, behavior: 'auto' });
    }

    /* ── Interno: los atajos ──────────────────────────────────────────── */

    #renderShortcuts(): void {
      const raw = (this.getAttribute('shortcuts') || '').trim().toLowerCase();
      const keys = raw === 'none' || raw === ''
        ? []
        : raw.split(/[\s,]+/).filter((k: string) => PRESETS.includes(k));
      const idioma = resolverLocale(this, this.getAttribute('locale'));

      this.#presets.replaceChildren(...keys.map((key: string) => {
        const btn = document.createElement('iswc-button');
        btn.setAttribute('variant', 'outlined');
        btn.setAttribute('color', key === 'reset' ? 'neutral' : 'brand');
        btn.setAttribute('pill', '');
        btn.dataset.preset = key;
        btn.textContent = termino(idioma, TERMINO_ATAJO[key] ?? key);
        return btn;
      }));

      const custom = this.querySelectorAll<HTMLElement>('[slot="shortcut"]').length;
      this.#shortcuts.hidden = keys.length === 0 && custom === 0;
      this.#shortcuts.setAttribute('aria-label', termino(idioma, 'atajos'));
    }

    /** Resalta el atajo cuyo rango coincide con la seleccion actual. */
    #markActiveShortcut(): void {
      const current = this.#parts().join('/');
      for (const btn of Array.from(this.#presets.children) as HTMLElement[]) {
        const range = presetRange(btn.dataset.preset);
        const on = !!range && range.join('/') === current;
        btn.toggleAttribute('data-active', on);
        btn.setAttribute('variant', on ? 'filled' : 'outlined');
      }
    }

    #applyRange(start: string | null, end: string | null, source: string): void {
      if (this.disabled || this.readonly) return;
      if (!start) this.removeAttribute('value');
      else this.setAttribute('value', end ? `${start}/${end}` : start);
      this.#anchor = this.#anchorFromState();
      this.#sync();
      emit(this, 'iswc-change', { start: start || null, end: end || null, source });
    }

    /* ── Eventos de los meses ─────────────────────────────────────────── */

    #onPickerChange = (e: Event): void => {
      e.stopPropagation();
      const detail = (e as CustomEvent<{ start: string | null; end: string | null }>).detail;
      const { start, end } = detail;
      // El ancla no se mueve al elegir: el usuario esta mirando estos meses.
      const keep = this.#anchor;
      if (!start) this.removeAttribute('value');
      else this.setAttribute('value', end ? `${start}/${end}` : start);
      this.#anchor = keep;
      this.#sync();
      emit(this, 'iswc-change', { start: start || null, end: end || null, source: 'calendar' });
    };

    #onPickerHover = (e: Event): void => {
      const detail = (e as CustomEvent<{ iso: string | null }>).detail;
      const iso = detail?.iso || null;
      for (const sec of this.#secciones.values()) {
        if (!sec.picker) continue;
        if (iso) sec.picker.setAttribute('preview-to', iso);
        else sec.picker.removeAttribute('preview-to');
      }
    };

    /** El teclado pide un dia de otro mes: se monta ese mes y se lleva el foco. */
    #onPickerFocus = (e: Event): void => {
      e.stopPropagation();
      const detail = (e as CustomEvent<{ iso: string }>).detail;
      const iso = detail?.iso;
      const d = iso ? parseISO(iso) : null;
      if (!d) return;
      const sec = this.#secciones.get(monthKey(d));
      if (!sec) return;
      this.#montar(sec);
      if (!sec.picker) return;
      this.#scrollToKey(sec.key);
      (sec.picker as HTMLElement & { focusDate?: (iso: string) => void }).focusDate?.(iso);
    };

    #onShortcut = (e: Event): void => {
      const target = e.target as Element | null;
      const btn = target?.closest('[data-preset], [data-range]') as HTMLElement | null;
      if (!btn) return;
      if (btn.dataset.preset === 'reset') {
        this.#applyRange(null, null, 'shortcut');
        return;
      }
      const range = btn.dataset.range
        ? btn.dataset.range.split(/\s*[/,|]\s*/)
        : presetRange(btn.dataset.preset);
      if (!range) return;
      const [start, end] = range;
      const startDate = start ? parseISO(start) : null;
      this.#anchor = monthKey(startDate || new Date());
      this.#applyRange(start ?? null, end ?? null, 'shortcut');
      this.#scrollToAnchor('smooth');
    };
  }

  define(IswcDateRangePicker, 'IswcDateRangePicker');
})();
