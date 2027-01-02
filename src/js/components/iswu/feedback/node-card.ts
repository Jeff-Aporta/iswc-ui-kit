// @contexto INDICE.md · src/js/components/iswu/feedback/node-card.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { ageText, meterList, readNode } from './utils/node-state.js';
import { type NodeActive, type NodeCounter, type NodeMeter, type NodeNote, type NodeStatus } from './schemas.ts';
import css from 'iswc:css';

/**
 * `<iswc-node-card>` — el estado de un equipo, pintado desde un JSON `iswc-node-state/v1`.
 *
 *   card.node = { v: 1, id: 'norte', name: 'Taller norte', role: 'Cola', status: 'up', at: Date.now(), counters: [], notes: [] };
 *
 * Solo recibe datos: no pide nada. Lo que no viene no se pinta.
 *
 * CSS parts: base, header, name, role, active, status, reason, counters, meters, meter, notes.
 */
const STATUS: Record<NodeStatus, string> = { up: 'Al día', stale: 'Dato viejo', down: 'Sin conexión', paused: 'En pausa' };
const TONES: Record<NodeNote['tone'], { icon: string; prefix: string }> = {
  info: { icon: 'mdi:information-outline', prefix: '' },
  warn: { icon: 'mdi:alert-outline', prefix: 'Aviso: ' },
  bad: { icon: 'mdi:alert-circle-outline', prefix: 'Problema: ' },
};
const AGE_TICK_MS = 5000;

(() => {
  class IswcNodeCard extends IswcReactive {
    static override tag = 'iswc-node-card';
    static override css = css;
    static override deps = ['iswc-icon'];

    /** El equipo: objeto `iswc-node-state/v1`, o su JSON en el atributo. */
    @prop({ type: 'json', reflect: false }) accessor node: unknown = null;
    @prop({ enum: ['normal', 'compact'] }) accessor mode = 'normal';
    /** Desde qué porcentaje de uso toma color cada barra. */
    @prop({ type: 'num', attr: 'cpu-limit' }) accessor cpuLimit = 95;
    @prop({ type: 'num', attr: 'ram-limit' }) accessor ramLimit = 90;
    @prop({ type: 'num', attr: 'disk-limit' }) accessor diskLimit = 90;

    #timer: ReturnType<typeof setInterval> | undefined;

    override connectedCallback(): void {
      super.connectedCallback();
      // La edad del dato avanza sola: quien la usa no tiene que volver a pasar el mismo JSON.
      this.#timer = setInterval(() => { if (!document.hidden) this.solicitarRender(); }, AGE_TICK_MS);
    }

    override disconnectedCallback(): void {
      clearInterval(this.#timer);
      super.disconnectedCallback();
    }

    #active(a: NodeActive): Resultado {
      const of = a.limit === undefined ? '' : `/${a.limit}`;
      const said = a.limit === undefined ? `${a.value} ` : `${a.value} de ${a.limit} `;
      return html`<p class="active" part="active">
        <span class="figure" aria-hidden="true"><b>${a.value}</b><small>${of}</small></span>
        <span class="solo-lector">${said}</span><span class="caption">${a.label}</span>
      </p>`;
    }

    #counter(c: NodeCounter): Resultado {
      const of = c.of === undefined ? '' : html`<span aria-hidden="true">/</span><span class="solo-lector"> de </span>${c.of}`;
      return html`<li title=${c.hint ?? null}><b>${c.value}${of}</b> <span>${c.label}</span>${c.hint ? html`<span class="solo-lector">. ${c.hint}</span>` : ''}</li>`;
    }

    #meter(m: NodeMeter): Resultado {
      return html`<li class="meter" part="meter" data-meter=${m.id} data-high=${m.high ? '' : null}>
        <span class="what">${m.label}</span>
        <span class="figures">${m.text}</span>
        <b class="pct">${Math.round(m.pct)} %</b>
        <span class="solo-lector">usado${m.high ? ', sobre el límite' : ''}</span>
        <span class="track" aria-hidden="true"><span class="fill" style=${`--_p:${m.pct.toFixed(1)}%`}></span></span>
      </li>`;
    }

    #note(n: NodeNote): Resultado {
      const tone = TONES[n.tone];
      return html`<li data-tone=${n.tone} title=${n.hint ?? null}><iswc-icon icon=${tone.icon} aria-hidden="true"></iswc-icon><span><span class="solo-lector">${tone.prefix}</span>${n.text}<span class="solo-lector">${n.hint ? `. ${n.hint}` : ''}</span></span></li>`;
    }

    override render(): Resultado {
      const n = readNode(this.node);
      this.estado('empty', !n);
      if (!n) return html``;
      this.estado('off', n.status === 'stale' || n.status === 'down');
      const age = ageText(n.at, Date.now());
      const meters = meterList(n.machine, { cpu: this.cpuLimit, ram: this.ramLimit, disk: this.diskLimit });
      return html`<article class="base" part="base" data-status=${n.status} aria-labelledby="name">
        <header part="header">
          <div class="who">
            <h3 id="name" part="name">${n.icon ? html`<iswc-icon icon=${n.icon} aria-hidden="true"></iswc-icon>` : ''}<span>${n.name}</span></h3>
            ${n.role ? html`<p class="role" part="role">${n.role}</p>` : ''}
          </div>
          ${n.active ? this.#active(n.active) : ''}
        </header>
        <p class="status" part="status"><span class="dot" aria-hidden="true"></span><b>${STATUS[n.status]}</b>${age ? html`<span class="age"><span aria-hidden="true">·</span> ${age}</span>` : ''}</p>
        ${n.reason ? html`<p class="reason" part="reason">${n.reason}</p>` : ''}
        ${n.counters.length ? html`<ul class="counters" part="counters" aria-label="Cifras">${repetir(n.counters, (c) => c.id, (c) => this.#counter(c))}</ul>` : ''}
        ${meters.length ? html`<ul class="meters" part="meters" aria-label="Equipo">${repetir(meters, (m) => m.id, (m) => this.#meter(m))}</ul>` : ''}
        ${n.notes.length ? html`<ul class="notes" part="notes" aria-label="Notas">${repetir(n.notes, (x) => `${x.tone} ${x.text}`, (x) => this.#note(x))}</ul>` : ''}
      </article>`;
    }
  }

  define(IswcNodeCard, 'IswcNodeCard');
})();
