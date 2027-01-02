// @contexto INDICE.md · src/js/components/iswu/feedback/motion-toggle.md
import { emit, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { html } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { createMotion, MOTION_KEY, type Motion, type MotionMode } from './utils/motion.js';
import { type MotionToggleEventos } from './schemas.ts';
import css from 'iswc:css';

/**
 * `<iswc-motion-toggle>` — animaciones automáticas, completas o ligeras.
 *
 * Marca `html[data-motion="full|lite"]` y guarda la elección en `iswc:motion` (la borra `iswc-prefs-clear`).
 * Auto aligera con `prefers-reduced-motion` o si el equipo no llega a dibujar con soltura.
 *
 * CSS parts: button, text.
 */
const NAMES: Record<MotionMode, string> = { auto: 'Auto', full: 'Completas', lite: 'Ligeras' };
const ICONS: Record<MotionMode, string> = { auto: 'mdi:motion-play-outline', full: 'mdi:motion-outline', lite: 'mdi:motion-pause-outline' };

/** Una sola medida y un solo estado por página, aunque haya varios botones (la barra y el menú del móvil). */
let shared: Motion | null = null;
function motion(): Motion {
  if (shared) return shared;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  shared = createMotion({
    get: () => { try { return localStorage.getItem(MOTION_KEY); } catch { return null; } },
    set: (value) => { try { localStorage.setItem(MOTION_KEY, value); } catch { /* sin almacenamiento: vale hasta recargar */ } },
    mark: (level) => { document.documentElement.dataset.motion = level; },
    reduced: () => reduced.matches,
    onReducedChange: (listener) => reduced.addEventListener('change', listener),
    hidden: () => document.hidden,
    frame: (callback) => { requestAnimationFrame(callback); },
    later: (callback, ms) => { setTimeout(callback, ms); },
    every: (callback, ms) => { setInterval(callback, ms); },
  });
  addEventListener('iswc-prefs-clear', () => shared!.reload());
  return shared;
}

(() => {
  class IswcMotionToggle extends IswcReactive {
    static override tag = 'iswc-motion-toggle';
    static override css = css;
    static override deps = ['iswc-button', 'iswc-icon'];
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
    declare static events: MotionToggleEventos;

    /** Solo el ícono; el nombre sigue disponible para el lector y en el `title`. */
    @prop({ type: 'bool' }) accessor compact = false;

    /** Lo que se anuncia: solo después de un cambio hecho aquí, nunca al cargar. */
    #announce = '';
    #stop: (() => void) | null = null;

    override connectedCallback(): void {
      super.connectedCallback();
      const m = motion();
      this.#stop = m.subscribe(() => {
        this.solicitarRender();
        emit(this, 'iswc-motion-change', { mode: m.mode, lite: m.lite });
      });
      this.solicitarRender();
    }

    override disconnectedCallback(): void {
      this.#stop?.();
      this.#stop = null;
      super.disconnectedCallback();
    }

    get mode(): MotionMode { return motion().mode; }
    set mode(value: MotionMode) { motion().setMode(value); }
    get lite(): boolean { return motion().lite; }

    /** Pasa al modo siguiente: Auto, Completas, Ligeras. */
    cycle(): void { motion().cycle(); }

    #onClick = (): void => {
      motion().cycle();
      this.#announce = this.#name();
      this.solicitarRender();
    };

    #name(): string {
      const m = motion();
      return `Animaciones: ${NAMES[m.mode]}${m.mode === 'auto' && m.lite ? ' (ahora ligeras)' : ''}`;
    }

    override render(): Resultado {
      const m = motion();
      const name = this.#name();
      this.estado('lite', m.lite);
      return html`<iswc-button part="button" type="button" color="neutral" variant="plain" aria-label=${name} title=${name} @iswc-click=${this.#onClick}>
          <iswc-icon slot="start" icon=${ICONS[m.mode]} aria-hidden="true"></iswc-icon>
          <span class="text" part="text">${NAMES[m.mode]}</span>
        </iswc-button><span class="solo-lector" role="status">${this.#announce}</span>`;
    }
  }

  define(IswcMotionToggle, 'IswcMotionToggle');
})();
