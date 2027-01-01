// @contexto INDICE.md · src/components/forms/time-range-dial.md
import { emit, IswcElement, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { DEFAULT_INTENT, INTENT } from '@jeff-aporta/iswc-base/core/attrs.min.mjs';
import { clampRange, readLimits } from './utils/time-range.js';
import css from 'iswc:css';

/**
 * <iswc-time-range-dial> — Franja horaria en un reloj CIRCULAR de 24 h (0 arriba, sentido horario).
 *
 * Dos manijas en coordenadas polares (inicio y fin); el arco entre ellas es la franja y puede cruzar la
 * medianoche (21:00 → 06:00). Se arrastra cada manija, el arco entero (mueve la franja sin cambiar su
 * duración) o se usa el teclado (flechas = paso, PageUp/PageDown = 1 h, Home/End = 00:00/23:xx).
 * En el centro va la información de la franja. Mide `var(--iswc-dial-size, 3em)`: escala con el
 * font-size del contexto; marcas, rótulos y texto central se adaptan al tamaño (container queries).
 *
 * Atributos: start, end (HH:MM) · step (minutos, def. 15) · label · color (brand|info|success|warning|danger|neutral)
 *            name · required · disabled · readonly · min-minutes, max-minutes (duración permitida)
 * Control de FORMULARIO estándar (form-associated): entra en FormData con su `name` como "HH:MM-HH:MM", respeta
 * `required` (vacío = sin start/end), `disabled` (también por <fieldset disabled>), reset del form y
 * checkValidity/reportValidity/setCustomValidity. Propiedades: value ("HH:MM-HH:MM"), valueAsObject
 * ({ start, end, minutes }), defaultValue, form, validity, validationMessage, willValidate.
 * Eventos: iswc-input { start, end, minutes } mientras se arrastra · iswc-change { start, end, minutes } al soltar
 * Parts: base, face, track, range, handle, handle-start, handle-end, center, tooltip
 */
(() => {
  const DIA = 1440;
  const C = 100;
  const R = 79;
  const NS = 'http://www.w3.org/2000/svg';

  const aMin = (s: string | null, def: number): number => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(s ?? '').trim());
    if (!m) return def;
    return ((Number(m[1]) * 60 + Number(m[2])) % DIA + DIA) % DIA;
  };
  const aHora = (n: number): string => {
    const v = ((Math.round(n) % DIA) + DIA) % DIA;
    return String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0');
  };
  const durTxt = (n: number): string => {
    const h = Math.floor(n / 60);
    const m = n % 60;
    return m ? (h ? `${h} h ${m} min` : `${m} min`) : `${h} h`;
  };
  const polar = (min: number, r: number): [number, number] => {
    const a = (min / DIA) * 2 * Math.PI;
    return [C + r * Math.sin(a), C - r * Math.cos(a)];
  };
  const tramo = (a: number, b: number): number => ((b - a) % DIA + DIA) % DIA;

  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = /* html */ `
    <div part="base" class="base">
      <svg class="svg" viewBox="0 0 200 200" aria-hidden="false">
        <circle part="face" class="face" cx="100" cy="100" r="96"></circle>
        <g class="ticks"></g>
        <circle part="track" class="track" cx="100" cy="100" r="${R}"></circle>
        <path part="range" class="range" d=""></path>
        <path class="range-hit" d=""></path>
        <g class="handle handle-start" part="handle handle-start" role="slider" tabindex="0" data-h="start">
          <circle class="halo" r="10"></circle><circle class="dot" r="5.5"></circle>
        </g>
        <g class="handle handle-end" part="handle handle-end" role="slider" tabindex="0" data-h="end">
          <circle class="halo" r="10"></circle><circle class="dot" r="5.5"></circle>
        </g>
      </svg>
      <div part="center" class="center" aria-live="polite">
        <span class="c-label"></span>
        <span class="c-rango"><span class="c-spin"><button type="button" class="c-st" data-campo="start" data-d="1" tabindex="-1" aria-label="Subir Inicio">▴</button><input class="c-in c-in-start" inputmode="numeric" maxlength="5" role="spinbutton" aria-label="Inicio de la franja (HH:MM)" spellcheck="false"><button type="button" class="c-st" data-campo="start" data-d="-1" tabindex="-1" aria-label="Bajar Inicio">▾</button></span><span class="c-sep">–</span><span class="c-spin"><button type="button" class="c-st" data-campo="end" data-d="1" tabindex="-1" aria-label="Subir Fin">▴</button><input class="c-in c-in-end" inputmode="numeric" maxlength="5" role="spinbutton" aria-label="Fin de la franja (HH:MM)" spellcheck="false"><button type="button" class="c-st" data-campo="end" data-d="-1" tabindex="-1" aria-label="Bajar Fin">▾</button></span></span>
        <span class="c-dur"></span>
        <span class="c-corta"></span>
      </div>
      <div part="tooltip" class="tip" role="tooltip" hidden></div>
    </div>`;

  class IswcTimeRangeDial extends IswcElement {
    static override tag = 'iswc-time-range-dial';
    static override css = css;
    static override observed = ['start', 'end', 'step', 'label', 'disabled', 'readonly', 'required', 'name', 'color', 'min-minutes', 'max-minutes'];
    static formAssociated = true;
    #int: ElementInternals | null = null;
    #fsDisabled = false;
    #inicial: { s: string | null; e: string | null } | null = null;
    #mensajePropio = '';

    #svg!: SVGSVGElement;
    #range!: SVGPathElement;
    #hit!: SVGPathElement;
    #hs!: SVGGElement;
    #he!: SVGGElement;
    #tip!: HTMLElement;
    #arrastre: { h: 'start' | 'end' | 'arco'; off: number; s0: number; e0: number } | null = null;
    #previo = '';

    constructor() {
      super();
      try { this.#int = this.attachInternals(); } catch { this.#int = null; }
      const sh = this.shadowRoot!;
      sh.appendChild(TEMPLATE.content.cloneNode(true));
      this.#svg = sh.querySelector('svg')!;
      this.#range = sh.querySelector<SVGPathElement>('.range')!;
      this.#hit = sh.querySelector<SVGPathElement>('.range-hit')!;
      this.#hs = sh.querySelector<SVGGElement>('.handle-start')!;
      this.#he = sh.querySelector<SVGGElement>('.handle-end')!;
      this.#tip = sh.querySelector<HTMLElement>('.tip')!;
      this.#pintarMarcas();
      for (const h of [this.#hs, this.#he]) {
        h.addEventListener('pointerdown', this.#onDown);
        h.addEventListener('keydown', this.#onKey);
        h.addEventListener('pointerenter', () => this.#mostrarTip(h.dataset.h as 'start' | 'end'));
        h.addEventListener('pointerleave', () => { if (!this.#arrastre) this.#tip.hidden = true; });
        h.addEventListener('focus', () => this.#mostrarTip(h.dataset.h as 'start' | 'end'));
        h.addEventListener('blur', () => { this.#tip.hidden = true; });
      }
      this.#hit.addEventListener('pointerdown', this.#onDown);
      this.#svg.addEventListener('pointermove', this.#onMove);
      this.#svg.addEventListener('pointerup', this.#onUp);
      this.#svg.addEventListener('pointercancel', this.#onUp);
      // Las horas del centro se escriben a mano (HH:MM o HHMM); Enter o salir del campo confirma, Escape descarta.
      for (const cls of ['.c-in-start', '.c-in-end']) {
        const inp = sh.querySelector<HTMLInputElement>(cls)!;
        const confirmar = (): void => {
          const raw = inp.value.trim().replace(/^(\d{1,2})(\d{2})$/, '$1:$2').replace(/^(\d{1,2})$/, '$1:00');
          const m = /^(\d{1,2}):(\d{2})$/.exec(raw);
          if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) { this.#render(); return; }
          const v = Number(m[1]) * 60 + Number(m[2]);
          const antes = this.value;
          const inicio = cls === '.c-in-start';
          const [ns, ne] = clampRange(inicio ? v : this.#s(), inicio ? this.#e() : v, inicio ? 'start' : 'end', this.#limites());
          if (inicio) this.setAttribute('start', aHora(ns));
          else this.setAttribute('end', aHora(ne));
          inp.value = aHora(inicio ? ns : ne);
          if (this.value !== antes) emit(this, 'iswc-change', { start: this.start, end: this.end, minutes: this.minutes });
        };
        inp.addEventListener('change', confirmar);
        inp.addEventListener('keydown', (ev) => {
          // Como un spinbutton nativo: ↑/↓ = step, PageUp/PageDown = 1 h; el foco se queda en el campo.
          const pasos: Record<string, number> = { ArrowUp: this.step, ArrowDown: -this.step, PageUp: 60, PageDown: -60 };
          if (ev.key in pasos) { ev.preventDefault(); ev.stopPropagation(); this.#mover(cls === '.c-in-start' ? 'start' : 'end', pasos[ev.key]!); inp.select(); return; }
          if (ev.key === 'Enter') { confirmar(); inp.blur(); }
          if (ev.key === 'Escape') { this.#render(); inp.blur(); }
        });
        inp.addEventListener('focus', () => inp.select());
      }
      // Botones ▴▾ de cada hora: un clic = un paso; mantenido, repite (como el spinner de un input number).
      for (const b of sh.querySelectorAll<HTMLButtonElement>('.c-st')) {
        let tRep = 0;
        const parar = (): void => { clearTimeout(tRep); clearInterval(tRep); };
        b.addEventListener('pointerdown', (ev) => {
          if (this.#inhabilitado() || this.readonly) return;
          ev.preventDefault();
          const campo = b.dataset.campo as 'start' | 'end';
          const d = Number(b.dataset.d) * this.step;
          this.#mover(campo, d);
          tRep = setTimeout(() => { tRep = setInterval(() => this.#mover(campo, d), 70) as unknown as number; }, 380) as unknown as number;
        });
        for (const fin of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(fin, parar);
      }
    }

    override onConnected(): void {
      if (!this.#inicial) this.#inicial = { s: this.getAttribute('start'), e: this.getAttribute('end') };
      this.#render();
    }
    override onAttributeChanged(name: string): void {
      // El color es la familia del catalogo del kit (una sola fuente).
      if (name === 'color') {
        const v = this.getAttribute('color');
        if (v && !INTENT.includes(v)) this.setAttribute('color', DEFAULT_INTENT);
      }
      this.#render();
    }

    /* ── API ── */
    get start(): string { return aHora(aMin(this.getAttribute('start'), 21 * 60)); }
    set start(v: string) { this.setAttribute('start', v); }
    get end(): string { return aHora(aMin(this.getAttribute('end'), 6 * 60)); }
    set end(v: string) { this.setAttribute('end', v); }
    get value(): string { return `${this.start}-${this.end}`; }
    set value(v: string) {
      const [a, b] = String(v ?? '').split('-');
      if (a) this.setAttribute('start', a);
      if (b) this.setAttribute('end', b);
    }
    get step(): number { const n = Number(this.getAttribute('step')); return Number.isFinite(n) && n > 0 ? Math.min(240, n) : 15; }
    set step(v: number) { this.setAttribute('step', String(v)); }
    /** Duración de la franja en minutos (inicio = fin se toma como 24 h). */
    get minutes(): number { return tramo(this.#s(), this.#e()) || DIA; }
    /** Duración mínima de la franja, en minutos (0 = sin mínimo). */
    get minMinutes(): number { return this.#limites().min; }
    set minMinutes(v: number) { this.setAttribute('min-minutes', String(v)); }
    /** Duración máxima de la franja, en minutos (1440 = el día entero). */
    get maxMinutes(): number { return this.#limites().max; }
    set maxMinutes(v: number) { this.setAttribute('max-minutes', String(v)); }
    get valueAsObject(): { start: string; end: string; minutes: number } | null {
      return this.#vacio() ? null : { start: this.start, end: this.end, minutes: this.minutes };
    }
    get defaultValue(): string { const i = this.#inicial; return i && i.s && i.e ? `${i.s}-${i.e}` : ''; }
    get name(): string { return this.getAttribute('name') ?? ''; }
    set name(v: string) { this.setAttribute('name', v); }
    get required(): boolean { return this.hasAttribute('required'); }
    set required(v: boolean) { this.toggleAttribute('required', !!v); }
    get form(): HTMLFormElement | null { return this.#int?.form ?? null; }
    get validity(): ValidityState | undefined { return this.#int?.validity; }
    get validationMessage(): string { return this.#int?.validationMessage ?? ''; }
    get willValidate(): boolean { return this.#int?.willValidate ?? false; }
    checkValidity(): boolean { this.#sincronizar(); return this.#int?.checkValidity() ?? true; }
    reportValidity(): boolean { this.#sincronizar(); return this.#int?.reportValidity() ?? true; }
    setCustomValidity(m: string): void { this.#mensajePropio = m ?? ''; this.#sincronizar(); }
    formResetCallback(): void {
      const i = this.#inicial;
      if (i?.s) this.setAttribute('start', i.s);
      else this.removeAttribute('start');
      if (i?.e) this.setAttribute('end', i.e);
      else this.removeAttribute('end');
    }
    formDisabledCallback(d: boolean): void { this.#fsDisabled = d; this.#render(); }
    formStateRestoreCallback(v: string | File | FormData | null): void { if (typeof v === 'string') this.value = v; }
    #vacio(): boolean { return !this.hasAttribute('start') || !this.hasAttribute('end'); }
    /** Entrega el valor al <form> y recalcula la validez (como un input nativo). */
    #sincronizar(): void {
      const i = this.#int;
      if (!i) return;
      try {
        i.setFormValue(this.#vacio() ? null : this.value);
        // El ancla tiene que ser HTML: con la manija (SVG) el navegador lanza y la validez nunca se aplicaba.
        const ancla = this.shadowRoot!.querySelector<HTMLInputElement>('.c-in-start')!;
        if (this.#inhabilitado()) i.setValidity({});
        else if (this.#mensajePropio) i.setValidity({ customError: true }, this.#mensajePropio, ancla);
        else if (this.required && this.#vacio()) i.setValidity({ valueMissing: true }, 'Elige una franja', ancla);
        else if (!this.#vacio() && this.minutes < this.minMinutes) i.setValidity({ rangeUnderflow: true }, `La franja dura como mínimo ${durTxt(this.minMinutes)}`, ancla);
        else if (!this.#vacio() && this.minutes > this.maxMinutes) i.setValidity({ rangeOverflow: true }, `La franja dura como máximo ${durTxt(this.maxMinutes)}`, ancla);
        else i.setValidity({});
      } catch { /* motor sin form-associated */ }
    }
    #inhabilitado(): boolean { return this.disabled || this.#fsDisabled; }
    get disabled(): boolean { return this.hasAttribute('disabled'); }
    set disabled(v: boolean) { this.toggleAttribute('disabled', !!v); }
    get readonly(): boolean { return this.hasAttribute('readonly'); }
    set readonly(v: boolean) { this.toggleAttribute('readonly', !!v); }

    /* ── Interno ── */
    #limites(): { min: number; max: number } { return readLimits(this.getAttribute('min-minutes'), this.getAttribute('max-minutes')); }
    #s(): number { return aMin(this.getAttribute('start'), 21 * 60); }
    #e(): number { return aMin(this.getAttribute('end'), 6 * 60); }

    #pintarMarcas(): void {
      const g = this.shadowRoot!.querySelector('.ticks')!;
      for (let q = 0; q < 96; q++) {
        const min = q * 15;
        const hora = q % 4 === 0;
        const h = q / 4;
        const clase = !hora ? 'tk tk-q' : h % 6 === 0 ? 'tk tk-6' : h % 3 === 0 ? 'tk tk-3' : 'tk tk-1';
        const [x1, y1] = polar(min, 94);
        const [x2, y2] = polar(min, hora ? (h % 6 === 0 ? 87 : 89.5) : 91.5);
        const l = document.createElementNS(NS, 'line');
        l.setAttribute('class', clase);
        l.setAttribute('x1', x1.toFixed(2));
        l.setAttribute('y1', y1.toFixed(2));
        l.setAttribute('x2', x2.toFixed(2));
        l.setAttribute('y2', y2.toFixed(2));
        g.appendChild(l);
        if (hora) {
          const [tx, ty] = polar(min, 66);
          const t = document.createElementNS(NS, 'text');
          t.setAttribute('class', 'lab ' + (h % 6 === 0 ? 'lab-6' : h % 3 === 0 ? 'lab-3' : 'lab-1'));
          t.setAttribute('x', tx.toFixed(2));
          t.setAttribute('y', ty.toFixed(2));
          t.textContent = String(h);
          g.appendChild(t);
        }
      }
    }

    #render(): void {
      if (!this.#range) return;
      const s = this.#s();
      const e = this.#e();
      const span = tramo(s, e) || DIA;
      const [x1, y1] = polar(s, R);
      const [x2, y2] = polar(s + span - (span === DIA ? 0.01 : 0), R);
      const d = `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${R} ${R} 0 ${span > DIA / 2 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
      this.#range.setAttribute('d', d);
      this.#hit.setAttribute('d', d);
      for (const [g, m, nombre] of [[this.#hs, s, 'Inicio'], [this.#he, e, 'Fin']] as const) {
        const [x, y] = polar(m, R);
        g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
        g.setAttribute('aria-label', `${nombre} de la franja`);
        g.setAttribute('aria-valuemin', '0');
        g.setAttribute('aria-valuemax', String(DIA - 1));
        g.setAttribute('aria-valuenow', String(m));
        g.setAttribute('aria-valuetext', aHora(m));
        g.setAttribute('tabindex', this.#inhabilitado() ? '-1' : '0');
        g.setAttribute('aria-disabled', String(this.#inhabilitado()));
        g.setAttribute('aria-readonly', String(this.readonly));
      }
      this.toggleAttribute('data-inhabilitado', this.#inhabilitado());
      this.#sincronizar();
      const sh = this.shadowRoot!;
      sh.querySelector('.c-label')!.textContent = this.getAttribute('label') ?? '';
      for (const [cls, v] of [['.c-in-start', s], ['.c-in-end', e]] as const) {
        const inp = sh.querySelector<HTMLInputElement>(cls)!;
        if (sh.activeElement !== inp || !inp.matches(':focus-visible') || true) { const sel = sh.activeElement === inp; inp.value = aHora(v); if (sel) inp.select(); }
        inp.disabled = this.#inhabilitado() || this.readonly;
        inp.setAttribute('aria-valuenow', String(v));
        inp.setAttribute('aria-valuetext', aHora(v));
      }
      sh.querySelector('.c-dur')!.textContent = durTxt(span);
      // Versión compacta para tamaños chicos: «11h20», «9h», «45m».
      const hh = Math.floor(span / 60);
      const mm = span % 60;
      sh.querySelector('.c-corta')!.textContent = hh ? hh + 'h' + (mm ? String(mm).padStart(2, '0') : '') : mm + 'm';
      this.title = `${this.getAttribute('label') ? this.getAttribute('label') + ': ' : ''}${aHora(s)} → ${aHora(e)} (${durTxt(span)})`;
      if (this.#arrastre || !this.#tip.hidden) {
        const h = this.#arrastre?.h === 'end' ? 'end' : this.#arrastre?.h === 'start' ? 'start' : (this.#tip.dataset.h as 'start' | 'end');
        if (h) this.#mostrarTip(h);
      }
    }

    #mostrarTip(h: 'start' | 'end'): void {
      const m = h === 'start' ? this.#s() : this.#e();
      const [x, y] = polar(m, R);
      this.#tip.dataset.h = h;
      this.#tip.textContent = `${h === 'start' ? 'Desde' : 'Hasta'} ${aHora(m)}`;
      this.#tip.style.left = `${x / 2}%`;
      this.#tip.style.top = `${y / 2}%`;
      this.#tip.dataset.lado = y < C ? 'arriba' : 'abajo';
      this.#tip.hidden = false;
    }

    /** Minuto del día bajo el puntero (ángulo polar desde el centro, 0 arriba, sentido horario). */
    #minutoEn(ev: PointerEvent): number {
      const r = this.#svg.getBoundingClientRect();
      const dx = ev.clientX - (r.left + r.width / 2);
      const dy = ev.clientY - (r.top + r.height / 2);
      const a = (Math.atan2(dx, -dy) + 2 * Math.PI) % (2 * Math.PI);
      return (a / (2 * Math.PI)) * DIA;
    }
    /** Suma `d` minutos a un extremo (redondeado al paso) y avisa como un input nativo (input + change). */
    #mover(campo: 'start' | 'end', d: number): void {
      const s = this.#s();
      const e = this.#e();
      const v = this.#redondear((campo === 'start' ? s : e) + d + DIA);
      if (campo === 'start') this.#poner(v, e, 'iswc-input', 'start');
      else this.#poner(s, v, 'iswc-input', 'end');
      emit(this, 'iswc-change', { start: this.start, end: this.end, minutes: this.minutes });
    }
    #redondear(m: number): number { const st = this.step; return ((Math.round(m / st) * st) % DIA + DIA) % DIA; }

    /** Escribe la franja y avisa. Con `movido`, ese extremo se frena en la duración permitida. */
    #poner(s: number, e: number, evento: 'iswc-input' | 'iswc-change', movido?: 'start' | 'end'): void {
      const [ps, pe] = movido ? clampRange(s, e, movido, this.#limites()) : [s, e];
      const ns = aHora(ps);
      const ne = aHora(pe);
      if (ns !== this.getAttribute('start')) this.setAttribute('start', ns);
      if (ne !== this.getAttribute('end')) this.setAttribute('end', ne);
      emit(this, evento, { start: ns, end: ne, minutes: this.minutes });
    }

    #onDown = (ev: PointerEvent): void => {
      if (this.#inhabilitado() || this.readonly || ev.button > 0) return;
      const t = ev.currentTarget as Element;
      const h = (t as HTMLElement).dataset?.h as 'start' | 'end' | undefined;
      const m = this.#minutoEn(ev);
      this.#previo = this.value;
      this.#arrastre = { h: h ?? 'arco', off: m, s0: this.#s(), e0: this.#e() };
      this.#svg.setPointerCapture(ev.pointerId);
      this.toggleAttribute('data-arrastrando', true);
      if (h) { (t as SVGGElement).focus({ preventScroll: true }); this.#mostrarTip(h); }
      ev.preventDefault();
    };

    #onMove = (ev: PointerEvent): void => {
      const a = this.#arrastre;
      if (!a) return;
      const m = this.#minutoEn(ev);
      if (a.h === 'arco') {
        let delta = m - a.off;
        if (delta > DIA / 2) delta -= DIA;
        if (delta < -DIA / 2) delta += DIA;
        const d = this.#redondear(delta + DIA) % DIA;
        this.#poner(a.s0 + d, a.e0 + d, 'iswc-input');
      } else {
        const v = this.#redondear(m);
        if (a.h === 'start') this.#poner(v, this.#e(), 'iswc-input', 'start');
        else this.#poner(this.#s(), v, 'iswc-input', 'end');
      }
    };

    #onUp = (ev: PointerEvent): void => {
      if (!this.#arrastre) return;
      this.#arrastre = null;
      this.removeAttribute('data-arrastrando');
      try { this.#svg.releasePointerCapture(ev.pointerId); } catch { /* ya liberado */ }
      if (this.value !== this.#previo) emit(this, 'iswc-change', { start: this.start, end: this.end, minutes: this.minutes });
      if (!this.shadowRoot!.activeElement) this.#tip.hidden = true;
    };

    #onKey = (ev: KeyboardEvent): void => {
      if (this.#inhabilitado() || this.readonly) return;
      const h = (ev.currentTarget as HTMLElement).dataset.h as 'start' | 'end';
      const actual = h === 'start' ? this.#s() : this.#e();
      const st = this.step;
      const mapa: Record<string, number> = {
        ArrowUp: actual + st, ArrowRight: actual + st, ArrowDown: actual - st, ArrowLeft: actual - st,
        PageUp: actual + 60, PageDown: actual - 60, Home: 0, End: DIA - st,
      };
      if (!(ev.key in mapa)) return;
      ev.preventDefault();
      ev.stopPropagation();
      const v = this.#redondear(mapa[ev.key]!);
      if (h === 'start') this.#poner(v, this.#e(), 'iswc-change', 'start');
      else this.#poner(this.#s(), v, 'iswc-change', 'end');
      this.#mostrarTip(h);
    };
  }

  define(IswcTimeRangeDial, 'IswcTimeRangeDial');
})();
