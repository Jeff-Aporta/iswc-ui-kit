// @contexto INDICE.md · src/js/components/iswu/feedback/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { ajustarPerfil, hayAjuste, perfilDePaleta } from '@jeff-aporta/iswc-base/styles/palette-registry.min.mjs';
import { derivarPerfil } from '@jeff-aporta/iswc-base/styles/palette-perfil.min.mjs';
import { type PaletteAdjustEventos } from './schemas.ts';
// Los controles del editor viajan con él: quien carga el editor recibe los dos de regalo (sin pedir tags extra).
import '../forms/angle-dial';
import '../forms/color-range';
import css from 'iswc:css';

/**
 * `<iswc-palette-adjust>` — editor del perfil de una paleta: tres pestañas (`bg` fondo, `card` superficies, `title` títulos),
 * cada una con dial de tono, dial de ángulo, rango de brillo (y de saturación en bg y card) y el mismo trío para el color
 * final (`to`) del degradado, con vista previa en vivo y «Restablecer». El ajuste se guarda por paleta (`iswc:app-cfg`) y se
 * aplica al instante en la página. El brillo es relativo al tema: en dark el mismo valor va en sentido contrario.
 *
 * Atributos
 *   value     paleta que se ajusta (`value` del catálogo)
 *   h, s, b   semillas de esa paleta (el selector las pasa; sin ellas la vista previa no se calcula)
 *   tema      tema efectivo (`light`/`dark`); si falta, se lee del documento
 *   panda     `true`/`false`: si el fondo de página va invertido; si falta, se lee del documento
 *
 * Parts: adjust, tabs, tab, panel, preview, dial, range, reset
 * Eventos: iswc-adjust-change (cada cambio), iswc-adjust-reset
 */
