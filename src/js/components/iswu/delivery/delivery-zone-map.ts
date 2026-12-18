// @contexto INDICE.md · src/components/delivery/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir, svg } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type DeliveryZone, type DeliveryZoneMapEvents } from './schemas.ts';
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
import css from 'iswc:css';

/**
 * `<iswc-delivery-zone-map>` — el mapa de las zonas de despacho: los polígonos de las zonas, la tarifa de
 * cada una y la zona que se dibuja (la elegida).
 *
 * Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`):
 * estados, foco y eventos tipados.
 *
 * Las zonas viven en la base de datos del navegador (motor de DER, por CDN con el SHA pinado); también se
 * leen de la propiedad `zones`. La base de datos manda cuando tiene los datos.
 *
 *   <iswc-delivery-zone-map base="iswc-demo-zonas"></iswc-delivery-zone-map>
 *
 * Atributos
 *   base      la base de datos del navegador que lee el mapa (vacío = solo la propiedad).
 *   zones     las zonas, en JSON (la semilla cuando la base de datos está vacía).
 *   selected  el identificador de la zona que se dibuja (vacío = ninguna).
 *
 * Propiedades
 *   zones     DeliveryZone[] — las zonas del mapa.
 *   base      string — la base de datos del navegador.
 *   selected  string — el identificador de la zona que se dibuja.
 *
 * Slots
 *   empty     lo que se pinta cuando no hay zonas.
 *
 * Eventos
 *   iswc-zone-load    detail: { zones } — se cargó el mapa.
 *   iswc-zone-select  detail: { zone, name, tariff } — se eligió una zona y se dibujó.
 *
 * CSS parts: base, mapa, lienzo, zonas, zona, poligono, etiqueta, panel, aviso, lista, fila, boton,
 *            nombre, tarifa, vacio
 * Custom states: loading (está leyendo la base de datos), empty (no hay zonas), selected (se dibuja una zona)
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

  /** El motor de DER se pide por el alias del import map (`@der/navegador`): la página lo resuelve por CDN. */
  const SPECIFIER_DER = '@der/navegador';

  /** Las zonas de despacho (las mismas que siembra la página de pruebas). */
  const ENTITY_ZONES = {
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

  /** Lo mínimo del motor de DER que usa esta pieza (el motor de navegador). */
type Engine = { abrir(): Promise<void>; listar(plural: string): Promise<Record<string, unknown>[]>; };

  /** Una fila de la base de datos del navegador (una fila llega como un objeto plano). */
  type Row = Record<string, unknown>;

  class IswcDeliveryZoneMap extends IswcReactive {
    static override tag = 'iswc-delivery-zone-map';
    declare static events: DeliveryZoneMapEvents;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** Las zonas del mapa (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor zones: Partial<DeliveryZone>[] = [];

    /** La base de datos del navegador que lee el mapa (vacío = solo la propiedad). */
    @prop({ vacio: true }) accessor base = DEFAULT_BASE;

    /** El identificador de la zona que se dibuja (vacío = ninguna). */
    @prop() accessor selected = '';

    /** Las zonas que se muestran. */
    #zones: DeliveryZone[] = [];

    /** Si la pieza está leyendo la base de datos. */
    #loading = false;

    /** Si los datos vienen de la base de datos (entonces la propiedad no los cambia). */
    #fromDatabase = false;

    /** El motor de la base de datos del navegador. */
    #motor: Engine | null = null;

    /** Lo que anuncia la región en vivo (la zona que se eligió). */
    #noticeText = '';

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

    /** Las zonas que llegan en la propiedad (manda la base de datos cuando tiene los datos). */
    @watch('zones')
    onZonesChanged(): void {
      if (this.#fromDatabase) return;
      this.#zones = normalizeZones(this.zones);
      this.solicitarRender();
    }

    /** La zona que se dibuja (cambia el mapa). */
    @watch('selected')
    onSelectedChanged(): void {
      this.solicitarRender();
    }

    // ---- API pública ---------------------------------------------------------

    /** Las zonas que se muestran (una copia: quien lo lee no toca el modelo). */
    get zonesOfMap(): DeliveryZone[] {
      return this.#zones.map((zona) => ({ ...zona, points: zona.points.map((punto) => ({ ...punto })) }));
    }

    /** La zona que se dibuja (o `null`). */
    get selectedZone(): DeliveryZone | null {
      const zona = zoneById(this.#zones, this.selected);
      if (!zona) return null;
      return { ...zona, points: zona.points.map((punto) => ({ ...punto })) };
    }

    /** Elige una zona y la dibuja (lo hacen el clic en el mapa y los botones de la lista). */
    selectZone(zoneId: string): void {
      const zona = zoneById(this.#zones, zoneId);
      if (!zona) return;
      this.selected = zona.id;
      this.#noticeText = this.t('zoneWithTariff', zona.name, formatTariff(zona.tariff));
      this.solicitarRender();
      this.emit('iswc-zone-select', { zone: zona.id, name: zona.name, tariff: zona.tariff });
    }

    /** `true` cuando no hay zonas. */
    get empty(): boolean {
      return this.#zones.length === 0;
    }

    // ---- vista ---------------------------------------------------------------

    override render(): Resultado | null {
      const zonas = this.#zones;
      const elegida = zoneById(zonas, this.selected);
      return html`
        <div class="base" part="base">
          <div class="mapa" part="mapa">
            <svg class="lienzo" part="lienzo" viewBox=${viewBoxOf(zonas)} role="img" aria-label=${this.t('mapOfZones', zonas.length)} preserveAspectRatio="xMidYMid meet">
              ${this.#mapTemplate()}
            </svg>
          </div>
          <div class="panel" part="panel">
            <p class="aviso" part="aviso" role="status" aria-live="polite">${this.#noticeText}</p>
            <h3 class="titulo" part="titulo">${this.t('zonesTitle')}</h3>
            <ul class="lista" part="lista">
              ${repetir(zonas, (zona: DeliveryZone) => zona.id, (zona: DeliveryZone) => this.#rowTemplate(zona, elegida?.id ?? ''))}
            </ul>
            <p class="vacio" part="vacio" ?hidden=${zonas.length > 0}>
              <slot name="empty">${this.t('noZones')}</slot>
            </p>
          </div>
        </div>`;
    }

    // ---- privados -------------------------------------------------------------

    /** Los polígonos del mapa (la elegida va la última, así se dibuja encima). */
    #mapTemplate(): Resultado {
      const zonas = drawableZones(this.#zones, this.selected);
      return svg`
        <g class="zonas" part="zonas">
          ${repetir(zonas, (zona: DeliveryZone) => zona.id, (zona: DeliveryZone) => this.#polygonTemplate(zona))}
        </g>`;
    }

    /** Una zona del mapa (su polígono, su nombre y su tarifa). */
    #polygonTemplate(zona: DeliveryZone): Resultado {
      const centro = centroid(zona.points);
      const puntos = pointsAttribute(zona.points);
      const isChosen = zona.id === this.selected;
      return svg`
        <g class=${`zona ${isChosen ? 'elegida' : ''}`} part="zona" data-zone=${zona.id} @click=${(): void => this.selectZone(zona.id)}>
          <polygon class="poligono" part="poligono" points=${puntos}></polygon>
          ${centro ? svg`<text class="etiqueta" part="etiqueta" x=${centro.x} y=${centro.y} text-anchor="middle">${zona.name} · ${formatTariff(zona.tariff)}</text>` : ''}
        </g>`;
    }

    /** Una zona de la lista (su nombre, su tarifa y el botón que la dibuja). */
    #rowTemplate(zona: DeliveryZone, elegida: string): Resultado {
      const isChosen = zona.id === elegida;
      return html`
        <li class="fila" part="fila" data-zone=${zona.id}>
          <button class="boton" part="boton" type="button" aria-pressed=${isChosen ? 'true' : 'false'} @click=${(): void => this.selectZone(zona.id)}>
            <span class="nombre" part="nombre">${zona.name}</span>
            <span class="tarifa" part="tarifa" aria-label=${this.t('tariff')}>${this.t('tariff')}: ${formatTariff(zona.tariff)}</span>
          </button>
        </li>`;
    }

    // ---- los datos ------------------------------------------------------------

    /** Arranca: lee la base de datos y, si no hay nada allí, conserva la propiedad. */
    async #start(): Promise<void> {
      const motor = await this.#openEngine();
      this.#motor = motor;
      if (!motor) {
        this.#applyProperty();
        return;
      }
      await this.#read();
    }

    /** Lee las zonas de la base de datos. */
    async #read(): Promise<void> {
      const motor = this.#motor;
      if (!motor) {
        this.#applyProperty();
        return;
      }
      this.#loading = true;
      this.solicitarRender();
      try {
        const filas = await motor.listar(ENTITY_ZONES.plural);
        this.#zones = normalizeZones(filas.map((fila) => this.#zoneOfRow(fila)));
        this.#fromDatabase = this.#zones.length > 0;
      } catch {
        /* no se pudo leer la base de datos: el mapa conserva la propiedad */
      }
      this.#loading = false;
      this.solicitarRender();
      this.emit('iswc-zone-load', { zones: this.#zones.length });
    }

    /** Conserva los datos de la propiedad (la semilla). */
    #applyProperty(): void {
      this.#zones = normalizeZones(this.zones);
      this.#loading = false;
      this.solicitarRender();
      this.emit('iswc-zone-load', { zones: this.#zones.length });
    }

    /** Abre el motor de DER (si la página no lo trae, el mapa conserva la propiedad). */
    async #openEngine(): Promise<Engine | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(SPECIFIER_DER)) as { crearMotorNavegador?: (opciones: unknown) => Engine };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTITY_ZONES] });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }

    /** Una zona de una fila de la base de datos. */
    #zoneOfRow(fila: Row): Partial<DeliveryZone> {
      return {
        id: String(fila['id'] ?? ''),
        name: String(fila['nombre'] ?? ''),
        tariff: Number(fila['tarifa'] ?? 0),
        points: normalizePoints(this.#pointsOfText(String(fila['poligono'] ?? ''))),
      };
    }

    /** El polígono de una fila (llega como texto con los puntos). */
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
