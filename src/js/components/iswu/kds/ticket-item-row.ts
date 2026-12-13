// @contexto INDICE.md · src/components/kds/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import { ESTADOS_LINEA, ENTIDAD_COMANDA_ITEMS, estadoDeLinea, lineaDeFila, normalizarLinea } from './utils/comanda.js';
import type { EstadoItem, LineaComanda, TicketItemRowEventos } from './schemas/ticket-item-row.schemas.js';
import css from 'iswc:css';

/**
 * `<iswc-ticket-item-row>` — la LÍNEA DE COMANDA: el plato, la cantidad, la nota de cocción (en rojo) y el
 * estado de preparación.
 *
 * Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`):
 * estados, foco y eventos tipados.
 *
 * La línea vive en la base de datos del navegador (motor de DER, por CDN con el SHA pinado), en la misma
 * tabla `comanda_items` que el tablero de la cocina; también llega por la propiedad `item` (o por los
 * atributos `plato`, `cantidad`, `nota` y `estado`). La base de datos manda cuando tiene la línea.
 *
 *   <iswc-ticket-item-row base="iswc-demo-kds" item-id="i1"></iswc-ticket-item-row>
 *
 * Atributos
 *   item-id    el identificador de la línea que se lee de la base (vacío = solo los atributos).
 *   base       la base de datos del navegador de la que se lee la línea (vacío = solo los atributos).
 *   plato      el nombre del plato.
 *   cantidad   cuántas unidades hay (por defecto 1).
 *   nota       la nota de cocción (se pinta en rojo).
 *   estado     el estado de preparación: pendiente, preparando o listo.
 *   editable   si el estado se puede cambiar desde la línea (por defecto, sí).
 *
 * Propiedades
 *   item       LineaComanda — la línea que se ve (la de la base si la hay).
 *   base       string — la base de datos del navegador.
 *   itemId     string — la línea que se lee de la base.
 *   estadoItem EstadoItem — el estado de preparación de la línea.
 *   lineaActual LineaComanda — la línea tal como se ve.
 *
 * Slots
 *   estado     lo que se pinta en lugar de la pastilla del estado.
 *   nota       lo que se pinta en lugar de la nota de cocción.
 *
 * Eventos
 *   iswc-ticket-item-load   detail: { id, estado } — se cargó la línea.
 *   iswc-ticket-item-state  detail: { id, estado } — cambió el estado de preparación.
 *
 * CSS parts: base, fila, cantidad, plato, nota, estado, acciones, boton
 * Custom states: loading (se está leyendo la base de datos), vacio (no hay línea),
 *               pendiente, preparando, listo
 */
