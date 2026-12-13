// @contexto INDICE.md · src/components/delivery/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir, svg } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import {
  DEFAULT_BASE,
  centroid,
  drawableZones,
  formatTariff,
  normalizePoints,
  normalizeZones,
  pointsAttribute,
  viewBoxOf,
  zoneById,
} from './utils/zone-map.js';
import type { DeliveryZone, DeliveryZoneMapEventos } from './schemas/delivery-zone-map.schemas.js';
import css from 'iswc:css';

/**
 * `<iswc-delivery-zone-map>` — the map of the dispatch zones: the polygons of the zones, the tariff of each
 * one and the zone that is drawn (the chosen one).
 *
 * It is a Web Component vanilla with Shadow DOM, built on the reactive mould of the kit (`IswcReactive`):
 * states, focus and typed events.
 *
 * The zones live in the browser database (DER engine, by CDN with the pinned SHA); they are also read
 * from the property `zones`. The database wins when it has the data.
 *
 *   <iswc-delivery-zone-map base="iswc-demo-zonas"></iswc-delivery-zone-map>
 *
 * Attributes
 *   base      the browser database the map reads (empty = only the property).
 *   zones     the zones, in JSON (the seed when the database is empty).
 *   selected  the identifier of the zone that is drawn (empty = none).
 *
 * Properties
 *   zones     DeliveryZone[] — the zones of the map.
 *   base      string — the browser database.
 *   selected  string — the identifier of the zone that is drawn.
 *
 * Slots
 *   empty     what is painted when there are no zones.
 *
 * Events
 *   iswc-zone-load    detail: { zones } — the map was loaded.
 *   iswc-zone-select  detail: { zone, name, tariff } — a zone was chosen and drawn.
 *
 * CSS parts: base, mapa, lienzo, zonas, zona, poligono, etiqueta, panel, aviso, lista, fila, boton,
 *            nombre, tarifa, vacio
 * Custom states: loading (it is reading the database), empty (there are no zones), selected (a zone is drawn)
 */
