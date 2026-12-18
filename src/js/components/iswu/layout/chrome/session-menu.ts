// @contexto INDICE.md · src/components/layout/session-menu.md
import { emit, upgradeProperties, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import '../../actions/menus/dropdown.ts';
import '../../actions/menus/dropdown-item.ts';
import './login.js';
import { type LoginChoice, type LoginDropdownSubmit, type LoginMode, type SessionMenuEvents } from '../schemas.ts';
import css from 'iswc:css';

/**
 * <iswc-session-menu> — La sesion en la barra: UNA pieza con DOS modos (grupo 20 del plan del ecosistema).
 *
 * El acceso compacto (`iswc-login-dropdown`) y el menu de sesion son el MISMO tag con distinto modo:
 *   mode="login"    (default) el boton "Entrar" que despliega el acceso (usuario/contraseña o token)
 *   mode="session"            el chip del usuario con su menu (perfil, items propios y "Cerrar sesion")
 *
 * El tag viejo `iswc-login-dropdown` es el ALIAS de este (el puente minimo, con fecha): el mismo tag con
 * el modo `login` ya fijado. No hay copia del codigo: una sola implementacion.
 *
 * Reusa <iswc-dropdown> (anclaje) y <iswc-login compact> (usuario/contraseña). NO autentica, NO hace
 * fetch y NO guarda credenciales ni tokens: emite `iswc-login-submit` y `iswc-logout` y la app resuelve,
 * devolviendo `loading`, `error`, `choices` o llamando a `reset()`.
 *
 * Atributos
 *   mode            login | session (default login; `logged` presente y sin `mode` = session)
 *   logged          hay sesion (puente: equivale a mode="session")
 *   label           texto del disparador del acceso (default "Entrar"; se oculta < 52rem)
 *   heading         titulo opcional del panel de acceso
 *   placement       colocacion del panel (default bottom-end)
 *   modes           "password" (default), "token" o "password token" (muestra selector)
 *   remember        estado inicial de "Recordar"
 *   open            abre el panel (reflejado)
 *   password-label  rotulo del modo usuario/contrasena (default "Usuario")
 *   token-label     rotulo del modo token (default "Token")
 *   token-placeholder
 *   choices-heading texto sobre la lista de opciones (default "Elige con cual entrar")
 *   back-label      boton para volver de la lista (default "Volver")
 *   tab-label       pestana del formulario, visible solo con slot extra (default "Entrar")
 *   extra-label     pestana del slot extra (default "Mas opciones")
 *   name            nombre completo del usuario (modo session)
 *   subtitle        linea secundaria (rol, empresa, correo…)
 *   avatar          URL de la imagen del avatar (sin ella, iniciales)
 *   logout-label    texto del item de salida (default "Cerrar sesion")
 *
 * Slots
 *   (default)  <iswc-dropdown-item> propios del menu de sesion
 *   extra      contenido de una segunda pestana del acceso; sin el no hay pestanas
 *
 * Propiedades: error (string), loading (boolean), choices ({ id, label, icon? }[]), logged (boolean)
 * Metodos: show(), hide(), reset()
 *
 * Eventos
 *   iswc-login-submit { mode, username, password, remember, provider?, token?, choice? }
 *   iswc-logout       {}
 *
 * Parts: trigger, panel, heading, tabs, tab-main, tab-extra, modes, mode, login, token, token-input,
 *        error, choices, choice, back, extra, avatar, name, profile, profile-name, profile-subtitle, logout
 * Custom states: loading, choosing, open, logged
 */

const HTML_TEMPLATE = `
<iswc-dropdown class="acc" placement="bottom-end">
  <iswc-button slot="trigger" class="acc-trigger" part="trigger" variant="filled" color="brand">
    <iswc-icon slot="start" icon="mdi:login" aria-hidden="true"></iswc-icon>
    <span class="acc-trigger-text"></span>
  </iswc-button>
  <div class="acc-panel" part="panel">
    <div class="acc-heading" part="heading" hidden></div>
    <iswc-tab-group class="acc-tabs solo" part="tabs" active="main" size="sm" without-scroll-controls>
      <iswc-tab slot="nav" class="acc-tab-main" part="tab-main" panel="main"></iswc-tab>
      <iswc-tab slot="nav" class="acc-tab-extra" part="tab-extra" panel="extra"></iswc-tab>
      <iswc-tab-panel class="acc-tab-body" name="main">
        <div class="acc-stack">
          <div class="acc-modes" part="modes" role="tablist" aria-label="Forma de ingreso" hidden>
            <button type="button" class="acc-mode" part="mode" role="tab" data-mode="password"></button>
            <button type="button" class="acc-mode" part="mode" role="tab" data-mode="token"></button>
          </div>
          <iswc-login class="acc-login" part="login" compact password-toggle></iswc-login>
          <div class="acc-token" part="token" hidden>
            <label class="acc-token-label" for="acc-token"></label>
            <textarea id="acc-token" class="acc-token-input" part="token-input" rows="3" spellcheck="false" autocomplete="off"></textarea>
            <iswc-callout class="acc-error" part="error" color="danger" role="alert" hidden></iswc-callout>
            <div class="acc-actions">
              <iswc-button class="acc-token-submit" variant="filled" color="brand" size="sm">Entrar</iswc-button>
            </div>
          </div>
          <div class="acc-choices" part="choices" hidden>
            <p class="acc-choices-heading"></p>
            <iswc-callout class="acc-choices-error" color="danger" role="alert" hidden></iswc-callout>
            <div class="acc-choices-list" role="list"></div>
            <iswc-button class="acc-back" part="back" variant="plain" color="neutral" size="sm"></iswc-button>
          </div>
        </div>
      </iswc-tab-panel>
      <iswc-tab-panel class="acc-tab-body" name="extra">
        <div class="acc-extra" part="extra"><slot name="extra"></slot></div>
      </iswc-tab-panel>
    </iswc-tab-group>
  </div>
</iswc-dropdown>
<iswc-dropdown class="ses" placement="bottom-end" hidden>
  <iswc-button slot="trigger" class="ses-trigger" part="trigger" variant="plain" color="neutral">
    <iswc-avatar slot="start" class="ses-avatar" part="avatar"></iswc-avatar>
    <span class="ses-name" part="name"></span>
  </iswc-button>
  <div class="ses-profile" part="profile">
    <span class="ses-profile-name" part="profile-name"></span>
    <span class="ses-profile-subtitle" part="profile-subtitle" hidden></span>
  </div>
  <iswc-divider></iswc-divider>
  <slot></slot>
  <iswc-dropdown-item class="ses-logout" part="logout" value="logout" color="danger">
    <iswc-icon slot="icon" icon="mdi:logout" aria-hidden="true"></iswc-icon>
    <span class="ses-logout-label"></span>
  </iswc-dropdown-item>
</iswc-dropdown>`;

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = HTML_TEMPLATE;

/** Los dos modos de la pieza: el acceso y la sesion activa. */
type ModeBar = 'login' | 'session';

function iniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return '?';
  const a = partes[0]![0] ?? '';
  const b = partes.length > 1 ? partes[partes.length - 1]![0] ?? '' : partes[0]![1] ?? '';
  return (a + b).toUpperCase();
}