(() => {
  const ENTIDADES = ['bg', 'card', 'title'] as const;
  const NOMBRE: Record<string, string> = { bg: 'Fondo', card: 'Tarjetas', title: 'Títulos' };
  type Entidad = (typeof ENTIDADES)[number];
  type Campos = { hue?: number; lum?: number; sat?: number; angle?: number; to?: { hue?: number; lum?: number; sat?: number } };

  class IswcPaletteAdjust extends IswcReactive {
    static override tag = 'iswc-palette-adjust';
    declare static events: PaletteAdjustEventos;
    static override css = css;
    static override deps = ['iswc-angle-dial', 'iswc-color-range'];

    @prop({ vacio: true }) accessor value = '';
    @prop({ vacio: true }) accessor h = '';
    @prop({ vacio: true }) accessor s = '';
    @prop({ vacio: true }) accessor b = '';
    @prop({ vacio: true }) accessor tema = '';
    @prop({ vacio: true }) accessor panda = '';
    @prop({ reflect: false }) accessor tab: Entidad = 'bg';

    #perfil: Record<string, Campos | boolean | undefined> = {};
    #cargada = '';

    override render(): Resultado | null {
      if (this.value !== this.#cargada) {
        this.#cargada = this.value;
        this.#perfil = { ...(perfilDePaleta(this.value) ?? {}) } as Record<string, Campos | boolean | undefined>;
      }
      const e = ENTIDADES.includes(this.tab) ? this.tab : 'bg';
      const c = (this.#perfil[e] as Campos | undefined) ?? {};
      const to = c.to ?? {};
      const conSat = e !== 'title';
      const oscuro = this.#oscuro();
      return html`
        <div class="adjust" part="adjust">
          <div class="tabs" part="tabs" role="tablist" aria-label="Qué ajustar">
            ${repetir(ENTIDADES as unknown as Entidad[], (k: Entidad) => k, (k: Entidad) => html`
              <button type="button" part="tab" role="tab" class="tab" data-tab=${k} aria-selected=${k === e ? 'true' : 'false'} @click=${() => { this.tab = k; }}>${NOMBRE[k]}</button>`)}
          </div>
          <div class="panel" part="panel" role="tabpanel">
            <div class="preview" part="preview" style=${this.#vistaPrevia(e)}><span>${NOMBRE[e]}</span></div>
            <p class="hint">${oscuro ? 'Tema oscuro: un brillo positivo en fondo y tarjetas oscurece.' : 'Tema claro: un brillo positivo en fondo y tarjetas aclara.'}</p>
            ${this.#grupo(e, 'Color', c, conSat, '', (campo, v) => this.#fijar(e, campo, v))}
            <details class="to" open>
              <summary>Color final del degradado</summary>
              ${this.#grupo(e, 'Final', to, conSat, 'to', (campo, v) => this.#fijar(e, campo, v, true), false)}
            </details>
          </div>
          <button type="button" part="reset" class="reset" ?disabled=${!hayAjuste(this.value)} @click=${this.#restablecer}>Restablecer a la paleta</button>
        </div>`;
    }

    #grupo(e: Entidad, titulo: string, c: Campos, conSat: boolean, pref: string, fijar: (campo: string, v: number) => void, conAngulo = true): Resultado {
      const id = `${e}-${pref || 'base'}`;
      return html`
        <div class="grupo" part="grupo" data-grupo=${id}>
          <label class="campo"><span>Tono</span>
            <iswc-angle-dial part="dial" data-campo="hue" min="-180" max="180" value=${String(c.hue ?? 0)} label=${`${titulo}: tono`}
              track=${this.#pistaTono()} @iswc-input=${(ev: CustomEvent) => fijar('hue', ev.detail.value)}></iswc-angle-dial></label>
          ${conAngulo ? html`<label class="campo"><span>Ángulo</span>
            <iswc-angle-dial part="dial" data-campo="angle" min="0" max="360" value=${String(c.angle ?? 180)} label=${`${titulo}: ángulo del degradado`}
              @iswc-input=${(ev: CustomEvent) => fijar('angle', ev.detail.value)}></iswc-angle-dial></label>` : ''}
          <label class="campo"><span>Brillo</span>
            <iswc-color-range part="range" data-campo="lum" min="-100" max="100" value=${String(c.lum ?? 0)} from="#000" to="#fff" label=${`${titulo}: brillo`}
              @iswc-input=${(ev: CustomEvent) => fijar('lum', ev.detail.value)}></iswc-color-range></label>
          ${conSat ? html`<label class="campo"><span>Saturación</span>
            <iswc-color-range part="range" data-campo="sat" min="0" max="100" value=${String(c.sat ?? 100)} from="#888" to=${this.#colorMarca()} label=${`${titulo}: saturación`}
              @iswc-input=${(ev: CustomEvent) => fijar('sat', ev.detail.value)}></iswc-color-range></label>` : ''}
        </div>`;
    }

    /** Tema efectivo: el que le pasa el selector; si no, el del documento (el kit vive en dark por defecto). */
    #oscuro(): boolean {
      if (this.tema === 'dark' || this.tema === 'light') return this.tema === 'dark';
      return (document.documentElement.getAttribute('data-theme') ?? 'dark') === 'dark';
    }

    /** Panda efectivo: el que le pasa el selector; si no, el del documento. */
    #pandaOn(): boolean {
      if (this.panda === 'true') return true;
      if (this.panda === 'false') return false;
      return document.documentElement.hasAttribute('data-panda');
    }

    #colorMarca(): string {
      return `hsl(${this.h || 210} ${this.s || '60%'} ${this.b || '50%'})`;
    }

    #pistaTono(): string {
      const h = Number(this.h || 210);
      const paso = [-180, -120, -60, 0, 60, 120, 180].map((d) => `hsl(${(h + d + 360) % 360} ${this.s || '60%'} ${this.b || '50%'})`);
      return `conic-gradient(from 180deg, ${paso.join(', ')})`;
    }

    #vistaPrevia(e: Entidad): string {
      if (!this.h) return 'background:transparent;--iswc-surface-bg:var(--iswc-bg-elev);'; // sin semillas se ve el panel de debajo
      const d = derivarPerfil({ h: Number(this.h), s: this.s, b: this.b }, this.#perfil as never, this.#oscuro() ? 'dark' : 'light', this.#pandaOn());
      const ent = d[e];
      const surface = `rgb(${ent.inicio.join(',')})`;
      // La letra de la muestra sale del color que muestra, no del panel que la contiene.
      return `background:${ent.degradado ? ent.css : surface};--iswc-surface-bg:${surface};`;
    }

    #fijar(e: Entidad, campo: string, v: number, hacia = false): void {
      const actual = { ...((this.#perfil[e] as Campos | undefined) ?? {}) };
      if (hacia) actual.to = { ...(actual.to ?? {}), [campo]: v };
      else (actual as Record<string, unknown>)[campo] = v;
      this.#perfil = { ...this.#perfil, [e]: actual };
      ajustarPerfil(this.value, this.#perfil as never);
      this.solicitarRender();
      this.emit('iswc-adjust-change', { value: this.value, perfil: this.#perfil });
    }

    #restablecer = (): void => {
      ajustarPerfil(this.value, null);
      this.#cargada = '';
      this.solicitarRender();
      this.emit('iswc-adjust-reset', { value: this.value });
    };
  }

  define(IswcPaletteAdjust);
})();