(() => {
  registrarTerminos('es', {
    comanda: 'Comanda',
    item: 'Ítem',
    linea: 'Línea de comanda',
    plato: 'Plato',
    cantidad: 'Cantidad',
    nota: 'Nota de cocción',
    unidades: (n: number) => `${n} ${n === 1 ? 'unidad' : 'unidades'}`,
    pendiente: 'Pendiente',
    preparando: 'Preparando',
    listo: 'Listo',
    marcarPreparando: 'Marcar como preparando',
    marcarListo: 'Marcar como listo',
    volverPendiente: 'Volver a pendiente',
    lineaVacia: 'La línea no tiene plato',
    estadoDeLinea: (estado: string) => `Estado: ${estado}`,
  });

  /** El motor de DER se pide por el alias del import map (`@der/navegador`): la página lo resuelve por CDN. */
  const ESPECIFICADOR_DER = '@der/navegador';

  /** Lo mínimo del motor de DER que usa esta pieza (el motor de navegador). */
  type Motor = {
    abrir(): Promise<void>;
    listar(plural: string): Promise<Record<string, unknown>[]>;
    actualizar?(plural: string, pk: string, datos: Record<string, unknown>): Promise<unknown>;
  };

  class IswcTicketItemRow extends IswcReactive {
    static override tag = 'iswc-ticket-item-row';
    declare static events: TicketItemRowEventos;
    static override css = css;

    /** La línea que se ve (la de la base de datos si la hay; si no, la de los atributos). */
    @prop({ type: 'json', reflect: false }) accessor item: Partial<LineaComanda> = {};

    /** La base de datos del navegador de la que se lee la línea (vacío = solo los atributos). */
    @prop({ vacio: true }) accessor base = 'iswc-ticket-item-row';

    /** La línea que se lee de la base (vacío = solo los atributos). */
    @prop({ vacio: true }) accessor itemId = '';

    /** El nombre del plato (el atributo, cuando no hay línea en la base). */
    @prop({ vacio: true }) accessor plato = '';

    /** Cuántas unidades hay (el atributo, cuando no hay línea en la base). */
    @prop({ type: 'num' }) accessor cantidad = 1;

    /** La nota de cocción (el atributo, cuando no hay línea en la base). */
    @prop({ vacio: true }) accessor nota = '';

    /** El estado de preparación (el atributo, cuando no hay línea en la base). */
    @prop({ attr: 'estado', enum: [...ESTADOS_LINEA] }) accessor estadoItem: EstadoItem = 'pendiente';

    /** Si el estado se puede cambiar desde la línea (por defecto, sí). */
    @prop({ type: 'bool', reflect: false }) accessor editable = true;

    /** La línea tal como se ve (la de la base de datos si la hay). */
    #linea: LineaComanda | null = null;

    /** Si la línea viene de la base de datos (entonces manda sobre los atributos). */
    #desdeBase = false;

    /** Si se está leyendo la base de datos. */
    #loading = false;

    #motor: Motor | null = null;

    override onConnected(): void {
      void this.#arrancar();
    }

    override onDisconnected(): void {
      this.#motor = null;
    }

    override actualizado(): void {
      const estado = this.#linea?.estado ?? 'pendiente';
      this.estado('vacio', this.#linea === null);
      this.estado('pendiente', estado === 'pendiente');
      this.estado('preparando', estado === 'preparando');
      this.estado('listo', estado === 'listo');
      this.estado('loading', this.#loading);
    }

    /** La línea que se ve (la de la base de datos si la hay). */
    get lineaActual(): LineaComanda | null {
      return this.#linea ? { ...this.#linea } : null;
    }

    override render(): Resultado | null {
      const linea = this.#linea;
      if (!linea) {
        return html`<p class="vacio" part="vacio" role="status">${this.t('lineaVacia')}</p>`;
      }
      return html`
        <div class="fila" part="fila" data-estado=${linea.estado} data-id=${linea.id}>
          <span class="cantidad" part="cantidad" aria-label=${this.t('unidades', linea.cantidad)}>${linea.cantidad}</span>
          <span class="plato" part="plato">${linea.nombre}</span>
          <span class="nota" part="nota" ?hidden=${!linea.nota}>${linea.nota}</span>
          <span class="estado" part="estado" role="status" aria-label=${this.t('estadoDeLinea', this.t(linea.estado))}>${this.t(linea.estado)}</span>
          <span class="acciones" part="acciones" ?hidden=${!this.editable}>
            <button
              class="boton"
              part="boton"
              type="button"
              data-estado="preparando"
              aria-label=${this.t('marcarPreparando')}
              ?disabled=${linea.estado === 'preparando'}
              @click=${() => void this.#cambiarEstado('preparando')}
            >${this.t('preparando')}</button>
            <button
              class="boton boton-listo"
              part="boton-listo"
              type="button"
              data-estado="listo"
              aria-label=${this.t('marcarListo')}
              ?disabled=${linea.estado === 'listo'}
              @click=${() => void this.#cambiarEstado('listo')}
            >${this.t('listo')}</button>
            <button
              class="boton boton-volver"
              part="boton-volver"
              type="button"
              data-estado="pendiente"
              aria-label=${this.t('volverPendiente')}
              ?disabled=${linea.estado === 'pendiente'}
              @click=${() => void this.#cambiarEstado('pendiente')}
            >${this.t('pendiente')}</button>
          </span>
        </div>
      `;
    }

    // ---- los datos ----

    /** Arranca: si se le dijo qué línea es, la lee de la base de datos del navegador. */
    async #arrancar(): Promise<void> {
      this.#linea = this.#lineaDeAtributos();
      if (!this.itemId) {
        this.solicitarRender();
        this.emit('iswc-ticket-item-load', { id: this.#linea?.id ?? '', estado: this.#linea?.estado ?? 'pendiente' });
        return;
      }
      this.#loading = true;
      this.solicitarRender();
      const motor = await this.#abrirMotor();
      this.#motor = motor;
      const filas = motor ? await motor.listar(ENTIDAD_COMANDA_ITEMS.plural) : [];
      const fila = filas.find((f) => String(f['id'] ?? '') === this.itemId);
      if (fila) {
        const linea = normalizarLinea(lineaDeFila(fila));
        if (linea) {
          this.#linea = linea;
          this.#desdeBase = true;
        }
      }
      this.#loading = false;
      this.solicitarRender();
      this.emit('iswc-ticket-item-load', { id: this.#linea?.id ?? '', estado: this.#linea?.estado ?? 'pendiente' });
    }

    /** Abre el motor de DER del navegador (si la página no lo trae, la línea se queda con los atributos). */
    async #abrirMotor(): Promise<Motor | null> {
      try {
        const mod = (await import(ESPECIFICADOR_DER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTIDAD_COMANDA_ITEMS] });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }

    /** La línea que piden los atributos. */
    #lineaDeAtributos(): LineaComanda | null {
      const desdeProp = normalizarLinea(this.item);
      if (desdeProp) return desdeProp;
      return normalizarLinea({
        id: this.itemId || `linea-${this.plato}`,
        nombre: this.plato,
        cantidad: this.cantidad,
        nota: this.nota,
        estado: this.estadoItem,
      });
    }

    /** Cambia el estado de preparación (y lo guarda en la base de datos si la hay). */
    async #cambiarEstado(estado: EstadoItem): Promise<void> {
      const linea = this.#linea;
      if (!linea || linea.estado === estado) return;
      this.#linea = { ...linea, estado };
      this.solicitarRender();
      this.emit('iswc-ticket-item-state', { id: linea.id, estado });
      await this.#guardarEstado(linea.id, estado);
    }

    /** Guarda el estado de la línea en la base de datos del navegador (si la hay). */
    async #guardarEstado(id: string, estado: EstadoItem): Promise<void> {
      const motor = this.#motor;
      if (!motor?.actualizar || !this.#desdeBase) return;
      try {
        await motor.actualizar(ENTIDAD_COMANDA_ITEMS.plural, id, { estado });
      } catch {
        /* el estado se queda en el componente: la app también puede guardarlo */
      }
    }
  }

  define(IswcTicketItemRow);
})();