class IswcSessionMenu extends IswcReactive {
  static override tag = 'iswc-session-menu';
  declare static events: SessionMenuEvents;
  static override css = css;
  static override deps = ['iswc-button', 'iswc-icon', 'iswc-callout', 'iswc-avatar', 'iswc-divider'];
  static override observed = [
    'mode', 'logged', 'name', 'subtitle', 'avatar', 'placement', 'logout-label',
    'label', 'heading', 'modes', 'remember',
    'password-label', 'token-label', 'token-placeholder', 'choices-heading', 'back-label',
    'tab-label', 'extra-label',
  ];

  #error = '';
  #loading = false;
  #choices: LoginChoice[] = [];
  #mode: LoginMode = 'password';
  /** Ultimo envio, en memoria, para completar la eleccion de `choices`. Nunca se persiste. */
  #pending: LoginDropdownSubmit | null = null;

  #acc!: HTMLElement & { show(): void; hide(): void };
  #login!: HTMLElement & { reset?: () => void; remember?: boolean };
  #tabs!: HTMLElement & { active: string };
  #ses!: HTMLElement & { show(): void; hide(): void };
  #logout!: HTMLElement;
  #root!: ShadowRoot;

  constructor() {
    super();
    this.#root = this.shadowRoot!;
    this.#root.appendChild(TEMPLATE.content.cloneNode(true));
    this.#acc = this.#q<HTMLElement & { show(): void; hide(): void }>('.acc')!;
    this.#login = this.#q<HTMLElement & { reset?: () => void; remember?: boolean }>('.acc-login')!;
    this.#tabs = this.#q<HTMLElement & { active: string }>('.acc-tabs')!;
    this.#ses = this.#q<HTMLElement & { show(): void; hide(): void }>('.ses')!;
    this.#logout = this.#q<HTMLElement>('.ses-logout')!;
    this.#wire();
  }

