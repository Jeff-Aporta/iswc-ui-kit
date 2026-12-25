// @contexto INDICE.md · src/components/feedback/palette-selector.md
import { computePosition, createPopupDismiss } from '@jeff-aporta/iswc-base/core/position.min.mjs';
import { encajar, seguirPanel } from '../../../base/seguir-panel.js';
import { guardarAppCfg, leerAppCfg } from '@jeff-aporta/iswc-base/core/app-init.min.mjs';
import { emit, IswcElement, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { PALETTE_FAMILIES } from '@jeff-aporta/iswc-base/styles/palette-build.min.mjs';
import { cambiarPaleta, escucharPaletas, paletaDefecto, paletasExternas, perfilDePaleta } from '@jeff-aporta/iswc-base/styles/palette-registry.min.mjs';
import { clickDeTeclado, debeEnfocarBuscador } from '../../../base/foco-buscador.js';
import { type Palette, type PaletteCruda, type PaletteSelectorEventos } from './schemas.ts';
// El editor de perfil viaja con el selector: quien carga el selector (por CDN, con un solo tag) recibe
// el editor y sus controles (el dial de ángulo y el rango de color) sin tener que pedirlos aparte.
import './palette-adjust';
import css from 'iswc:css';

/**
 * <iswc-palette-selector> — Web Component (vanilla).
 *
 * Selector de paletas + interruptor Panda. NO trae paletas propias: lista las
 * que registran los plugins declarados (`iswcLoader.cargarPlugin` /
 * `cargarDeclarativos`, cada uno con su `palettes.json`). Cada opción
 * muestra la identidad de la paleta (fondo, papel, main, contraste y texto en
 * el tema activo), su nombre y su origen/ánimo; las opciones van agrupadas por
 * familia de tono y se filtran con el buscador.
 *
 * Atributos
 *   palettes      JSON con un catálogo propio: [{ value, label, h, s, b,
 *                 family?, origin?, mood?, contrastH?, contrastS?, contrastL?,
 *                 tint?, fontTint?, accent?, css? }]. Sin él = las de los plugins.
 *   value         paleta activa. La escribe (data-palette) en el target del scope.
 *   panda         booleano: modificador Panda activo (data-panda en el target).
 *   hide-panda    oculta el interruptor Panda.
 *   con-plugins   suma a `palettes` propias las que registraron plugins (`iswcLoader.cargarPlugin`); sin `palettes`
 *                 siempre se suman. Se redibuja solo al llegar paletas nuevas.
 *   scope         root | closest. root escribe <html>; closest el primer
 *                 ancestro con data-palette (si no hay, <html>).
 *   aria-label    etiqueta del trigger (default "Elegir paleta").
 *
 * Persistencia: con scope=root la elección queda en la config de la app
 * (`iswc:app-cfg` → `palette` y `panda`, ver core/app-init.ts). closest no persiste.
 *
 * Slots
 *   trigger       sustituye el botón interno por HTML del consumidor.
 *
 * Eventos (bubbles, composed)
 *   iswc-palette-change  detail: { value, palette, container }
 *   iswc-panda-change    detail: { panda, container }
 *
 * API JS
 *   el.palettes = [...]; el.value = 'turquesa'; el.panda = true;
 *   el.open() / close() / toggle()
 */

(() => {
  const FAMILY_LABEL = new Map(PALETTE_FAMILIES.map((f) => [f.value as string, f.label]));
  const FAMILY_ORDER = PALETTE_FAMILIES.map((f) => f.value as string);

  const SEARCH_MIN = 8;

  /** Cada selector tiene su propio panel de ajuste (el id del `aria-controls` no se repite en la página). */
  let SECUENCIA = 0;

  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = /* html */ `
    <div class="root">
      <slot name="trigger"></slot>
      <button type="button" part="trigger" class="trigger iswc-focus-ring" aria-haspopup="listbox" aria-expanded="false" aria-label="Elegir paleta" title="Elegir paleta">
        <span class="trigger__chip" aria-hidden="true"><span class="chip__main"></span><span class="chip__contrast"></span></span>
        <span part="label" class="trigger__label"></span>
        <iswc-icon class="trigger__caret" icon="mdi:chevron-down" aria-hidden="true"></iswc-icon>
      </button>
      <span class="live" part="live" role="status" aria-live="polite" aria-atomic="true"></span>
      <div part="panel" class="panel" hidden>
        <div class="panel__head">
          <input part="search" class="search iswc-focus-ring" type="search" placeholder="Buscar paleta" aria-label="Buscar paleta" autocomplete="off" />
          <button type="button" part="panda" class="panda iswc-focus-ring" role="switch" aria-checked="false" title="Panda: invierte el fondo de la página">
            <span class="panda__track" aria-hidden="true"><span class="panda__thumb"></span></span>
            <span class="panda__label">Panda</span>
          </button>
          <button type="button" part="adjust-toggle" class="adjust-toggle iswc-focus-ring" aria-expanded="false" aria-label="Ajustar el perfil de la paleta" title="Ajustar el perfil de la paleta" data-iswc-ok="@iswc-ok: el boton de la cabecera del desplegable comparte el estilo del trigger y del interruptor Panda del mismo panel; el iswc-button del kit trae otra forma.">
            <iswc-icon class="adjust-toggle__icon" icon="mdi:filter-variant" aria-hidden="true"></iswc-icon>
            Ajustar
          </button>
        </div>
        <div part="adjust" class="adjust" hidden></div>
        <div part="menu" class="menu" role="listbox" aria-label="Paletas disponibles"></div>
        <p class="empty" hidden>Sin coincidencias</p>
      </div>
    </div>
  `;

  const OBSERVED = ['palettes', 'value', 'panda', 'hide-panda', 'aria-label', 'scope', 'con-plugins'];

  // Primer ancestro con data-palette. No cuenta el host.
  function findPaletteContainer(from: Element | null | undefined): HTMLElement {
    let node: Element | null = from && from.nodeType === 1 ? from : null;
    while (node) {
      const parent = node.parentElement;
      if (parent) {
        const hit = parent.closest('[data-palette]');
        if (hit) return hit as HTMLElement;
      }
      const root = node.getRootNode?.();
      if (root instanceof ShadowRoot && root.host) {
        if (root.host !== from && root.host.hasAttribute('data-palette')) return root.host as HTMLElement;
        node = root.host;
        continue;
      }
      break;
    }
    return document.documentElement;
  }

  const norm = (v: string): string => v.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const num = (v: unknown): number | null => (v == null || v === '' || Number.isNaN(Number(v)) ? null : Number(v));
  const str = (v: unknown): string => (v == null ? '' : String(v).trim());

  /** Semillas de la paleta como custom properties (las derivadas las calcula el CSS del componente). */
  function paintSeeds(el: HTMLElement, p: Palette): void {
    if (p.h == null || !p.s || !p.b) {
      if (p.accent) el.style.setProperty('--iswc-swatch', p.accent);
      return;
    }
    el.style.setProperty('--sw-h', String(p.h));
    el.style.setProperty('--sw-s', p.s);
    el.style.setProperty('--sw-b', p.b);
    el.style.setProperty('--sw-ch', String(p.contrastH ?? p.h));
    el.style.setProperty('--sw-cs', p.contrastS || '80%');
    el.style.setProperty('--sw-cl', p.contrastL || '50%');
    el.style.setProperty('--sw-tint', String(p.tint ?? 1));
    el.style.setProperty('--sw-font-tint', String(p.fontTint ?? (p.tint === 0 ? 0 : 1)));
  }

  class IswcPaletteSelector extends IswcElement {
    static override tag = 'iswc-palette-selector';
    declare static events: PaletteSelectorEventos;
    static override css = css;
    static override deps = ['iswc-icon', 'iswc-palette-adjust'];
    static override observed = OBSERVED;

    #trigger!: HTMLButtonElement;
    #panel!: HTMLElement;
    #menu!: HTMLElement;
    #search!: HTMLInputElement;
    #pandaBtn!: HTMLButtonElement;
    #adjustBtn!: HTMLButtonElement;
    #adjustBox!: HTMLElement;
    #empty!: HTMLElement;
    #live!: HTMLElement;
    #slotTrigger!: HTMLSlotElement;
    #palettes: Palette[] = [];
    #value = '';
    #loadedCSS = new Set<string>();
    #scopeObs: MutationObserver | null = null;
    #applying = false;
    #fromOutside = false;
    #hold = false;
    #sinPlugins: (() => void) | null = null;

    #dismiss = createPopupDismiss(this, {
      onEscape: () => { this.#setOpen(false); this.#trigger.focus(); },
      onOutside: () => this.#setOpen(false),
    });

    constructor() {
      super();
      const shadow = this.shadowRoot!;
      shadow.appendChild(TEMPLATE.content.cloneNode(true));
      this.#trigger = shadow.querySelector<HTMLButtonElement>('.trigger')!;
      this.#panel = shadow.querySelector<HTMLElement>('.panel')!;
      this.#menu = shadow.querySelector<HTMLElement>('.menu')!;
      this.#search = shadow.querySelector<HTMLInputElement>('.search')!;
      this.#pandaBtn = shadow.querySelector<HTMLButtonElement>('.panda')!;
      this.#adjustBtn = shadow.querySelector<HTMLButtonElement>('.adjust-toggle')!;
      this.#adjustBox = shadow.querySelector<HTMLElement>('.adjust')!;
      this.#adjustBox.id = `iswc-palette-adjust-panel-${++SECUENCIA}`;
      this.#adjustBtn.setAttribute('aria-controls', this.#adjustBox.id);
      this.#adjustBtn.addEventListener('click', this.#onAdjustClick);
      this.#empty = shadow.querySelector<HTMLElement>('.empty')!;
      this.#slotTrigger = shadow.querySelector<HTMLSlotElement>('slot[name="trigger"]')!;
      this.#live = shadow.querySelector<HTMLElement>('.live')!;

      this.#menu.addEventListener('click', this.#onMenuClick);
      this.#menu.addEventListener('keydown', this.#onMenuKey);
      this.#trigger.addEventListener('click', this.#onTriggerClick);
      this.#trigger.addEventListener('keydown', this.#onTriggerKey);
      this.#search.addEventListener('input', this.#onSearch);
      this.#search.addEventListener('keydown', this.#onSearchKey);
      this.#pandaBtn.addEventListener('click', this.#onPandaClick);
      this.#slotTrigger.addEventListener('slotchange', this.#onTriggerSlotChange);
      this.addEventListener('click', this.#onSlotClick);
    }

    override onDisconnected(): void {
      this.#dismiss.detach();
      this.#sinPlugins?.();
      this.#sinPlugins = null;
      this.#scopeObs?.disconnect();
      this.#scopeObs = null;
    }

    override onConnected(): void {
      this.#sinPlugins ??= escucharPaletas(this.#onPluginPalettes);
      this.#parsePalettes();
      this.#watchScope();
      this.#loadInitial();
      this.#render();
      this.#syncTriggerVisibility();
      this.#syncPandaVisibility();
    }

    override onAttributeChanged(name: string, oldVal: string | null, newVal: string | null): void {
      if (name === 'palettes' || name === 'con-plugins') {
        this.#parsePalettes();
        this.#render();
      } else if (name === 'value') {
        if (this.#applying || this.#hold) return;
        this.#apply(newVal);
      } else if (name === 'panda') {
        if (this.#applying) return;
        this.#applyPanda(newVal !== null);
      } else if (name === 'hide-panda') {
        this.#syncPandaVisibility();
      } else if (name === 'aria-label') {
        this.#trigger.setAttribute('aria-label', newVal || 'Elegir paleta');
      } else if (name === 'scope' && oldVal !== newVal) {
        this.#watchScope();
        this.#loadInitial();
      }
    }

    // ---- API pública ----

    get palettes(): Palette[] { return this.#palettes.slice(); }
    set palettes(list: Palette[] | null | undefined) {
      this.setAttribute('palettes', JSON.stringify(list || []));
    }

    get value(): string { return this.getAttribute('value') || ''; }
    set value(v: string) {
      if (v) this.setAttribute('value', v);
      else this.removeAttribute('value');
    }

    get panda(): boolean { return this.hasAttribute('panda'); }
    set panda(on: boolean) { this.toggleAttribute('panda', !!on); }

    open(): void { this.#setOpen(true); }
    close(): void { this.#setOpen(false); }
    toggle(): void { this.#setOpen(this.#panel.hidden); }

    // ---- privados ----

    #parsePalettes(): void {
      const raw = this.getAttribute('palettes');
      // Sin paletas quemadas: o el catálogo propio (`palettes`) o las que registraron los plugins.
      let list: PaletteCruda[] = [];
      if (raw) {
        try {
          const parsed: unknown = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length) list = parsed as PaletteCruda[];
        } catch (err) {
          console.warn('[iswc-palette-selector] palettes no es JSON válido:', err);
        }
      }
      // Paletas de plugins (`iswcLoader.cargarPlugin`): sin lista propia son TODA la lista; con ella, solo con `con-plugins`.
      if (!raw || this.hasAttribute('con-plugins')) list = [...list, ...paletasExternas()];
      this.#palettes = list.map((p): Palette => ({
        value: str(p.value),
        label: str(p.label) || str(p.value),
        family: str(p.family),
        origin: str(p.origin),
        mood: str(p.mood),
        accent: str(p.accent),
        css: str(p.css),
        h: num(p.h),
        s: str(p.s),
        b: str(p.b),
        contrastH: num(p.contrastH),
        contrastS: str(p.contrastS),
        contrastL: str(p.contrastL),
        tint: num(p.tint),
        fontTint: num(p.fontTint),
        variante: str((p as { variante?: unknown }).variante),
      })).filter((p) => p.value);
    }

    /** Alta de paletas de un plugin: se redibuja la lista y, si el <html> ya apuntaba a una de ellas, se sigue. */
    #onPluginPalettes = (): void => {
      if (!this.isConnected) return;
      this.#parsePalettes();
      this.#render();
      const next = this.#scopeTarget().dataset.palette || '';
      if (!next || next === this.#value || !this.#known(next)) return;
      this.#fromOutside = true;
      this.#hold = false;
      if (this.getAttribute('value') !== next) this.setAttribute('value', next);
      else this.#apply(next);
      this.#fromOutside = false;
    };

    #scopeTarget(): HTMLElement {
      const mode = (this.getAttribute('scope') || 'root').trim().toLowerCase();
      if (mode === 'closest') return findPaletteContainer(this);
      return document.documentElement;
    }

    #onRoot(): boolean { return this.#scopeTarget() === document.documentElement; }

    #known(value: string): boolean {
      return !!value && this.#palettes.some((p) => p.value === value);
    }

    #watchScope(): void {
      this.#scopeObs?.disconnect();
      const target = this.#scopeTarget();
      const obs = new MutationObserver((records) => {
        if (this.#applying) return;
        if (records.some((r) => r.attributeName === 'data-panda' || r.attributeName === 'data-theme')) {
          const on = target.hasAttribute('data-panda');
          if (on !== this.panda) {
            this.#applying = true;
            this.toggleAttribute('panda', on);
            this.#applying = false;
          }
          this.#syncPandaSwitch();
          this.#syncSet();
          this.#syncAdjust();
        }
        const next = target.dataset.palette || '';
        if (!next || next === this.#value || !this.#known(next)) return;
        this.#fromOutside = true;
        if (this.getAttribute('value') !== next) this.setAttribute('value', next);
        else this.#apply(next);
        this.#fromOutside = false;
      });
      this.#scopeObs = obs;
      obs.observe(target, { attributes: true, attributeFilter: ['data-palette', 'data-panda', 'data-theme'] });
    }

    #loadInitial(): void {
      const target = this.#scopeTarget();
      const onRoot = target === document.documentElement;
      const cfg = onRoot ? leerAppCfg() : {};
      const stored = cfg.palette ?? '';
      const fromDom = target.dataset.palette || '';
      // Panda: preferencia guardada > atributo del componente > el DOM del target.
      const panda = typeof cfg.panda === 'boolean' ? cfg.panda : (this.hasAttribute('panda') || target.hasAttribute('data-panda'));
      this.#applyPanda(panda, false);
      const initial = (onRoot && this.#known(stored))
        ? stored
        : this.#known(fromDom)
          ? fromDom
          : this.#known(this.getAttribute('value') || '') ? this.getAttribute('value')!
            : this.#known(paletaDefecto()) ? paletaDefecto() : this.#palettes[0]?.value || '';
      if (!initial) return;
      const foreign = !!fromDom && !this.#known(fromDom) && !(onRoot && this.#known(stored));
      if (foreign) {
        this.#hold = true;
        if (this.getAttribute('value') !== initial) this.setAttribute('value', initial);
        this.#value = initial;
        this.#hold = false;
        this.#paintTrigger();
        return;
      }
      if (initial !== this.getAttribute('value')) this.setAttribute('value', initial);
      else this.#apply(initial);
    }

    #current(): Palette | undefined {
      return this.#palettes.find((p) => p.value === this.#value) || this.#palettes[0];
    }

    #hasCustomTrigger(): boolean {
      const nodes = this.#slotTrigger?.assignedNodes({ flatten: true }) || [];
      return nodes.some((n) => (n.nodeType === 1) || (n.nodeType === 3 && (n.textContent || '').trim().length > 0));
    }

    #syncTriggerVisibility(): void {
      const hasCustom = this.#hasCustomTrigger();
      this.#trigger.hidden = hasCustom;
      if (hasCustom) this.#trigger.setAttribute('aria-hidden', 'true');
      else this.#trigger.removeAttribute('aria-hidden');
    }

    #syncPandaVisibility(): void {
      this.#pandaBtn.hidden = this.hasAttribute('hide-panda');
    }

    #syncPandaSwitch(): void {
      this.#pandaBtn.setAttribute('aria-checked', this.panda ? 'true' : 'false');
    }

    /**
     * Juegos de superficies de la vista previa: `data-set` = el del tema (papel, texto) y `data-page` = el del fondo de
     * página, que con Panda es el contrario. sl = claras, sd = oscuras.
     */
    #syncSet(): void {
      const target = this.#scopeTarget();
      const themed = target.closest('[data-theme]') as HTMLElement | null;
      const dark = (themed?.dataset.theme || 'dark') === 'dark';
      const set = dark ? 'sd' : 'sl';
      const page = dark !== this.panda ? 'sd' : 'sl';
      for (const el of [this.#menu, this.#trigger]) {
        el.dataset.set = set;
        el.dataset.page = page;
      }
    }

    #onTriggerSlotChange = (): void => {
      this.#syncTriggerVisibility();
      this.#paintTrigger();
    };

    #paintTrigger(): void {
      const current = this.#current();
      if (!current) return;
      const label = this.#trigger.querySelector<HTMLElement>('.trigger__label');
      if (label) label.textContent = current.label;
      paintSeeds(this.#trigger, current);
      // El host lleva data-palette para que el slot del consumidor herede los tokens de ESA paleta.
      this.dataset.palette = current.value;
      if (!this.getAttribute('aria-label')) {
        this.#trigger.setAttribute('aria-label', `Paleta ${current.label} — elegir paleta`);
      }
    }

    #render(): void {
      const current = this.#current();
      // Sin paletas (aún no las registró ningún plugin): menú vacío y trigger inactivo hasta que lleguen.
      this.#trigger.disabled = !current;
      if (!current) {
        this.#menu.replaceChildren();
        return;
      }
      this.#paintTrigger();
      this.#syncSet();
      this.#syncPandaSwitch();
      this.#search.hidden = this.#palettes.length < SEARCH_MIN;

      const groups = new Map<string, Palette[]>();
      for (const p of this.#palettes) {
        const key = p.family || '';
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key)!.push(p);
      }
      // Grupos: primero las familias del kit en su orden; luego las demás (las de plugins) en orden de alta.
      const keys = [...groups.keys()].sort((a, b) => {
        const ia = FAMILY_ORDER.indexOf(a), ib = FAMILY_ORDER.indexOf(b);
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
      });
      const frag = document.createDocumentFragment();
      keys.forEach((key, i) => {
        const group = document.createElement('div');
        group.className = 'group';
        group.setAttribute('role', 'group');
        group.setAttribute('part', 'group');
        group.dataset.family = key;
        // Familia del kit → su etiqueta; cualquier otra (p. ej. la de un plugin) se muestra tal cual.
        const title = FAMILY_LABEL.get(key) || key;
        if (title) {
          const h = document.createElement('div');
          h.className = 'group__title';
          h.setAttribute('part', 'group-title');
          // id sin espacios: aria-labelledby es una lista de ids separada por espacios ("Fratelli Motos" serían dos).
          h.id = `g-${i}-${norm(key).replace(/[^a-z0-9-]+/g, '-')}`;
          h.textContent = title;
          group.setAttribute('aria-labelledby', h.id);
          group.appendChild(h);
        }
        const lista = groups.get(key)!;
        // Las variantes van agrupadas bajo su base, con su nombre de variación.
        const bases = lista.filter((p) => !p.variante || !lista.some((q) => q.value === p.variante));
        for (const b of bases) {
          group.appendChild(this.#buildOption(b, current));
          for (const v of lista.filter((p) => p.variante === b.value)) group.appendChild(this.#buildOption(v, current));
        }
        frag.appendChild(group);
      });
      this.#menu.replaceChildren(frag);
      this.#filter(this.#search.value);
    }

    /** Opción: muestras (fondo, papel, main, contraste, texto) + nombre + origen/ánimo + check. */
    #buildOption(p: Palette, current: Palette): HTMLElement {
      const opt = document.createElement('div');
      opt.setAttribute('role', 'option');
      opt.setAttribute('part', 'option');
      opt.tabIndex = -1;
      opt.dataset.palette = p.value;
      if (p.variante) {
        opt.dataset.variante = p.variante;
        opt.classList.add('option--variante');
      }
      opt.dataset.search = norm(`${p.label} ${p.value} ${p.origin} ${p.mood} ${FAMILY_LABEL.get(p.family) || p.family}`);
      opt.setAttribute('aria-selected', p.value === current.value ? 'true' : 'false');
      paintSeeds(opt, p);

      const swatches = document.createElement('span');
      swatches.className = 'swatches';
      swatches.setAttribute('part', 'swatches');
      swatches.setAttribute('aria-hidden', 'true');
      for (const k of ['bg', 'paper', 'main', 'contrast', 'font']) {
        const s = document.createElement('span');
        s.className = `sw sw--${k}`;
        swatches.appendChild(s);
      }
      const text = document.createElement('span');
      text.className = 'option__text';
      const name = document.createElement('span');
      name.className = 'option__name';
      name.textContent = p.label;
      text.appendChild(name);
      const meta = [p.origin, p.mood].filter(Boolean).join(' · ');
      if (meta) {
        const m = document.createElement('span');
        m.className = 'option__meta';
        m.textContent = meta;
        text.appendChild(m);
      }
      // La opción elegida se marca con el realce (fondo), no con un icono de check:
      // el icono ocupaba sitio y empujaba el texto.
      opt.append(swatches, text);
      return opt;
    }

    #filter(q: string): void {
      const needle = norm(q.trim());
      let visible = 0;
      for (const group of this.#menu.querySelectorAll<HTMLElement>('.group')) {
        let inGroup = 0;
        for (const opt of group.querySelectorAll<HTMLElement>('[role="option"]')) {
          const show = !needle || (opt.dataset.search || '').includes(needle);
          opt.hidden = !show;
          if (show) inGroup++;
        }
        group.hidden = inGroup === 0;
        visible += inGroup;
      }
      this.#empty.hidden = visible > 0;
    }

    #apply(value: string | null): void {
      if (!value) return;
      const palette = this.#palettes.find((p) => p.value === value);
      if (!palette) return;
      this.#value = value;
      if (this.getAttribute('value') !== value) {
        this.#applying = true;
        this.setAttribute('value', value);
        this.#applying = false;
      }
      const target = this.#scopeTarget();
      this.#applying = true;
      if (target.dataset.palette !== value) target.dataset.palette = value;
      this.#applying = false;
      cambiarPaleta(value);
      if (palette.css && !this.#loadedCSS.has(palette.css)) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = palette.css;
        link.dataset.paletteCss = palette.value;
        document.head.appendChild(link);
        this.#loadedCSS.add(palette.css);
      }
      emit(this, 'iswc-palette-change', { value, palette, container: target });
      for (const opt of this.#menu.querySelectorAll<HTMLElement>('[role="option"]')) {
        opt.setAttribute('aria-selected', opt.dataset.palette === value ? 'true' : 'false');
      }
      if (!this.#fromOutside && target === document.documentElement && window.parent !== window) {
        window.parent.postMessage({ type: 'iswc-shell-sync', palette: value }, location.origin);
      }
      this.#paintTrigger();
      this.#syncAdjust();
    }

    #applyPanda(on: boolean, notify = true): void {
      const target = this.#scopeTarget();
      this.#applying = true;
      this.toggleAttribute('panda', on);
      if (target.hasAttribute('data-panda') !== on) target.toggleAttribute('data-panda', on);
      this.#applying = false;
      this.#syncPandaSwitch();
      this.#syncSet();
      if (notify) emit(this, 'iswc-panda-change', { panda: on, container: target });
    }

    #setOpen(open: boolean, conTeclado = false): void {
      this.#panel.hidden = !open;
      this.#trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        this.#syncSet();
        this.#ubicar();
        addEventListener('resize', this.#ubicar);
        addEventListener('scroll', this.#ubicar, true);
        this.#dismiss.attach();
        this.#desplazarActiva();
        const sel = this.#menu.querySelector<HTMLElement>('[aria-selected="true"]');
        // El buscador solo toma el foco con puntero fino o abierto con teclado; en táctil el foco queda en la
        // opción activa (la lista) y el teclado del celular solo sale si se toca el buscador (`base/foco-buscador.ts`).
        const aBuscador = !this.#search.hidden && debeEnfocarBuscador(conTeclado);
        (aBuscador ? this.#search : (sel ?? this.#visibleOptions()[0]))?.focus?.({ preventScroll: true });
      } else {
        removeEventListener('resize', this.#ubicar);
        removeEventListener('scroll', this.#ubicar, true);
        this.#dismiss.detach();
      }
    }

    /** Desplaza la opción activa DENTRO del menú (nunca la página: abrir el desplegable no mueve el scroll). */
    #desplazarActiva(): void {
      const sel = this.#menu.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!sel) return;
      const menu = this.#menu.getBoundingClientRect();
      const op = sel.getBoundingClientRect();
      if (op.top < menu.top) this.#menu.scrollTop -= menu.top - op.top + 4;
      else if (op.bottom > menu.bottom) this.#menu.scrollTop += op.bottom - menu.bottom + 4;
    }

    /** Abre hacia el centro de la pantalla: nunca se sale de la página, esté donde esté el selector. */
    #ubicar = (e?: Event): void => {
      // Un scroll DENTRO del desplegable no reposiciona el panel (solo se mueve si se mueve la página).
      if (e?.target instanceof Node && this.#panel.contains(e.target)) return;
      seguirPanel(this.#panel, () => this.#ubicar());
      const r = computePosition({ anchor: this.#trigger, popupEl: this.#panel, placement: 'auto', distance: 6, flip: true, shift: true, flipPadding: 8, shiftPadding: 8, strategy: 'fixed' });
      if (!r) return;
      Object.assign(this.#panel.style, { top: `${r.top}px`, left: `${r.left}px` });
      this.#panel.dataset.currentPlacement = r.placement;
      encajar(this.#panel);
    };

    #choose(value: string | null): void {
      this.#apply(value);
      // Elección del usuario sobre la página: queda en la config de la app.
      if (value && this.#known(value) && this.#onRoot()) guardarAppCfg({ palette: value });
      const init = value ? perfilDePaleta(value) : undefined;
      if (init?.panda !== undefined && init.panda !== this.panda) {
        this.#applyPanda(init.panda);
        if (this.#onRoot()) guardarAppCfg({ panda: init.panda });
      }
      this.#setOpen(false);
      this.#trigger.focus();
    }

    #visibleOptions(): HTMLElement[] {
      return [...this.#menu.querySelectorAll<HTMLElement>('[role="option"]')].filter((o) => !o.hidden && !(o.parentElement as HTMLElement).hidden);
    }

    #onTriggerClick = (e: Event): void => { this.#setOpen(this.#panel.hidden, clickDeTeclado(e)); };

    /** Flechas con el panel CERRADO (como un `<select>` nativo): ↓/↑ eligen la paleta siguiente/anterior de la lista
     *  visible, Home/End la primera/última; sin abrir el panel y sin dar la vuelta en los extremos. */
    #onTriggerKey = (e: KeyboardEvent): void => {
      if (!this.#panel.hidden || e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.key;
      if (k !== 'ArrowDown' && k !== 'ArrowUp' && k !== 'Home' && k !== 'End') return;
      e.preventDefault();
      const opts = this.#visibleOptions();
      if (!opts.length) return;
      const vigente = this.#value || this.#scopeTarget().dataset.palette || '';
      const actual = opts.findIndex((o) => o.dataset.palette === vigente);
      let i: number;
      if (k === 'Home') i = 0;
      else if (k === 'End') i = opts.length - 1;
      else if (actual < 0) i = k === 'ArrowDown' ? 0 : opts.length - 1;
      else i = Math.max(0, Math.min(opts.length - 1, actual + (k === 'ArrowDown' ? 1 : -1)));
      const value = opts[i]!.dataset.palette ?? null;
      if (!value || value === vigente) return;
      this.#apply(value);
      if (this.#onRoot()) guardarAppCfg({ palette: value });
      this.#anunciar(opts[i]!.querySelector('.option__name')?.textContent || value);
    };

    /** Anuncia a los lectores de pantalla la paleta elegida con el teclado (región `aria-live="polite"`). */
    #anunciar(texto: string): void {
      this.#live.textContent = '';
      queueMicrotask(() => { this.#live.textContent = texto; });
    }

    #onMenuClick = (e: Event): void => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      const opt = target.closest<HTMLElement>('[role="option"]');
      if (opt && this.#menu.contains(opt)) this.#choose(opt.dataset.palette ?? null);
    };

    #onMenuKey = (e: KeyboardEvent): void => {
      const opts = this.#visibleOptions();
      const i = opts.indexOf(e.target as HTMLElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const next = opts[Math.max(0, Math.min(opts.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))];
        if (e.key === 'ArrowUp' && i <= 0 && !this.#search.hidden) this.#search.focus();
        else next?.focus();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.#choose((e.target as HTMLElement).dataset.palette ?? null);
      }
    };

    #onSearch = (): void => { this.#filter(this.#search.value); };

    #onSearchKey = (e: KeyboardEvent): void => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.#visibleOptions()[0]?.focus();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const first = this.#visibleOptions()[0];
        if (first) this.#choose(first.dataset.palette ?? null);
      }
    };

    #onPandaClick = (): void => {
      const on = !this.panda;
      this.#applyPanda(on);
      if (this.#onRoot()) guardarAppCfg({ panda: on });
    };

    /** «Ajustar»: muestra el editor del perfil de la paleta vigente. */
    #onAdjustClick = (): void => {
      const abrir = this.#adjustBox.hidden;
      this.#adjustBox.hidden = !abrir;
      this.#adjustBtn.setAttribute('aria-expanded', String(abrir));
      if (!abrir) return;
      let ed = this.#adjustBox.querySelector<HTMLElement>('iswc-palette-adjust');
      if (!ed) {
        ed = document.createElement('iswc-palette-adjust');
        this.#adjustBox.appendChild(ed);
      }
      this.#syncAdjust();
    };

    /**
     * El editor refleja la paleta vigente y el tema y el Panda EFECTIVOS (los del target), no los del documento:
     * con Panda el fondo de página va invertido y el brillo del fondo se mide sobre ese fondo.
     */
    #syncAdjust(): void {
      const ed = this.#adjustBox.querySelector<HTMLElement>('iswc-palette-adjust');
      if (!ed) return;
      const p = this.#current();
      if (!p) return;
      ed.setAttribute('value', p.value);
      ed.setAttribute('h', String(p.h ?? ''));
      ed.setAttribute('s', p.s);
      ed.setAttribute('b', p.b);
      const target = this.#scopeTarget();
      const themed = target.closest('[data-theme]') as HTMLElement | null;
      ed.setAttribute('tema', (themed?.dataset.theme || 'dark') === 'dark' ? 'dark' : 'light');
      ed.setAttribute('panda', target.hasAttribute('data-panda') ? 'true' : 'false');
    }

    #onSlotClick = (e: Event): void => {
      const target = e.target;
      if (!(target instanceof Node)) return;
      const trigger = this.querySelector<HTMLElement>('[slot="trigger"]');
      if (trigger && trigger.contains(target)) this.#setOpen(this.#panel.hidden);
    };
  }

  define(IswcPaletteSelector, 'IswcPaletteSelector');
})();
