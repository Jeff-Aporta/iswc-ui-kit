// @contexto INDICE.md · src/components/forms/time-clock.md
import { emit, IswcElement, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { formatTime, from12Hour, pad, parseTime, to12Hour, toTime, uses12Hour } from './utils/date-utils.js';
import { type Meridiem, type OptionInput, type ParsedTime, type RingItem, type TimeClockView as View, type CommitOpts, type PickOpts, type TimeClockEventos } from './schemas.ts';
import css from 'iswc:css';

/**
 * <iswc-time-clock> — El reloj para elegir hora: UNA pieza con dos modos.
 *
 * `mode="analog"` dibuja el disco (MUI TimeClock): vistas encadenadas de horas, minutos y
 * segundos, con la mano arrastrable. `mode="digital"` dibuja la lista o las columnas
 * (MUI DigitalClock y MultiSectionDigitalClock).
 *
 * Atributos: value (HH:mm[:ss]), mode (analog|digital), view (hours|minutes|seconds),
 *            layout (list|sections), ampm, hour24, seconds, minutes-step, step,
 *            min-time, max-time, skip-disabled, locale, disabled, readonly
 * Events: iswc-change { value } · iswc-view-change { view }
 */

(() => {
  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = /* html */ `
    <div part="base" class="base">
      <div class="analog" part="analog">
        <div part="header" class="header">
          <button type="button" class="unit" data-view="hours" part="hours">--</button>
          <span class="sep">:</span>
          <button type="button" class="unit" data-view="minutes" part="minutes">--</button>
          <span class="sep secs" hidden>:</span>
          <button type="button" class="unit secs" data-view="seconds" part="seconds" hidden>--</button>
          <div class="meridiem" hidden role="group" aria-label="AM / PM">
            <button type="button" class="mer" data-mer="AM">AM</button>
            <button type="button" class="mer" data-mer="PM">PM</button>
          </div>
        </div>
        <div part="clock" class="clock" role="slider" tabindex="0" aria-orientation="horizontal">
          <div class="hand" part="hand"><span class="knob"></span></div>
          <span class="center"></span>
          <div class="ring outer"></div>
          <div class="ring inner" hidden></div>
        </div>
      </div>
      <div class="digital" part="digital" hidden></div>
    </div>
  `;

  const OBSERVED = [
    'value', 'mode', 'view', 'layout', 'step', 'minutes-step', 'seconds',
    'ampm', 'hour24', 'min-time', 'max-time', 'skip-disabled', 'locale',
    'disabled', 'readonly',
  ];

  const VIEWS: readonly View[] = ['hours', 'minutes', 'seconds'];

  class IswcTimeClock extends IswcElement {
    static override tag = 'iswc-time-clock';
    declare static events: TimeClockEventos;
    static override css = css;

    static override observed = [...OBSERVED, 'size', 'face-color', 'clock-height'];

    #analog!: HTMLElement;
    #digital!: HTMLElement;
    #clock!: HTMLElement;
    #hand!: HTMLElement;
    #outer!: HTMLElement;
    #inner!: HTMLElement;
    #units: HTMLElement[] = [];
    #meridiem!: HTMLElement;
    #dragging = false;

    constructor() {
      super();
      const shadow = this.shadowRoot!;
      shadow.appendChild(TEMPLATE.content.cloneNode(true));
      this.#analog = shadow.querySelector<HTMLElement>('.analog')!;
      this.#digital = shadow.querySelector<HTMLElement>('.digital')!;
      this.#clock = shadow.querySelector<HTMLElement>('.clock')!;
      this.#hand = shadow.querySelector<HTMLElement>('.hand')!;
      this.#outer = shadow.querySelector<HTMLElement>('.ring.outer')!;
      this.#inner = shadow.querySelector<HTMLElement>('.ring.inner')!;
      this.#units = [...shadow.querySelectorAll<HTMLElement>('.unit')];
      this.#meridiem = shadow.querySelector<HTMLElement>('.meridiem')!;
      shadow.querySelector<HTMLElement>('.header')!.addEventListener('click', this.#onHeader);
      this.#clock.addEventListener('pointerdown', this.#onPointerDown);
      this.#clock.addEventListener('pointermove', this.#onPointerMove);
      this.#clock.addEventListener('pointerup', this.#onPointerUp);
      this.#clock.addEventListener('pointercancel', this.#onPointerUp);
      this.#clock.addEventListener('keydown', this.#onKey);
      this.#digital.addEventListener('click', this.#onOptionClick);
      this.#digital.addEventListener('keydown', this.#onOptionKey);
    }

    override onConnected(): void {
      // El modo por defecto se fija al conectar (nunca en el constructor: el DOM prohibe atributos ahí).
      if (!this.hasAttribute('mode')) this.setAttribute('mode', this.modoPorDefecto());
      if (!this.hasAttribute('view')) this.setAttribute('view', 'hours');
      this.#render();
      this.scrollToSelection();
    }

    /** El modo por defecto de la pieza (el alias del reloj digital lo fija en `digital`). */
    protected modoPorDefecto(): 'analog' | 'digital' { return 'analog'; }

    override onAttributeChanged(name: string, _oldVal: string | null, _newVal: string | null): void {
      if (name === 'view' && this.mode === 'analog') emit(this, 'iswc-view-change', { view: this.view });
      this.#render();
      if (name === 'value') this.scrollToSelection();
    }

    /* ── API ──────────────────────────────────────────────────────────── */

    get value(): string { return this.getAttribute('value') ?? ''; }
    set value(v: string) { v ? this.setAttribute('value', String(v)) : this.removeAttribute('value'); }

    /** El modo del reloj: `analog` (el disco) o `digital` (la lista o las columnas). */
    get mode(): 'analog' | 'digital' { return this.getAttribute('mode') === 'digital' ? 'digital' : 'analog'; }
    set mode(v: 'analog' | 'digital') { this.setAttribute('mode', v); }

    /** Vista del disco (solo en modo analog): `hours`, `minutes` o `seconds`. */
    get view(): View {
      const v = this.getAttribute('view') ?? '';
      if (v === 'seconds' && !this.seconds) return 'minutes';
      return (VIEWS as readonly string[]).includes(v) ? (v as View) : 'hours';
    }
    set view(v: View) { this.setAttribute('view', v); }

    /** La forma del reloj digital: `list` (una columna de horas) o `sections` (columnas por unidad). */
    get layout(): 'list' | 'sections' { return this.getAttribute('layout') === 'sections' ? 'sections' : 'list'; }
    set layout(v: 'list' | 'sections') { this.setAttribute('layout', v === 'sections' ? 'sections' : 'list'); }

    /** 12 horas: por defecto lo decide el locale, `ampm`/`hour24` lo fuerzan. */
    get ampm(): boolean {
      if (this.hasAttribute('hour24')) return false;
      if (this.hasAttribute('ampm')) return this.getAttribute('ampm') !== 'false';
      return uses12Hour(this.locale ?? '') as boolean;
    }
    set ampm(v: boolean) { this.toggleAttribute('ampm', !!v); }

    get seconds(): boolean { return this.hasAttribute('seconds'); }
    set seconds(v: boolean) { this.toggleAttribute('seconds', !!v); }

    /** Paso de los minutos: de uno en uno en el disco y de cinco en cinco en la lista digital. */
    get minutesStep(): number {
      const n = Number(this.getAttribute('minutes-step'));
      if (!Number.isFinite(n) || n <= 0) return this.mode === 'digital' ? 5 : 1;
      return this.mode === 'digital' ? n : Math.min(30, n);
    }
    set minutesStep(v: number) { this.setAttribute('minutes-step', String(v)); }

    /** Paso de la lista digital (minutos entre opciones). */
    get step(): number {
      const n = Number(this.getAttribute('step'));
      return Number.isFinite(n) && n > 0 ? n : 30;
    }
    set step(v: number) { this.setAttribute('step', String(v)); }

    get skipDisabled(): boolean { return this.hasAttribute('skip-disabled'); }
    set skipDisabled(v: boolean) { this.toggleAttribute('skip-disabled', !!v); }

    get locale(): string | undefined { return this.getAttribute('locale') || document.documentElement.lang || undefined; }
    set locale(v: string) { v ? this.setAttribute('locale', v) : this.removeAttribute('locale'); }

    get disabled(): boolean { return this.hasAttribute('disabled'); }
    set disabled(v: boolean) { this.toggleAttribute('disabled', !!v); }

    get readonly(): boolean { return this.hasAttribute('readonly'); }
    set readonly(v: boolean) { this.toggleAttribute('readonly', !!v); }

    get time(): ParsedTime {
      const raw = this.value;
      const parsed = raw ? parseTime(raw) : null;
      return (parsed as ParsedTime | null) || { h: 0, m: 0, s: 0 };
    }

    /**
     * Centra la opción elegida de cada columna DENTRO de su columna (scrollTop), sin mover la página ni el diálogo
     * que la contiene (antes era scrollIntoView, que desplazaba a los ancestros). Si la columna aún no tiene medidas
     * (el panel está en un diálogo cerrado) no hace nada: quien abre el panel la vuelve a llamar (picker-element).
     */
    scrollToSelection(): void {
      for (const col of this.#digital.querySelectorAll<HTMLElement>('.col, .list')) {
        const sel = col.querySelector<HTMLElement>('[data-selected]');
        if (!sel || !col.clientHeight) continue;
        col.scrollTop = Math.max(0, sel.offsetTop - col.offsetTop - (col.clientHeight - sel.offsetHeight) / 2);
      }
    }

    /* ── Interno ──────────────────────────────────────────────────────── */

    #minTime(): string { return this.getAttribute('min-time') || ''; }
    #maxTime(): string { return this.getAttribute('max-time') || ''; }

    /** ¿Cabe este candidato dentro de min-time / max-time? */
    #allowed(time: ParsedTime): boolean {
      const min = this.#minTime();
      const max = this.#maxTime();
      const withSeconds = this.seconds;
      const v = toTime(time, withSeconds);
      const norm = (raw: string): string | null => {
        const t = parseTime(raw) as ParsedTime | null;
        return t ? toTime(t, withSeconds) : null;
      };
      const lo = norm(min);
      const hi = norm(max);
      if (lo && v < lo) return false;
      if (hi && v > hi) return false;
      return true;
    }

    /** Candidato que resulta de fijar la unidad de la vista actual. */
    #candidate(view: View, raw: number): ParsedTime {
      const t: ParsedTime = { ...this.time };
      if (view === 'hours') t.h = raw;
      else if (view === 'minutes') t.m = raw;
      else t.s = raw;
      return t;
    }

    #commit(time: ParsedTime, { advance = false }: CommitOpts = {}): void {
      if (this.disabled || this.readonly) return;
      const next = toTime(time, this.seconds);
      if (next !== this.value) {
        this.setAttribute('value', next);
        emit(this, 'iswc-change', { value: next });
      } else if (this.mode === 'analog') {
        this.#render();
      }
      if (!advance || this.mode !== 'analog') return;
      const order: readonly View[] = this.seconds ? VIEWS : VIEWS.slice(0, 2);
      const at = order.indexOf(this.view);
      if (at > -1 && at < order.length - 1) this.view = order[at + 1] as View;
    }

    /* ── Render ───────────────────────────────────────────────────────── */

    #render(): void {
      const analog = this.mode === 'analog';
      this.#analog.hidden = !analog;
      this.#digital.hidden = analog;
      if (analog) this.#renderAnalog();
      else this.#renderDigital();
    }

    #renderAnalog(): void {
      const view = this.view;
      const t = this.time;
      const has = !!parseTime(this.value);
      this.#analog.dataset['view'] = view;

      // Cabecera: la unidad de la vista actual queda resaltada.
      const { hour, meridiem } = to12Hour(t.h) as { hour: number; meridiem: Meridiem };
      const labels: Record<View, string> = {
        hours: has ? (this.ampm ? String(hour) : pad(String(t.h))) : '--',
        minutes: has ? pad(String(t.m)) : '--',
        seconds: has ? pad(String(t.s)) : '--',
      };
      for (const btn of this.#units) {
        const v = btn.dataset['view'] as View | undefined;
        if (v) btn.textContent = labels[v];
        btn.toggleAttribute('data-active', btn.dataset['view'] === view);
      }
      for (const el of this.#analog.querySelectorAll<HTMLElement>('.secs')) el.hidden = !this.seconds;

      this.#meridiem.hidden = !this.ampm;
      for (const btn of this.#meridiem.querySelectorAll<HTMLElement>('.mer')) {
        btn.toggleAttribute('data-active', has && btn.dataset['mer'] === meridiem);
      }

      this.#renderRing(view);
      this.#renderHand(view, t, has);
      this.#syncAria(view, t, has);
    }

    #renderDigital(): void {
      if (this.layout === 'sections') this.#renderSections();
      else this.#renderList();
    }

    #renderRing(view: View): void {
      const ampm = this.ampm;
      const outer: RingItem[] = [];
      const inner: RingItem[] = [];

      if (view === 'hours') {
        if (ampm) {
          for (let i = 1; i <= 12; i++) outer.push({ label: String(i), raw: from12Hour(i, (to12Hour(this.time.h) as { hour: number; meridiem: Meridiem }).meridiem) as number });
        } else {
          // 24 h: anillo exterior 00-11, interior 12-23, como el reloj de MUI.
          for (let i = 0; i < 12; i++) outer.push({ label: pad(String(i)), raw: i });
          for (let i = 12; i < 24; i++) inner.push({ label: pad(String(i)), raw: i });
        }
      } else {
        const step = view === 'minutes' ? Math.max(5, this.minutesStep) : 5;
        for (let i = 0; i < 60; i += step) outer.push({ label: pad(String(i)), raw: i });
      }

      this.#inner.hidden = inner.length === 0;
      this.#fillRing(this.#outer, outer, view);
      if (inner.length) this.#fillRing(this.#inner, inner, view);
    }

    #fillRing(ring: HTMLElement, items: RingItem[], view: View): void {
      const unit = view === 'hours' ? 30 : 6;
      const nodes = items.map(({ label, raw }: RingItem): HTMLElement => {
        // El envoltorio ocupa todo el disco y gira; la etiqueta se desgira para
        // quedar recta. Así los radios son relativos y el reloj escala solo.
        const el = document.createElement('span');
        el.className = 'num';
        el.setAttribute('part', 'number');
        el.dataset['raw'] = String(raw);
        const lbl = document.createElement('span');
        lbl.className = 'lbl';
        lbl.textContent = label;
        el.appendChild(lbl);
        el.style.setProperty('--a', `${((view === 'hours' ? raw % 12 : raw / (60 / 12)) * unit)}deg`);
        if (!this.#allowed(this.#candidate(view, raw))) el.setAttribute('data-disabled', '');
        const current = view === 'hours' ? this.time.h : view === 'minutes' ? this.time.m : this.time.s;
        if (raw === current) el.setAttribute('data-selected', '');
        return el;
      });
      ring.replaceChildren(...nodes);
    }

    #renderHand(view: View, t: ParsedTime, has: boolean): void {
      const value = view === 'hours' ? t.h : view === 'minutes' ? t.m : t.s;
      const angle = view === 'hours' ? (value % 12) * 30 : value * 6;
      // Mano corta para las horas del anillo interior (12-23 en formato 24 h).
      const short = view === 'hours' && !this.ampm && value >= 12;
      this.#hand.hidden = !has;
      this.#hand.style.setProperty('--a', `${angle}deg`);
      this.#hand.toggleAttribute('data-short', short);
    }

    #syncAria(view: View, t: ParsedTime, has: boolean): void {
      const max = view === 'hours' ? (this.ampm ? 12 : 23) : 59;
      const min = view === 'hours' && this.ampm ? 1 : 0;
      const value = view === 'hours'
        ? (this.ampm ? (to12Hour(t.h) as { hour: number; meridiem: Meridiem }).hour : t.h)
        : view === 'minutes' ? t.m : t.s;
      this.#clock.setAttribute('aria-valuemin', String(min));
      this.#clock.setAttribute('aria-valuemax', String(max));
      this.#clock.setAttribute('aria-valuenow', has ? String(value) : '');
      const ariaLabels: Record<View, string> = { hours: 'Horas', minutes: 'Minutos', seconds: 'Segundos' };
      this.#clock.setAttribute('aria-label', ariaLabels[view]);
      const locale = this.locale;
      this.#clock.setAttribute('aria-valuetext', has
        ? formatTime(this.time, locale ?? '', { seconds: this.seconds, hour12: this.ampm } as { seconds: boolean; hour12: boolean })
        : 'sin hora');
      this.#clock.toggleAttribute('aria-disabled', this.disabled);
    }

    /* ── La lista digital (modo digital) ──────────────────────────────── */

    #option(label: string, { section, raw, selected, disabled }: OptionInput & { section: string }): HTMLButtonElement {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opt';
      btn.setAttribute('part', 'option');
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(!!selected));
      btn.dataset.section = section;
      btn.dataset.raw = String(raw);
      btn.textContent = label;
      if (selected) btn.setAttribute('data-selected', '');
      if (disabled) {
        btn.disabled = true;
        btn.setAttribute('data-disabled', '');
      }
      btn.tabIndex = selected ? 0 : -1;
      return btn;
    }

    #renderList(): void {
      const list = document.createElement('div');
      list.className = 'list';
      list.setAttribute('role', 'listbox');
      list.setAttribute('aria-label', 'Hora');

      const step = this.step;
      const current = this.time;
      const currentKey = current ? toTime(current, false) : null;
      let anyTabbable = false;

      for (let minutes = 0; minutes < 24 * 60; minutes += step) {
        const time: ParsedTime = { h: Math.floor(minutes / 60), m: minutes % 60, s: 0 };
        const key = toTime(time, false);
        const disabled = this.disabled || !this.#allowed(time);
        if (disabled && this.skipDisabled) continue;
        const selected = key === currentKey;
        if (selected) anyTabbable = true;
        list.appendChild(this.#option(
          formatTime(time, this.locale ?? '', { hour12: this.ampm } as { hour12?: boolean; seconds?: boolean }) as string,
          { section: 'time', raw: key, selected, disabled } as OptionInput & { section: string },
        ));
      }

      if (!anyTabbable) {
        const first = list.querySelector<HTMLElement>('.opt:not([disabled])');
        if (first) first.tabIndex = 0;
      }
      this.#digital.replaceChildren(list);
    }

    #renderSections(): void {
      const t = this.value ? this.time : null;
      const ampm = this.ampm;
      const cols: HTMLElement[] = [];

      const hours: number[] = [];
      if (ampm) for (let h = 1; h <= 12; h++) hours.push(h);
      else for (let h = 0; h < 24; h++) hours.push(h);

      cols.push(this.#column('hours', 'Horas', hours.map((h: number): OptionInput => {
        const raw = ampm ? from12Hour(h, t ? to12Hour(t.h).meridiem : 'AM') : h;
        const selected = !!t && raw === t.h;
        return {
          label: ampm ? String(h) : pad(String(h)),
          raw,
          selected,
          disabled: this.disabled || !this.#allowed({ ...(t || { m: 0, s: 0 }), h: raw }),
        };
      })));

      const minutes: number[] = [];
      for (let m = 0; m < 60; m += this.minutesStep) minutes.push(m);
      cols.push(this.#column('minutes', 'Minutos', minutes.map((m: number): OptionInput => ({
        label: pad(String(m)),
        raw: m,
        selected: !!t && m === t.m,
        disabled: this.disabled || !this.#allowed({ h: t?.h ?? 0, m, s: t?.s ?? 0 }),
      }))));

      if (this.seconds) {
        const secs: number[] = [];
        for (let s = 0; s < 60; s += 5) secs.push(s);
        cols.push(this.#column('seconds', 'Segundos', secs.map((s: number): OptionInput => ({
          label: pad(String(s)),
          raw: s,
          selected: !!t && s === t.s,
          disabled: this.disabled || !this.#allowed({ h: t?.h ?? 0, m: t?.m ?? 0, s }),
        }))));
      }

      if (ampm) {
        cols.push(this.#column('meridiem', 'AM / PM', (['AM', 'PM'] as const).map((mer: 'AM' | 'PM'): OptionInput => ({
          label: mer,
          raw: mer,
          selected: !!t && to12Hour(t.h).meridiem === mer,
          disabled: this.disabled
            || !this.#allowed({ ...(t || { m: 0, s: 0 }), h: from12Hour(to12Hour(t?.h ?? 0).hour, mer) }),
        }))));
      }

      this.#digital.replaceChildren(...cols);
    }

    #column(section: string, label: string, items: OptionInput[]): HTMLElement {
      const col = document.createElement('div');
      col.className = 'col';
      col.setAttribute('role', 'listbox');
      col.setAttribute('aria-label', label);
      col.dataset.section = section;
      for (const item of items) {
        if (item.disabled && this.skipDisabled) continue;
        col.appendChild(this.#option(item.label, { section, ...item }));
      }
      if (!col.querySelector<HTMLElement>('[tabindex="0"]')) {
        const first = col.querySelector<HTMLElement>('.opt:not([disabled])');
        if (first) first.tabIndex = 0;
      }
      return col;
    }

    #apply(section: string, raw: string): void {
      const t = this.value ? this.time : { h: 0, m: 0, s: 0 };
      if (section === 'time') {
        const n = Number(raw);
        const parsed = parseTime(Number.isFinite(n) ? String(n) : raw) as ParsedTime | null;
        if (parsed) this.#commit({ ...parsed, s: this.seconds ? parsed.s : 0 });
        return;
      }
      const next: ParsedTime = { ...t };
      if (section === 'hours') next.h = Number(raw);
      else if (section === 'minutes') next.m = Number(raw);
      else if (section === 'seconds') next.s = Number(raw);
      else if (section === 'meridiem') next.h = from12Hour(to12Hour(t.h).hour, raw as 'AM' | 'PM');
      if (this.#allowed(next)) this.#commit(next);
    }

    #onOptionClick = (e: PointerEvent): void => {
      const btn = (e.target as Element | null)?.closest('button.opt') as HTMLButtonElement | null;
      if (!btn || btn.disabled) return;
      this.#apply(btn.dataset.section ?? '', btn.dataset.raw ?? '');
    };

    #onOptionKey = (e: KeyboardEvent): void => {
      const btn = (e.target as Element | null)?.closest?.('button.opt') as HTMLButtonElement | null;
      if (!btn || !btn.parentElement) return;
      const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      const siblings = [...btn.parentElement.querySelectorAll<HTMLElement>('.opt:not([disabled])')];
      const at = siblings.indexOf(btn);
      const next = siblings[at + step];
      if (!next) return;
      for (const s of siblings) s.tabIndex = -1;
      next.tabIndex = 0;
      next.focus();
    };

    /* ── Interacción (el disco) ───────────────────────────────────────── */

    /** Punto del disco → unidad más cercana de la vista actual. */
    #valueAt(e: PointerEvent): number {
      const view = this.view;
      const rect = this.#clock.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      let deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
      if (deg < 0) deg += 360;

      if (view === 'hours') {
        const slot = Math.round(deg / 30) % 12;
        if (this.ampm) {
          const hour12 = slot === 0 ? 12 : slot;
          return from12Hour(hour12, (to12Hour(this.time.h) as { hour: number; meridiem: Meridiem }).meridiem) as number;
        }
        // Sin AM/PM el radio decide anillo: dentro son las 12-23.
        const dist = Math.hypot(dx, dy) / (rect.width / 2);
        return dist < 0.62 ? slot + 12 : slot;
      }

      const step = view === 'minutes' ? this.minutesStep : 1;
      const raw = Math.round(deg / 6) % 60;
      return (Math.round(raw / step) * step) % 60;
    }

    #pick(e: PointerEvent, { advance = false }: PickOpts = {}): void {
      const raw = this.#valueAt(e);
      const candidate = this.#candidate(this.view, raw);
      if (!this.#allowed(candidate)) return;
      this.#commit(candidate, { advance });
    }

    #onPointerDown = (e: PointerEvent): void => {
      if (this.disabled || this.readonly) return;
      this.#dragging = true;
      // Un pointerId inexistente (o sintético) hace que capture lance: da igual,
      // el arrastre funciona sin captura mientras el puntero siga en el disco.
      try { this.#clock.setPointerCapture(e.pointerId); } catch { /* noop */ }
      this.#pick(e);
    };

    #onPointerMove = (e: PointerEvent): void => {
      if (!this.#dragging) return;
      this.#pick(e);
    };

    #onPointerUp = (e: PointerEvent): void => {
      if (!this.#dragging) return;
      this.#dragging = false;
      try { this.#clock.releasePointerCapture(e.pointerId); } catch { /* noop */ }
      // Al soltar se pasa a la siguiente unidad: el flujo típico horas → minutos.
      this.#pick(e, { advance: true });
    };

    #onKey = (e: KeyboardEvent): void => {
      if (this.disabled || this.readonly) return;
      const view = this.view;
      const step = view === 'minutes' ? this.minutesStep : 1;
      const wrap = view === 'hours' ? 24 : 60;
      const t: ParsedTime = { ...this.time };
      const get = (): number => (view === 'hours' ? t.h : view === 'minutes' ? t.m : t.s);
      const set = (v: number): void => {
        const norm = ((v % wrap) + wrap) % wrap;
        if (view === 'hours') t.h = norm;
        else if (view === 'minutes') t.m = norm;
        else t.s = norm;
      };

      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') set(get() + step);
      else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') set(get() - step);
      else if (e.key === 'Home') set(0);
      else if (e.key === 'End') set(wrap - step);
      else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.#commit(this.time, { advance: true });
        return;
      } else return;

      e.preventDefault();
      if (this.#allowed(t)) this.#commit(t);
    };

    #onHeader = (e: Event): void => {
      const target = e.target as HTMLElement | null;
      const unit = target?.closest('.unit') as HTMLElement | null;
      if (unit) {
        const v = unit.dataset['view'] as View | undefined;
        if (v) this.view = v;
        this.#clock.focus();
        return;
      }
      const mer = target?.closest('.mer') as HTMLElement | null;
      if (!mer || !this.ampm) return;
      const t: ParsedTime = { ...this.time };
      const { hour } = to12Hour(t.h) as { hour: number; meridiem: Meridiem };
      const merValue = mer.dataset['mer'] as Meridiem | undefined;
      if (merValue) t.h = from12Hour(hour, merValue) as number;
      if (this.#allowed(t)) this.#commit(t);
    };
  }

  define(IswcTimeClock, 'IswcTimeClock');

  /**
   * <iswc-digital-clock> — Alias de <iswc-time-clock>: el MISMO reloj con el modo `digital`
   * (la lista de horas o las columnas por unidad). El tag viejo sigue enrutando.
   */
  class IswcDigitalClock extends IswcTimeClock {
    static override tag = 'iswc-digital-clock';

    /** El alias es el mismo reloj con el modo digital ya fijado. */
    protected override modoPorDefecto(): 'analog' | 'digital' { return 'digital'; }
  }

  define(IswcDigitalClock, true);
})();