  override onConnected(): void {
    upgradeProperties(this, ['error', 'loading', 'choices']);
    this.#login.toggleAttribute('remember', this.hasAttribute('remember'));
    this.#render();
  }

  override onAttributeChanged(name: string): void {
    if (name === 'open') {
      if (this.hasAttribute('open')) this.#dropdownActive()?.show();
      else this.#closeDeployables();
    }
    if (name === 'remember') this.#login.toggleAttribute('remember', this.hasAttribute('remember'));
    this.#render();
  }

  /* ── API publica ─────────────────────────────────────────── */

  get error(): string { return this.#error; }
  set error(v: string | null | undefined) { this.#error = String(v ?? ''); this.#render(); }

  get loading(): boolean { return this.#loading; }
  set loading(v: boolean) { this.#loading = !!v; this.#render(); }

  get choices(): LoginChoice[] { return this.#choices.map((c) => ({ ...c })); }
  set choices(v: LoginChoice[] | null | undefined) {
    this.#choices = (Array.isArray(v) ? v : [])
      .filter((c) => c && c.id != null)
      .map((c) => ({ id: String(c.id), label: String(c.label ?? c.id), icon: c.icon ? String(c.icon) : undefined }));
    this.#render();
  }

  @prop({ type: 'bool' }) accessor open: boolean = false;

  /** El modo de la pieza: `login` (el acceso) o `session` (la sesion activa). */
  get mode(): ModeBar { return this.#modo(); }
  set mode(v: ModeBar) { this.setAttribute('mode', v === 'session' ? 'session' : 'login'); }

  /** Hay sesion: el puente de los nombres viejos (equivale a `mode="session"`). */
  get logged(): boolean { return this.#modo() === 'session'; }
  set logged(v: boolean) {
    this.toggleAttribute('logged', !!v);
    this.removeAttribute('mode');
    if (v) this.#closeDeployables();
  }

  show(): void { this.open = true; }
  hide(): void { this.open = false; }

  /** Estado inicial: sin error, sin carga, sin opciones, contrasena y token vacios, panel cerrado. */
  reset(): void {
    this.#error = '';
    this.#loading = false;
    this.#choices = [];
    this.#pending = null;
    this.#login.reset?.();
    const ta = this.#q<HTMLTextAreaElement>('.acc-token-input');
    if (ta) ta.value = '';
    this.#tabs.active = 'main';
    this.hide();
    this.#render();
  }

  /* ── Internos ────────────────────────────────────────────── */

  #q<T extends Element>(sel: string): T | null { return this.#root.querySelector(sel) as T | null; }

  /** El modo: el atributo `mode` manda; sin el, `logged` presente = sesion. */
  #modo(): ModeBar {
    const attr = this.getAttribute('mode');
    if (attr === 'login' || attr === 'session') return attr;
    return this.hasAttribute('logged') ? 'session' : 'login';
  }

  /** Cierra los dos desplegables: tras cambiar de modo, el que quedo abierto puede ser el otro. */
  #closeDeployables(): void {
    this.#acc?.hide();
    this.#ses?.hide();
  }

  /** El desplegable del modo activo (el acceso o el menu de sesion). */
  #dropdownActive(): (HTMLElement & { show(): void; hide(): void }) | null {
    return this.#modo() === 'session' ? this.#ses : this.#acc;
  }

  #modes(): LoginMode[] {
    const raw = (this.getAttribute('modes') || 'password').toLowerCase().split(/[\s,|]+/);
    const out = raw.filter((m): m is LoginMode => m === 'password' || m === 'token');
    return out.length ? Array.from(new Set(out)) : ['password'];
  }

  #wire(): void {
    // El submit de <iswc-login> se intercepta aqui: el host emite UNO solo, ya completo.
    this.#login.addEventListener('iswc-login-submit', (ev) => {
      ev.stopPropagation();
      const d = (ev as CustomEvent<{ username: string; password: string; remember: boolean; provider?: string }>).detail;
      this.#submit({ mode: 'password', username: d.username, password: d.password, remember: !!d.remember, provider: d.provider });
    });
    this.#login.addEventListener('iswc-remember-change', (ev) => ev.stopPropagation());

    this.#q('.acc-token-submit')?.addEventListener('click', () => this.#submitToken());
    this.#q('.acc-token-input')?.addEventListener('keydown', (ev) => {
      const k = ev as KeyboardEvent;
      if (k.key === 'Enter' && (k.ctrlKey || k.metaKey)) {
        k.preventDefault();
        this.#submitToken();
      }
    });

    const modes = this.#q<HTMLElement>('.acc-modes')!;
    modes.addEventListener('click', (ev) => {
      const btn = (ev.target as Element | null)?.closest?.('[data-mode]') as HTMLElement | null;
      const m = btn?.dataset.mode;
      if (m === 'password' || m === 'token') this.#setMode(m, true);
    });
    modes.addEventListener('keydown', (ev) => {
      const k = ev as KeyboardEvent;
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(k.key)) return;
      const visibles = Array.from(modes.querySelectorAll<HTMLElement>('.acc-mode')).filter((b) => !b.hidden);
      const i = visibles.indexOf(k.target as HTMLElement);
      if (i < 0) return;
      k.preventDefault();
      let next = i;
      if (k.key === 'ArrowRight') next = (i + 1) % visibles.length;
      else if (k.key === 'ArrowLeft') next = (i - 1 + visibles.length) % visibles.length;
      else if (k.key === 'Home') next = 0;
      else next = visibles.length - 1;
      visibles[next]!.focus();
      const m = visibles[next]!.dataset.mode as LoginMode;
      this.#setMode(m, false);
    });

    // Las flechas dentro del panel son de sus controles, no de la lista del menu.
    this.#q('.acc-panel')?.addEventListener('keydown', (ev) => {
      const k = (ev as KeyboardEvent).key;
      if (k === 'ArrowUp' || k === 'ArrowDown') ev.stopPropagation();
    });

    this.#q('.acc-back')?.addEventListener('click', () => {
      this.#choices = [];
      this.#render();
    });

    this.#q('.acc-choices-list')?.addEventListener('click', (ev) => {
      const btn = (ev.target as Element | null)?.closest?.('[data-choice]') as HTMLElement | null;
      const id = btn?.dataset.choice;
      if (!id || !this.#pending || this.#loading) return;
      this.#submit({ ...this.#pending, choice: id });
    });

    this.#q('slot[name="extra"]')?.addEventListener('slotchange', () => this.#render());

    this.#acc.addEventListener('iswc-after-show', () => {
      this.toggleAttribute('open', true);
      this.estado('open', true);
      requestAnimationFrame(() => {
        if (this.#tabs.active === 'extra') return;
        if (this.#choices.length) this.#q<HTMLElement>('.acc-choices-list iswc-button')?.focus();
        else if (this.#mode === 'token') this.#q<HTMLElement>('.acc-token-input')?.focus();
        else this.#login.focus();
      });
    });
    this.#acc.addEventListener('iswc-after-hide', () => {
      this.toggleAttribute('open', false);
      this.estado('open', false);
    });

    this.#ses.addEventListener('iswc-select', (ev) => {
      const item = (ev as CustomEvent<{ item?: HTMLElement }>).detail?.item;
      if (item !== this.#logout) return;
      // El item de salida es interno: no se filtra como iswc-select, se traduce a iswc-logout.
      ev.stopPropagation();
      emit(this, 'iswc-logout', {});
    });
    this.#ses.addEventListener('iswc-after-show', () => {
      this.toggleAttribute('open', true);
      this.estado('open', true);
    });
    this.#ses.addEventListener('iswc-after-hide', () => {
      this.toggleAttribute('open', false);
      this.estado('open', false);
    });
  }

  #setMode(m: LoginMode, focus: boolean): void {
    if (!this.#modes().includes(m)) return;
    this.#mode = m;
    this.#error = '';
    this.#render();
    if (focus) this.#q<HTMLElement>(`.acc-mode[data-mode="${m}"]`)?.focus();
  }

  #submitToken(): void {
    const ta = this.#q<HTMLTextAreaElement>('.acc-token-input');
    const token = String(ta?.value ?? '').replace(/\s+/g, '');
    if (!token) {
      this.#error = 'Pega el token';
      this.#render();
      return;
    }
    this.#submit({ mode: 'token', username: '', password: '', remember: !!this.#login.remember, token });
  }

  #submit(detail: LoginDropdownSubmit): void {
    if (this.#loading) return;
    this.#error = '';
    this.#pending = { ...detail, choice: undefined };
    const out: LoginDropdownSubmit = { ...detail };
    if (out.choice === undefined) delete out.choice;
    if (out.token === undefined) delete out.token;
    if (out.provider === undefined) delete out.provider;
    this.#render();
    emit(this, 'iswc-login-submit', out);
  }

  /** El panel solo tiene pestanas si la app puso contenido en el slot `extra` (directo o reenviado). */
  #renderTabs(): void {
    const slot = this.#q<HTMLSlotElement>('slot[name="extra"]')!;
    const hasExtra = slot.assignedNodes({ flatten: true }).length > 0;
    this.#tabs.classList.toggle('solo', !hasExtra);
    if (!hasExtra && this.#tabs.active !== 'main') this.#tabs.active = 'main';
    this.#q<HTMLElement>('.acc-tab-main')!.textContent = this.getAttribute('tab-label') || 'Entrar';
    this.#q<HTMLElement>('.acc-tab-extra')!.textContent = this.getAttribute('extra-label') || 'Más opciones';
  }

  #render(): void {
    if (!this.#root) return;
    const modo = this.#modo();
    this.#acc.hidden = modo !== 'login';
    this.#ses.hidden = modo !== 'session';
    this.estado('logged', modo === 'session');
    this.#renderAcceso();
    this.#renderSession();
  }

  /** El modo `login`: el boton "Entrar" y su panel de acceso. */
  #renderAcceso(): void {
    this.#renderTabs();
    const label = this.getAttribute('label') || 'Entrar';
    const trigger = this.#q<HTMLElement>('.acc-trigger')!;
    this.#q<HTMLElement>('.acc-trigger-text')!.textContent = label;
    trigger.setAttribute('aria-label', label);
    trigger.setAttribute('title', label);
    this.#acc.setAttribute('placement', this.getAttribute('placement') || 'bottom-end');

    const heading = this.getAttribute('heading');
    const h = this.#q<HTMLElement>('.acc-heading')!;
    h.textContent = heading ?? '';
    h.hidden = !heading;

    const modes = this.#modes();
    if (!modes.includes(this.#mode)) this.#mode = modes[0]!;
    const choosing = this.#choices.length > 0;

    const modesEl = this.#q<HTMLElement>('.acc-modes')!;
    modesEl.hidden = modes.length < 2 || choosing;
    for (const b of modesEl.querySelectorAll<HTMLElement>('.acc-mode')) {
      const m = b.dataset.mode as LoginMode;
      b.hidden = !modes.includes(m);
      b.textContent = m === 'token'
        ? (this.getAttribute('token-label') || 'Token')
        : (this.getAttribute('password-label') || 'Usuario');
      const on = m === this.#mode;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.setAttribute('tabindex', on ? '0' : '-1');
    }

    this.#login.hidden = choosing || this.#mode !== 'password';
    this.#login.toggleAttribute('busy', this.#loading);
    if (this.#error && this.#mode === 'password' && !choosing) this.#login.setAttribute('error', this.#error);
    else this.#login.removeAttribute('error');

    const token = this.#q<HTMLElement>('.acc-token')!;
    token.hidden = choosing || this.#mode !== 'token';
    this.#q<HTMLElement>('.acc-token-label')!.textContent = this.getAttribute('token-label') || 'Token';
    const ta = this.#q<HTMLTextAreaElement>('.acc-token-input')!;
    ta.placeholder = this.getAttribute('token-placeholder') || 'Pega el token';
    ta.disabled = this.#loading;
    const tokenError = this.#q<HTMLElement>('.acc-token .acc-error')!;
    tokenError.hidden = !(this.#error && this.#mode === 'token' && !choosing);
    tokenError.textContent = this.#error;
    const tokenSubmit = this.#q<HTMLElement>('.acc-token-submit')!;
    tokenSubmit.toggleAttribute('loading', this.#loading);
    tokenSubmit.toggleAttribute('disabled', this.#loading);

    const choices = this.#q<HTMLElement>('.acc-choices')!;
    choices.hidden = !choosing;
    this.#q<HTMLElement>('.acc-choices-heading')!.textContent = this.getAttribute('choices-heading') || 'Elige con cuál entrar';
    this.#q<HTMLElement>('.acc-back')!.textContent = this.getAttribute('back-label') || 'Volver';
    const choicesError = this.#q<HTMLElement>('.acc-choices-error')!;
    choicesError.hidden = !(this.#error && choosing);
    choicesError.textContent = this.#error;
    this.#renderChoices();

    this.estado('loading', this.#loading);
    this.estado('choosing', choosing);
    if (this.#loading) this.setAttribute('aria-busy', 'true');
    else this.removeAttribute('aria-busy');
  }

  #renderChoices(): void {
    const list = this.#q<HTMLElement>('.acc-choices-list')!;
    const signature = this.#choices.map((c) => `${c.id}|${c.label}|${c.icon ?? ''}`).join(';');
    if (list.dataset.signature !== signature) {
      list.dataset.signature = signature;
      list.replaceChildren(...this.#choices.map((c) => {
        const b = document.createElement('iswc-button');
        b.className = 'acc-choice';
        b.setAttribute('part', 'choice');
        b.setAttribute('variant', 'soft');
        b.setAttribute('role', 'listitem');
        b.dataset.choice = c.id;
        const icon = document.createElement('iswc-icon');
        icon.setAttribute('slot', 'start');
        icon.setAttribute('icon', c.icon || 'mdi:domain');
        icon.setAttribute('aria-hidden', 'true');
        b.append(icon, document.createTextNode(c.label));
        return b;
      }));
    }
    for (const b of list.querySelectorAll<HTMLElement>('.acc-choice')) {
      b.toggleAttribute('loading', this.#loading);
      b.toggleAttribute('disabled', this.#loading);
    }
  }

  /** El modo `session`: el chip del usuario y su menu. */
  #renderSession(): void {
    this.#ses.setAttribute('placement', this.getAttribute('placement') || 'bottom-end');
    const nombre = (this.getAttribute('name') || '').trim();
    const visible = nombre.split(/\s+/)[0] || '';
    const subtitle = (this.getAttribute('subtitle') || '').trim();
    const avatar = this.#q<HTMLElement>('.ses-avatar')!;
    const imagen = this.getAttribute('avatar');
    if (imagen) avatar.setAttribute('image', imagen);
    else avatar.removeAttribute('image');
    avatar.setAttribute('initials', iniciales(nombre));
    avatar.setAttribute('label', nombre || 'Usuario');

    this.#q<HTMLElement>('.ses-name')!.textContent = visible;
    const trigger = this.#q<HTMLElement>('.ses-trigger')!;
    trigger.setAttribute('aria-label', nombre ? `Sesión de ${nombre}` : 'Sesión');
    trigger.setAttribute('title', nombre);
    this.#q<HTMLElement>('.ses-profile-name')!.textContent = nombre;
    const sub = this.#q<HTMLElement>('.ses-profile-subtitle')!;
    sub.textContent = subtitle;
    sub.hidden = !subtitle;
    this.#q<HTMLElement>('.ses-logout-label')!.textContent = this.getAttribute('logout-label') || 'Cerrar sesión';
  }
}

define(IswcSessionMenu);

/**
 * <iswc-login-dropdown> — Alias de <iswc-session-menu>: el MISMO tag con el modo `login` ya fijado
 * (el acceso compacto de la barra). El tag viejo sigue enrutando y conserva su ficha y su demo.
 */
class IswcLoginDropdown extends IswcSessionMenu {
  static override tag = 'iswc-login-dropdown';

  constructor() {
    super();
    this.setAttribute('mode', 'login');
  }

  /** El alias es SOLO el acceso: su modo esta fijado. */
  override get mode(): ModeBar { return 'login'; }
  override set mode(_v: ModeBar) { this.setAttribute('mode', 'login'); }

  /** El alias es SOLO el acceso: `logged` no lo saca de su modo. */
  override get logged(): boolean { return false; }
  override set logged(_v: boolean) { this.setAttribute('mode', 'login'); }
}

define(IswcLoginDropdown, true);

// El mapa de tags (`HTMLElementTagNameMap`) NO se augmenta: eso exige `interface`, y la regla
// del autor prohibe `interface`. Ningun codigo de TypeScript crea estos tags por
// `createElement`, asi que no hace falta el mapa.
