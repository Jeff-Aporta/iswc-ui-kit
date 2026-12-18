// @contexto INDICE.md · src/components/forms/full-calendar.md
import { emit, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { escapeHtml } from '@jeff-aporta/iswc-base/core/dom.min.mjs';
import { type CalEvent, type FullCalendarEvents, type Reservation, type View } from '../schemas.ts';
import {
  isReservationActive,
  saveStateReservation,
  readReservations,
  tablesReservedOf,
  reservationAEvent,
  reservationById,
} from "../utils/full-calendar-reservations.js";
import css from 'iswc:css';

/**
 * <iswc-full-calendar> — Vista día/semana/mes con eventos.
 *
 * Atributos
 *   view         month | week | day  (default month)
 *   date         fecha inicial ISO (default hoy)
 *   first-day    0=domingo, 1=lunes (default 1)
 *   locale       etiqueta del tag Intl (default 'es')
 *   hours-start, hours-end  rango horario en week/day (default 7..20)
 *   base         base de datos del navegador con las reservas (vacío = no hay reservas)
 *
 * Datos
 *   <script type="application/json">
 *   { events: [{ id, title, date: 'YYYY-MM-DD', start: 'HH:MM', end?: 'HH:MM', color? }, ...] }
 *   </script>
 *
 * Las reservas (las de la base de datos del navegador y las que llegan como eventos de tipo `reserva`)
 * se pintan con la «R» de mesa reservada; al pinchar una se abre su ficha.
 *
 * API
 *   cal.setDate(iso)   cal.setView(view)   cal.prev()   cal.next()   cal.today()
 *   cal.events         array vivo (read-only)
 *   cal.reservas       las reservas leídas de la base de datos del navegador
 *   cal.mesasReservadas(fecha?)   las mesas reservadas de una fecha (la del cursor por defecto)
 *   cal.abrirReserva(id)   cal.cerrarFicha()
 *
 * Eventos
 *   iswc-day-click       detail: { date }
 *   iswc-event-click     detail: { event, date }
 *   iswc-view-change     detail: { view, date }
 *   iswc-reserva-click   detail: { reserva, fecha }
 *   iswc-reserva-cambio  detail: { reserva, estado }
 *   iswc-mesas-reservadas detail: { fecha, mesas }
 */

(() => {
  registrarTerminos('es', {
    dia: 'Día',
    hoy: 'Hoy',
    mes: 'Mes',
    semana: 'Semana',
    anterior: 'Anterior',
    siguiente: 'Siguiente',
    fichaReserva: 'Ficha de la reserva',
    cerrarFicha: 'Cerrar la ficha',
    cliente: 'Cliente',
    fecha: 'Fecha',
    hora: 'Hora',
    mesa: 'Mesa',
    turno: 'Turno',
    personas: 'Personas',
    estado: 'Estado',
    notas: 'Notas',
    sinDato: 'Sin dato',
    mesaReservada: 'Mesa reservada',
    confirmar: 'Confirmar',
    anular: 'Cancelar la reserva',
    reservationConfirmed: 'Reserva confirmada',
    reservationVoided: 'Reserva cancelada',
    sinReservas: 'No hay reservas',
  });

  const OBSERVED = ['view', 'date', 'first-day', 'locale', 'hours-start', 'hours-end', 'base'];

  /** La etiqueta del estado de una reserva (la que se ve en la ficha). */
  const States = {
    pendiente: 'Pendiente',
    confirmada: 'Confirmada',
    cancelada: 'Cancelada',
    anulada: 'Anulada',
  } as const;

  class IswcFullCalendar extends IswcReactive {
    static override tag = 'iswc-full-calendar';
    declare static events: FullCalendarEvents;
    static override css = css;
    static override deps = ['iswc-button'];
    static override observed = OBSERVED;
    #mounted = false;
    #events: CalEvent[] = [];
    #reservas: Reservation[] = [];
    #reservationOpen: Reservation | null = null;
    #cursor: Date = new Date();
    #titulo!: HTMLElement;
    #grid!: HTMLElement;
    #ficha!: HTMLElement;
    #cardData!: HTMLElement;
    #cardTitle!: HTMLElement;
    #foco!: HTMLElement | null;

    constructor() {
      super();
      this.shadowRoot!.innerHTML = /* html */ `
        <div part="root" class="root">
          <header part="toolbar" class="toolbar">
            <iswc-button variant="outlined" class="ctrl" data-act="prev">‹</iswc-button>
            <iswc-button variant="outlined" class="ctrl today" data-act="today"></iswc-button>
            <iswc-button variant="outlined" class="ctrl" data-act="next">›</iswc-button>
            <span class="title" id="ttl"></span>
            <span class="spacer"></span>
            <iswc-button variant="filled" color="brand" class="view-btn iswc-active" data-view="month"></iswc-button>
            <iswc-button variant="outlined" class="view-btn" data-view="week"></iswc-button>
            <iswc-button variant="outlined" class="view-btn" data-view="day"></iswc-button>
          </header>
          <div part="grid" class="grid" id="grid"></div>
          <div part="ficha" class="ficha" id="ficha" role="dialog" aria-modal="true" aria-labelledby="ficha-titulo" hidden>
            <div class="ficha-cab">
              <h2 class="ficha-titulo" id="ficha-titulo"></h2>
              <button type="button" class="ficha-cerrar" data-accion="cerrar"></button>
            </div>
            <dl class="ficha-datos"></dl>
            <div class="ficha-acciones">
              <button type="button" class="accion" data-accion="confirmar"></button>
              <button type="button" class="accion" data-accion="anular"></button>
            </div>
          </div>
        </div>
      `;
      this.#titulo = this.shadowRoot!.getElementById('ttl')!;
      this.#grid = this.shadowRoot!.getElementById('grid')!;
      this.#ficha = this.shadowRoot!.getElementById('ficha')!;
      this.#cardData = this.shadowRoot!.querySelector('.ficha-datos')!;
      this.#cardTitle = this.shadowRoot!.getElementById('ficha-titulo')!;
      this.#grid.addEventListener('click', (e) => this.#onClick(e));
      this.#grid.addEventListener('keydown', (e) => this.#onKeyDown(e));
      this.#ficha.addEventListener('click', (e) => this.#onCardClick(e));
      this.shadowRoot!.querySelector<HTMLElement>('.toolbar')!.addEventListener('click', (e) => this.#onToolbar(e));
      this.shadowRoot!.addEventListener('keydown', (e) => this.#onShadowKeyDown(e));
    }

    /** Textos de la barra en el idioma heredado (repinta al cambiar `lang`). */
    override actualizado(): void {
      const barra = this.shadowRoot!.querySelector<HTMLElement>('.toolbar')!;
      barra.querySelector('[data-act="prev"]')!.setAttribute('aria-label', this.t('anterior'));
      barra.querySelector('[data-act="next"]')!.setAttribute('aria-label', this.t('siguiente'));
      barra.querySelector('[data-act="today"]')!.textContent = this.t('hoy');
      barra.querySelector('[data-view="month"]')!.textContent = this.t('mes');
      barra.querySelector('[data-view="week"]')!.textContent = this.t('semana');
      barra.querySelector('[data-view="day"]')!.textContent = this.t('dia');
      this.shadowRoot!.querySelector<HTMLElement>('.ficha-cerrar')!.setAttribute('aria-label', this.t('cerrarFicha'));
      this.shadowRoot!.querySelector<HTMLElement>('[data-accion="confirmar"]')!.textContent = this.t('confirmar');
      this.shadowRoot!.querySelector<HTMLElement>('[data-accion="anular"]')!.textContent = this.t('anular');
      this.#paintCard();
    }

    override connectedCallback(): void {
      super.connectedCallback();
      this.#mounted = true;
      const d = this.getAttribute('date');
      if (d) this.#cursor = parseIso(d);
      this.#readEvents();
      this.#syncViewButtons(this.getAttribute('view') || 'month');
      this.#render();
      void this.#loadReservations();
    }

    override attributeChangedCallback(): void {
      if (!this.#mounted) return;
      this.#render();
      if (this.getAttribute('base')) void this.#loadReservations();
    }

    /** La base de datos del navegador con las reservas (vacío = el calendario no tiene reservas). */
    get base(): string { return this.getAttribute('base') ?? ''; }
    set base(valor: string) {
      if (valor) this.setAttribute('base', valor);
      else this.removeAttribute('base');
    }

    get events(): CalEvent[] { return this.#events; }
    set events(list: CalEvent[]) {
      this.#events = Array.isArray(list) ? list : [];
      if (this.#mounted) this.#render();
    }

    /** Las reservas leídas de la base de datos del navegador. */
    get reservas(): Reservation[] { return this.#reservas; }

    /** La reserva que tiene abierta la ficha (`null` si no hay ninguna). */
    get reservationOpen(): Reservation | null { return this.#reservationOpen; }

    setDate(iso: string): void { this.setAttribute('date', iso); }
    setView(v: View): void { this.setAttribute('view', v); }
    prev(): void { this.#cursor = shift(this.#cursor, this.getAttribute('view') || 'month', -1); this.#render(); }
    next(): void { this.#cursor = shift(this.#cursor, this.getAttribute('view') || 'month', +1); this.#render(); }
    today(): void { this.#cursor = new Date(); this.#render(); }

    /** Las mesas reservadas de una fecha (la del cursor por defecto): las que se marcan con la «R». */
    mesasReservadas(fecha?: string): string[] {
      return tablesReservedOf(this.#allReservations(), fecha ?? ymd(this.#cursor));
    }

    /** Abre la ficha de una reserva por su código (`null` si no está). */
    abrirReserva(id: string): void {
      const reserva = reservationById(this.#allReservations(), id);
      if (!reserva) return;
      this.#openCard(reserva);
    }

    /** Cierra la ficha de la reserva (si había una). */
    cerrarFicha(): void { this.#cerrarFicha(); }

    async #loadReservations(): Promise<void> {
      const base = this.base;
      if (!base) {
        this.#reservas = [];
        this.#render();
        return;
      }
      try {
        this.#reservas = await readReservations(base);
      } catch {
        this.#reservas = [];
      }
      this.#render();
    }

    #readEvents(): void {
      const script = [...this.children].find((c) => c.tagName === 'SCRIPT' && /json/i.test((c as HTMLScriptElement).type || '')) as HTMLScriptElement | undefined;
      if (!script) { this.#events = []; return; }
      try {
        const parsed = JSON.parse(script.textContent ?? '') as { events?: CalEvent[] };
        this.#events = parsed.events || [];
      }
      catch { this.#events = []; }
    }

    /** Todas las reservas: las de la base de datos del navegador y las que llegan como eventos. */
    #allReservations(): Reservation[] {
      const ofEvents: Reservation[] = this.#events
        .filter((e) => e.tipo === 'reserva')
        .map((e) => ({
          id: String(e.id).replace(/^reserva:/, ''),
          fecha: e.date,
          hora: e.start,
          mesa: e.mesa,
          cliente: e.cliente ?? e.title,
          estado: e.estado,
          turno: e.turno,
          personas: e.personas,
          notas: e.notas,
        }));
      return [...this.#reservas, ...ofEvents];
    }

    /** Los eventos que se pintan (los de la agenda y los de las reservas). */
    #allTheEvents(): CalEvent[] {
      return [...this.#events, ...this.#reservas.map((r) => reservationAEvent(r))];
    }

    #onToolbar(e: Event): void {
      // `iswc-button` es el host: el click no llega como <button>.
      const target = e.target as HTMLElement | null;
      const btn = target?.closest('[data-act],[data-view]');
      if (!btn) return;
      const htmlBtn = btn as HTMLElement;
      const act = htmlBtn.dataset['act'];
      const v = htmlBtn.dataset['view'] as View | undefined;
      if (act === 'prev') this.prev();
      else if (act === 'next') this.next();
      else if (act === 'today') this.today();
      else if (v) {
        this.setView(v);
        this.#syncViewButtons(v);
        emit(this, 'iswc-view-change', { view: v, date: this.#cursor.toISOString() });
      }
    }

    /** El botón activo se marca con la variante de `iswc-button`, no repintando
     *  fondo desde este CSS: eso caería en el host y no en su <button>. */
    #syncViewButtons(view: string): void {
      this.shadowRoot!.querySelectorAll<HTMLElement>('.view-btn').forEach((b: HTMLElement) => {
        const active = b.dataset['view'] === view;
        b.classList.toggle('iswc-active', active);
        b.setAttribute('variant', active ? 'filled' : 'outlined');
        if (active) b.setAttribute('color', 'brand');
        else b.removeAttribute('color');
      });
    }

    #onClick(e: Event): void {
      const target = e.target as HTMLElement | null;
      const cell = target?.closest('[data-iso]');
      if (!cell) return;
      const iso = (cell as HTMLElement).dataset['iso'] ?? '';
      emit(this, 'iswc-day-click', { date: iso });
      const chip = target?.closest('[data-evid]');
      if (!chip) return;
      this.#onChip((chip as HTMLElement), iso);
    }

    #onKeyDown(e: Event): void {
      const keyboard = e as KeyboardEvent;
      if (keyboard.key !== 'Enter' && keyboard.key !== ' ') return;
      const target = keyboard.target as HTMLElement | null;
      const chip = target?.closest('[data-evid]');
      if (!chip) return;
      keyboard.preventDefault();
      const iso = (chip as HTMLElement).dataset['iso'] ?? '';
      this.#onChip(chip as HTMLElement, iso);
    }

    /** Lo que pasa al pinchar (o al activar con el teclado) una pastilla. */
    #onChip(chip: HTMLElement, iso: string): void {
      const evId = chip.dataset['evid'] ?? '';
      const evt = this.#allTheEvents().find((x) => x.id === evId);
      emit(this, 'iswc-event-click', { event: evt, date: iso });
      const resId = chip.dataset['resid'];
      if (!resId) return;
      const reserva = this.#allReservations().find((r) => r.id === resId);
      if (!reserva) return;
      this.#openCard(reserva);
      emit(this, 'iswc-reserva-click', { reserva, fecha: iso });
    }

    #onCardClick(e: Event): void {
      const target = e.target as HTMLElement | null;
      const accion = target?.closest('[data-accion]');
      if (!accion) return;
      const nombre = (accion as HTMLElement).dataset['accion'];
      if (nombre === 'cerrar') { this.#cerrarFicha(); return; }
      if (nombre === 'confirmar') void this.#changeState('confirmada');
      else if (nombre === 'anular') void this.#changeState('cancelada');
    }

    #onShadowKeyDown(e: Event): void {
      const keyboard = e as KeyboardEvent;
      if (keyboard.key !== 'Escape') return;
      if (this.#ficha.hidden) return;
      keyboard.preventDefault();
      this.#cerrarFicha();
    }

    /** Abre la ficha de una reserva (con sus datos y sus acciones). */
    #openCard(reserva: Reservation): void {
      this.#foco = (this.shadowRoot!.activeElement as HTMLElement | null) ?? null;
      this.#reservationOpen = reserva;
      this.#paintCard();
      this.#ficha.hidden = false;
      const cerrar = this.shadowRoot!.querySelector<HTMLElement>('.ficha-cerrar');
      cerrar?.focus();
    }

    /** Cierra la ficha (y devuelve el foco donde estaba). */
    #cerrarFicha(): void {
      if (this.#ficha.hidden) return;
      this.#ficha.hidden = true;
      this.#reservationOpen = null;
      this.#paintCard();
      this.#foco?.focus();
      this.#foco = null;
    }

    /** Cambia el estado de la reserva abierta (en la base de datos del navegador y en la agenda). */
    async #changeState(estado: string): Promise<void> {
      const reserva = this.#reservationOpen;
      if (!reserva) return;
      const actualizada: Reservation = { ...reserva, estado };
      this.#reservationOpen = actualizada;
      const inBase = this.#reservas.some((r) => r.id === reserva.id);
      if (this.base && inBase) {
        try {
          await saveStateReservation(this.base, reserva.id, estado);
          this.#reservas = await readReservations(this.base);
        } catch {
          // Sin base de datos: el estado vive en memoria.
        }
      }
      this.#events = this.#events.map((e) => (e.tipo === 'reserva' && String(e.id).replace(/^reserva:/, '') === reserva.id ? { ...e, estado } : e));
      this.#render();
      this.#paintCard();
      emit(this, 'iswc-reserva-cambio', { reserva: actualizada, estado });
    }

    /** Pinta la ficha de la reserva abierta (o la deja vacía si no hay ninguna). */
    #paintCard(): void {
      const reserva = this.#reservationOpen;
      this.#cardTitle.textContent = this.t('fichaReserva');
      if (!reserva) {
        this.#cardData.replaceChildren();
        return;
      }
      const etiqueta = (clave: string): string => {
        const valor = reserva[clave as keyof Reservation];
        if (valor === undefined || valor === null || valor === '') return this.t('sinDato');
        if (clave === 'estado') return States[valor as keyof typeof States] ?? String(valor);
        return String(valor);
      };
      const campos: [string, string][] = [
        ['cliente', this.t('cliente')],
        ['fecha', this.t('fecha')],
        ['hora', this.t('hora')],
        ['mesa', this.t('mesa')],
        ['turno', this.t('turno')],
        ['personas', this.t('personas')],
        ['estado', this.t('estado')],
        ['notas', this.t('notas')],
      ];
      this.#cardData.innerHTML = campos
        .map(([clave, texto]) => `<dt>${escapeHtml(texto)}</dt><dd>${escapeHtml(etiqueta(clave))}</dd>`)
        .join('');
    }

    #render(): void {
      const view = this.getAttribute('view') || 'month';
      const locale = this.getAttribute('locale') || 'es';
      this.#titulo.textContent = titleFor(this.#cursor, view, locale);
      if (view === 'month') this.#renderMonth(locale);
      else this.#renderWeekOrDay(view, locale);
      emit(this, 'iswc-mesas-reservadas', { fecha: ymd(this.#cursor), mesas: this.mesasReservadas() });
    }

    /** La pastilla de un evento (la «R» es la de la mesa reservada). */
    #pastilla(e: CalEvent): string {
      const reserva = e.tipo === 'reserva';
      const viva = reserva ? isReservationActive({ id: e.id, fecha: e.date, estado: e.estado }) : true;
      const marca = reserva && viva ? '<span class="r-mark" aria-hidden="true">R</span>' : '';
      const mesa = e.mesa ? ` · ${escapeHtml(e.mesa)}` : '';
      const texto = reserva ? `${escapeHtml(e.title || this.t('sinReservas'))}${mesa}` : escapeHtml(e.title);
      const classes = ['ev'];
      if (reserva) classes.push('res');
      if (reserva && !viva) classes.push('anulada');
      const rotulo = reserva ? `${this.t('mesaReservada')}: ${texto}` : texto;
      const resId = reserva ? ` data-resid="${escapeHtml(String(e.id).replace(/^reserva:/, ''))}"` : '';
      return `<button type="button" class="${classes.join(' ')}" data-evid="${escapeHtml(e.id)}"${resId} data-iso="${escapeHtml(e.date)}" style="--c:${e.color || 'var(--iswc-accent)'}" aria-label="${escapeHtml(rotulo)}">${marca}<span class="ev-txt">${texto}</span></button>`;
    }

    #renderMonth(locale: string): void {
      const firstDay = Number(this.getAttribute('first-day') ?? 1);
      const monthStart = new Date(this.#cursor.getFullYear(), this.#cursor.getMonth(), 1);
      const monthEnd = new Date(this.#cursor.getFullYear(), this.#cursor.getMonth() + 1, 0);
      const offset = (monthStart.getDay() - firstDay + 7) % 7;
      const start = new Date(monthStart);
      start.setDate(start.getDate() - offset);
      const totalDays = Math.ceil((offset + monthEnd.getDate()) / 7) * 7;
      const today = new Date();
      const wd = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
      const dayOffset = (i: number): string => wd[(i + firstDay - 1) % 7] ?? '';
      const eventos = this.#allTheEvents();
      let html = `<div class="month">`;
      for (let i = 0; i < 7; i++) html += `<div class="wk-head">${dayOffset(i)}</div>`;
      for (let i = 0; i < totalDays; i++) {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        const iso = ymd(d);
        const inMonth = d.getMonth() === this.#cursor.getMonth();
        const isToday = sameDay(d, today);
        const events = eventos.filter((e: CalEvent) => e.date === iso).slice(0, 3);
        const rotulo = d.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
        html += `<div class="day ${inMonth ? '' : 'out'} ${isToday ? 'today' : ''}" data-iso="${iso}" role="button" tabindex="0" aria-label="${escapeHtml(rotulo)}">
          <span class="num">${d.getDate()}</span>
          <ul class="events">${events.map((e: CalEvent) => `<li>${this.#pastilla(e)}</li>`).join('')}</ul>
        </div>`;
      }
      html += `</div>`;
      this.#grid.innerHTML = html;
      this.#grid.dataset['view'] = 'month';
    }

    #renderWeekOrDay(view: string, locale: string): void {
      const firstDay = Number(this.getAttribute('first-day') ?? 1);
      const startHour = Number(this.getAttribute('hours-start') ?? 7);
      const endHour = Number(this.getAttribute('hours-end') ?? 20);
      const refDate = new Date(this.#cursor);
      // inicio de la semana
      const day = refDate.getDay();
      const offset = (day - firstDay + 7) % 7;
      const weekStart = new Date(refDate);
      weekStart.setDate(refDate.getDate() - offset);
      const daysCount = view === 'week' ? 7 : 1;
      const headerDay = (i: number): Date => {
        const d = new Date(weekStart);
        if (view === 'day') return new Date(refDate);
        d.setDate(weekStart.getDate() + i);
        return d;
      };
      const eventos = this.#allTheEvents();
      let html = `<div class="grid-week"><div class="axis"></div>`;
      for (let i = 0; i < daysCount; i++) {
        const d = headerDay(i);
        const iso = ymd(d);
        html += `<div class="col-head" data-iso="${iso}">${d.toLocaleDateString(locale, { weekday: 'short', day: '2-digit' })}</div>`;
      }
      html += `</div><div class="hours">`;
      html += `<div class="axis">`;
      for (let h = startHour; h < endHour; h++) html += `<div class="hour">${pad(String(h))}:00</div>`;
      html += `</div>`;
      for (let i = 0; i < daysCount; i++) {
        const d = headerDay(i);
        const iso = ymd(d);
        html += `<div class="day-col" data-iso="${iso}">`;
        for (let h = startHour; h < endHour; h++) {
          html += `<button class="cell-hour" data-iso="${iso}" data-hour="${h}" aria-label="${iso} ${pad(String(h))}:00"></button>`;
        }
        // eventos del día
        const events = eventos.filter((e: CalEvent) => e.date === iso);
        for (const e of events) {
          if (!e.start) continue;
          const [hh, mm] = (e.start || '00:00').split(':').map(Number);
          const topPct = ((hh - startHour) + mm / 60) / (endHour - startHour);
          const endMin = e.end ? (() => { const [eh, em] = (e.end ?? '').split(':').map(Number); return (eh - startHour) + em / 60; })() : (hh - startHour) + 1;
          const heightPct = Math.max(((endMin) / (endHour - startHour)) - topPct, 1 / (endHour - startHour));
          const reserva = e.tipo === 'reserva';
          const viva = reserva ? isReservationActive({ id: e.id, fecha: e.date, estado: e.estado }) : true;
          const marca = reserva && viva ? '<span class="r-mark" aria-hidden="true">R</span>' : '';
          const mesa = e.mesa ? ` · ${escapeHtml(e.mesa)}` : '';
          const estado = e.estado ? ` · ${escapeHtml(States[e.estado as keyof typeof States] ?? e.estado)}` : '';
          const classes = ['ev-block'];
          if (reserva) classes.push('res');
          if (reserva && !viva) classes.push('anulada');
          const rotulo = reserva ? `${this.t('mesaReservada')}: ${e.title || ''}${mesa}` : e.title;
          const resId = reserva ? ` data-resid="${escapeHtml(String(e.id).replace(/^reserva:/, ''))}"` : '';
          html += `<button type="button" class="${classes.join(' ')}" data-evid="${escapeHtml(e.id)}"${resId} data-iso="${iso}" style="top:${(topPct * 100).toFixed(2)}%; height:${(heightPct * 100).toFixed(2)}%; --c:${e.color || 'var(--iswc-accent)'}" aria-label="${escapeHtml(rotulo)}">
            ${marca}<strong>${escapeHtml(e.title || '')}</strong><small>${escapeHtml(`${e.start}${e.end ? `–${e.end}` : ''}${mesa}${estado}`)}</small>
          </button>`;
        }
        html += `</div>`;
      }
      html += `</div>`;
      this.#grid.innerHTML = html;
      this.#grid.dataset['view'] = view;
    }
  }

  function shift(date: Date, view: string, dir: number): Date {
    const d = new Date(date);
    if (view === 'month') d.setMonth(d.getMonth() + dir);
    else if (view === 'week') d.setDate(d.getDate() + 7 * dir);
    else d.setDate(d.getDate() + dir);
    return d;
  }

  function titleFor(d: Date, view: string, locale: string): string {
    if (view === 'month') return d.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
    if (view === 'week') {
      const day = d.getDay();
      const offset = (day + 6) % 7;
      const start = new Date(d);
      start.setDate(d.getDate() - offset);
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      const fmt: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short' };
      return `${start.toLocaleDateString(locale, fmt)} – ${end.toLocaleDateString(locale, fmt)}`;
    }
    return d.toLocaleDateString(locale, { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  }

  /** La fecha ISO (`YYYY-MM-DD`) en hora LOCAL: como UTC se corría de día en los husos negativos. */
  function parseIso(iso: string): Date {
    const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
    if (!partes) return new Date(iso);
    return new Date(Number(partes[1]), Number(partes[2]) - 1, Number(partes[3]));
  }

  function pad(n: string | number): string { return String(n).padStart(2, '0'); }
  function ymd(d: Date): string {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }
  function sameDay(a: Date, b: Date): boolean {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }
  define(IswcFullCalendar);
})();