(() => {
  registrarTerminos('es', {
    mapTitle: 'Mapa de zonas de despacho',
    zonesTitle: 'Zonas de despacho',
    zone: 'Zona',
    tariff: 'Tarifa',
    noZones: 'No hay zonas de despacho',
    chooseZone: (name: string) => `Elegir la zona ${name}`,
    zoneChosen: (name: string) => `Zona ${name} elegida`,
    zoneWithTariff: (name: string, tariff: string) => `Zona ${name}: tarifa ${tariff}`,
    mapOfZones: (count: number) => `Mapa con ${count} zonas de despacho`,
  });

  /** The DER engine is asked by the alias of the import map (`@der/navegador`): the page resolves it by CDN. */
  const ESPECIFICADOR_DER = '@der/navegador';

  /** The dispatch zones (the same ones the testing page seeds). */
  const ENTIDAD_ZONAS = {
    plural: 'zona_despacho',
    singular: 'zona_despacho',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        nombre: { type: 'string', length: 60 },
        tarifa: { type: 'float' },
        poligono: { type: 'string', length: 2000 },
      },
    },
  };

  /** The minimum of the DER engine that this piece uses (the browser engine). */
  type Motor = {
    abrir(): Promise<void>;
    listar(plural: string): Promise<Record<string, unknown>[]>;
  };

  /** A row of the browser database (a row comes as a plain object). */
  type Fila = Record<string, unknown>;

  class IswcDeliveryZoneMap extends IswcReactive {
    static override tag = 'iswc-delivery-zone-map';
    declare static events: DeliveryZoneMapEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** The zones of the map (the seed when the database is empty). */
    @prop({ type: 'json', reflect: false }) accessor zones: Partial<DeliveryZone>[] = [];

    /** The browser database the map reads (empty = only the property). */
    @prop({ vacio: true }) accessor base = DEFAULT_BASE;

    /** The identifier of the zone that is drawn (empty = none). */
    @prop() accessor selected = '';

    /** The zones that are shown. */
    #zones: DeliveryZone[] = [];

    /** If the piece is reading the database. */
    #loading = false;

    /** If the data comes from the database (then the property does not change it). */
    #fromDatabase = false;

    /** The engine of the browser database. */
    #motor: Motor | null = null;

    /** What the live region announces (the zone that was chosen). */
    #avisoTexto = '';

    override onConnected(): void {
      this.estado('loading', true);
      void this.#start();
    }

    override onDisconnected(): void {
      this.#motor = null;
    }

    override actualizado(): void {
      this.estado('loading', this.#loading);
      this.estado('empty', this.#zones.length === 0);
      this.estado('selected', !!this.selectedZone);
    }

    /** The zones that arrive in the property (the database wins when it has the data). */
    @watch('zones')
    onZonesChanged(): void {
      if (this.#fromDatabase) return;
      this.#zones = normalizeZones(this.zones);
      this.solicitarRender();
    }

    /** The zone that is drawn (it changes the map). */
    @watch('selected')
    onSelectedChanged(): void {
      this.solicitarRender();
    }

    // ---- public API ---------------------------------------------------------

    /** The zones that are shown (a copy: the one who reads it does not touch the model). */
    get zonesOfMap(): DeliveryZone[] {
      return this.#zones.map((zona) => ({ ...zona, points: zona.points.map((punto) => ({ ...punto })) }));
    }

    /** The zone that is drawn (or `null`). */
    get selectedZone(): DeliveryZone | null {
      const zona = zoneById(this.#zones, this.selected);
      if (!zona) return null;
      return { ...zona, points: zona.points.map((punto) => ({ ...punto })) };
    }

    /** Chooses a zone and draws it (the click on the map and the buttons of the list do it). */
    selectZone(zoneId: string): void {
      const zona = zoneById(this.#zones, zoneId);
      if (!zona) return;
      this.selected = zona.id;
      this.#avisoTexto = this.t('zoneWithTariff', zona.name, formatTariff(zona.tariff));
      this.solicitarRender();
      this.emit('iswc-zone-select', { zone: zona.id, name: zona.name, tariff: zona.tariff });
    }

    /** `true` when there are no zones. */
    get empty(): boolean {
      return this.#zones.length === 0;
    }

    // ---- view ---------------------------------------------------------------

    override render(): Resultado | null {
      const zonas = this.#zones;
      const elegida = zoneById(zonas, this.selected);
      return html`
        <div class="base" part="base">
          <div class="mapa" part="mapa">
            <svg class="lienzo" part="lienzo" viewBox=${viewBoxOf(zonas)} role="img" aria-label=${this.t('mapOfZones', zonas.length)} preserveAspectRatio="xMidYMid meet">
              ${this.#mapaTemplate()}
            </svg>
          </div>
          <div class="panel" part="panel">
            <p class="aviso" part="aviso" role="status" aria-live="polite">${this.#avisoTexto}</p>
            <h3 class="titulo" part="titulo">${this.t('zonesTitle')}</h3>
            <ul class="lista" part="lista">
              ${repetir(zonas, (zona: DeliveryZone) => zona.id, (zona: DeliveryZone) => this.#filaTemplate(zona, elegida?.id ?? ''))}
            </ul>
            <p class="vacio" part="vacio" ?hidden=${zonas.length > 0}>
              <slot name="empty">${this.t('noZones')}</slot>
            </p>
          </div>
        </div>`;
    }

    // ---- private -------------------------------------------------------------

    /** The polygons of the map (the chosen one goes the last, so it is drawn on top). */
    #mapaTemplate(): Resultado {
      const zonas = drawableZones(this.#zones, this.selected);
      return svg`
        <g class="zonas" part="zonas">
          ${repetir(zonas, (zona: DeliveryZone) => zona.id, (zona: DeliveryZone) => this.#poligonoTemplate(zona))}
        </g>`;
    }

    /** A zone of the map (its polygon, its name and its tariff). */
    #poligonoTemplate(zona: DeliveryZone): Resultado {
      const centro = centroid(zona.points);
      const puntos = pointsAttribute(zona.points);
      const esElegida = zona.id === this.selected;
      return svg`
        <g class=${`zona ${esElegida ? 'elegida' : ''}`} part="zona" data-zone=${zona.id} @click=${(): void => this.selectZone(zona.id)}>
          <polygon class="poligono" part="poligono" points=${puntos}></polygon>
          ${centro ? svg`<text class="etiqueta" part="etiqueta" x=${centro.x} y=${centro.y} text-anchor="middle">${zona.name} · ${formatTariff(zona.tariff)}</text>` : ''}
        </g>`;
    }

    /** A zone of the list (its name, its tariff and the button that draws it). */
    #filaTemplate(zona: DeliveryZone, elegida: string): Resultado {
      const esElegida = zona.id === elegida;
      return html`
        <li class="fila" part="fila" data-zone=${zona.id}>
          <button class="boton" part="boton" type="button" aria-pressed=${esElegida ? 'true' : 'false'} @click=${(): void => this.selectZone(zona.id)}>
            <span class="nombre" part="nombre">${zona.name}</span>
            <span class="tarifa" part="tarifa" aria-label=${this.t('tariff')}>${this.t('tariff')}: ${formatTariff(zona.tariff)}</span>
          </button>
        </li>`;
    }

    // ---- the data ------------------------------------------------------------

    /** Starts: reads the database and, if there is nothing there, keeps the property. */
    async #start(): Promise<void> {
      const motor = await this.#openEngine();
      this.#motor = motor;
      if (!motor) {
        this.#applyProperty();
        return;
      }
      await this.#read();
    }

    /** Reads the zones of the database. */
    async #read(): Promise<void> {
      const motor = this.#motor;
      if (!motor) {
        this.#applyProperty();
        return;
      }
      this.#loading = true;
      this.solicitarRender();
      try {
        const filas = await motor.listar(ENTIDAD_ZONAS.plural);
        this.#zones = normalizeZones(filas.map((fila) => this.#zoneOfRow(fila)));
        this.#fromDatabase = this.#zones.length > 0;
      } catch {
        /* the database could not be read: the map keeps the property */
      }
      this.#loading = false;
      this.solicitarRender();
      this.emit('iswc-zone-load', { zones: this.#zones.length });
    }

    /** Keeps the data of the property (the seed). */
    #applyProperty(): void {
      this.#zones = normalizeZones(this.zones);
      this.#loading = false;
      this.solicitarRender();
      this.emit('iswc-zone-load', { zones: this.#zones.length });
    }

    /** Opens the DER engine (if the page does not bring it, the map keeps the property). */
    async #openEngine(): Promise<Motor | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(ESPECIFICADOR_DER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTIDAD_ZONAS] });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }

    /** A zone of a row of the database. */
    #zoneOfRow(fila: Fila): Partial<DeliveryZone> {
      return {
        id: String(fila['id'] ?? ''),
        name: String(fila['nombre'] ?? ''),
        tariff: Number(fila['tarifa'] ?? 0),
        points: normalizePoints(this.#pointsOfText(String(fila['poligono'] ?? ''))),
      };
    }

    /** The polygon of a row (it comes as text with the points). */
    #pointsOfText(texto: string): unknown {
      if (!texto) return [];
      try {
        return JSON.parse(texto);
      } catch {
        return [];
      }
    }
  }

  define(IswcDeliveryZoneMap);
})();
