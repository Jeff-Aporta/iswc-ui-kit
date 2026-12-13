// @contexto INDICE.md · src/components/ticket/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import { formatoMoneda } from '../forms/utils/money.js';
import { calcularTotalesTicket, normalizarEncabezado, normalizarItems } from './utils/ticket.js';
import type {
  EncabezadoTicket,
  ItemTicket,
  TicketPreviewEventos,
  TotalesTicket,
  VarianteTicket,
} from './schemas/ticket-preview.schemas.js';
import css from 'iswc:css';

/**
 * `<iswc-ticket-preview>` — la vista imprimible de la comanda o de la precuenta: los ítems, sus notas y
 * los totales, con la forma de un papel (el blanco del ticket y el borde de la hoja).
 *
 * Es un Web Component vanilla con Shadow DOM. La cabecera (la comanda) y los ítems llegan por las
 * propiedades `ticket` y `items` (o por los atributos, en JSON); también se leen de la base de datos del
 * navegador (motor de DER, por CDN con el SHA pinado), que manda sobre las propiedades cuando tiene la
 * comanda. La pieza NO guarda nada: es una vista.
 *
 *   <iswc-ticket-preview base="iswc-demo-ticket" currency="COP" decimals="0" variante="precuenta"></iswc-ticket-preview>
 *
 * Atributos
 *   ticket       la cabecera de la comanda, en JSON (por propiedad es lo normal).
 *   items        los ítems del ticket, en JSON (por propiedad es lo normal).
 *   base         la base de datos del navegador de la que se lee la comanda (vacío = solo las props).
 *   variante     comanda | precuenta (por defecto 'precuenta').
 *   negocio      el nombre del negocio que va en la cabecera.
 *   currency     la moneda de los importes (por defecto 'USD').
 *   decimals     los decimales del importe (por defecto 2).
 *   ticket-id    el identificador de la comanda a leer de la base (vacío = la primera).
 *   imprimible   si se muestra el botón de imprimir (por defecto, sí).
 *
 * Propiedades
 *   encabezadoDelTicket  EncabezadoTicket — la cabecera que se ve.
 *   itemsDelTicket       ItemTicket[] — los ítems que se ven.
 *   totales              TotalesTicket — el subtotal, el descuento, la propina y el total.
 *   vacio                boolean — si el ticket no tiene ítems.
 *
 * Slots
 *   header    lo que se pinta bajo la cabecera (el logo, por ejemplo).
 *   footer    lo que se pinta bajo los totales (la firma, por ejemplo).
 *   empty     lo que se pinta cuando el ticket no tiene ítems.
 *
 * Eventos
 *   iswc-ticket-load   detail: { comanda, items, variante } — se cargó la comanda.
 *   iswc-ticket-print  detail: { variante, total } — se pidió imprimir el ticket.
 *
 * CSS parts: base, cabecera, titulo, negocio, datos, dato, items, item, item-cantidad, item-nombre,
 *            item-precio, item-importe, item-nota, item-comensal, notas, nota, totales, total,
 *            total-etiqueta, total-valor, vacio, acciones, imprimir
 * Custom states: empty (el ticket no tiene ítems), loading (se está leyendo la base de datos)
 */
(() => {
  registrarTerminos('es', {
    comanda: 'Comanda',
    precuenta: 'Precuenta',
    ticket: 'Ticket',
    mesa: 'Mesa',
    comensal: 'Comensal',
    comensales: 'Comensales',
    comensalesDe: (n: number) => `${n} comensales`,
    canal: 'Canal',
    fecha: 'Fecha',
    nota: 'Nota',
    notas: 'Notas',
    subtotal: 'Subtotal',
    descuento: 'Descuento',
    propina: 'Propina',
    total: 'Total',
    articulos: (n: number) => `${n} ${n === 1 ? 'artículo' : 'artículos'}`,
    imprimir: 'Imprimir',
    ticketVacio: 'El ticket no tiene ítems',
    cantidad: 'Cantidad',
    item: 'Ítem',
    itemsDelTicket: 'Ítems del ticket',
    importe: 'Importe',
    ticketNumero: (id: string) => `#${id}`,
  });

  /** El motor de DER se pide por el alias del import map (`@der/navegador`): la página lo resuelve por CDN. */
  const ESPECIFICADOR_DER = '@der/navegador';

  /** La entidad de las comandas (la misma que siembra la página de prueba). */
  const ENTIDAD_COMANDAS = {
    plural: 'comandas',
    singular: 'comanda',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        mesa: { type: 'string', length: 40 },
        comensal: { type: 'string', length: 60 },
        comensales: { type: 'int' },
        canal: { type: 'string', length: 40 },
        fecha: { type: 'string', length: 40 },
        nota: { type: 'string', length: 200 },
        propina: { type: 'float' },
        descuento: { type: 'float' },
        moneda: { type: 'string', length: 8 },
      },
    },
  };

  /** La entidad de los ítems de la comanda (la misma que siembra la página de prueba). */
  const ENTIDAD_ITEMS = {
    plural: 'comanda_items',
    singular: 'comanda_item',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        comandaId: { type: 'string', length: 40 },
        nombre: { type: 'string', length: 80 },
        precio: { type: 'float' },
        cantidad: { type: 'int' },
        nota: { type: 'string', length: 160 },
        descuento: { type: 'float' },
        comensal: { type: 'string', length: 60 },
      },
    },
  };

  /** Lo mínimo del motor de DER que usa esta pieza (el motor de navegador). */
  type Motor = {
    abrir(): Promise<void>;
    listar(plural: string): Promise<Record<string, unknown>[]>;
  };

  /** Un dato de la cabecera (la etiqueta y su valor). */
  type DatoCabecera = { etiqueta: string; valor: string };

  class IswcTicketPreview extends IswcReactive {
    static override tag = 'iswc-ticket-preview';
    declare static events: TicketPreviewEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** La cabecera de la comanda (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor ticket: Partial<EncabezadoTicket> = {};

    /** Los ítems del ticket (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor items: ItemTicket[] = [];

    /** La base de datos del navegador de la que se lee la comanda (vacío = solo las propiedades). */
    @prop({ vacio: true }) accessor base = 'iswc-ticket-preview';

    /** La variante: la comanda (lo que va a la cocina) o la precuenta (lo que va al cliente). */
    @prop({ enum: ['comanda', 'precuenta'] }) accessor variante: VarianteTicket = 'precuenta';

    /** El nombre del negocio que va en la cabecera. */
    @prop() accessor negocio = '';

    /** La moneda de los importes. */
    @prop() accessor currency = 'USD';

    /** Los decimales del importe. */
    @prop({ type: 'num' }) accessor decimals = 2;

    /** El identificador de la comanda a leer de la base de datos (vacío = la primera). */
    @prop({ vacio: true }) accessor ticketId = '';

    /** Si se muestra el botón de imprimir (el atributo, por presencia, solo lo enciende). */
    @prop({ type: 'bool', reflect: false }) accessor imprimible = true;

    /** La cabecera que se ve (la de la base de datos si la hay; si no, la de la propiedad). */
    #encabezado: EncabezadoTicket = normalizarEncabezado({});

    /** Los ítems que se ven (los de la base de datos si la hay; si no, los de la propiedad). */
    #items: ItemTicket[] = [];

    /** Si la cabecera y los ítems vienen de la base de datos. */
    #desdeBase = false;

    /** Si la pieza está leyendo la base de datos. */
    #leyendo = false;

    #motor: Motor | null = null;

    override onConnected(): void {
      this.estado('loading', true);
      void this.#arrancar();
    }

    override onDisconnected(): void {
      this.#motor = null;
    }

    override actualizado(): void {
      this.estado('empty', this.#items.length === 0);
      this.estado('loading', this.#leyendo);
    }

    /** La cabecera que llega en la prop: si la base ya trajo la comanda, manda la de la base. */
    @watch('ticket')
    alCambiarTicket(): void {
      if (this.#desdeBase) return;
      this.#encabezado = normalizarEncabezado(this.ticket);
      this.solicitarRender();
    }

    /** Los ítems que llegan en la prop: si la base ya trajo la comanda, mandan los de la base. */
    @watch('items')
    alCambiarItems(): void {
      if (this.#desdeBase) return;
      this.#items = normalizarItems(this.items);
      this.solicitarRender();
    }

    /** Cambia la comanda que se lee de la base de datos. */
    @watch('ticketId')
    alCambiarTicketId(): void {
      if (!this.#motor) return;
      void this.#leerDeBase();
    }

    // ---- API pública ------------------------------------------------------

    /** La cabecera que se ve (una copia: el que la lee no toca el modelo). */
    get encabezadoDelTicket(): EncabezadoTicket {
      return { ...this.#encabezado };
    }

    /** Los ítems que se ven (una copia). */
    get itemsDelTicket(): ItemTicket[] {
      return this.#items.map((item) => ({ ...item }));
    }

    /** Los totales del ticket (el subtotal, el descuento, la propina y el total). */
    get totales(): TotalesTicket {
      return calcularTotalesTicket(this.#items, this.#encabezado);
    }

    /** `true` cuando el ticket no tiene ítems. */
    get vacio(): boolean {
      return this.#items.length === 0;
    }

    /** La moneda del ticket (la del encabezado si la tiene; si no, la del componente). */
    get moneda(): string {
      return this.#encabezado.moneda || this.currency;
    }

    // ---- vista ------------------------------------------------------------

    override render(): Resultado | null {
      const totales = this.totales;
      const encabezado = this.#encabezado;
      const titulo = `${this.t(this.variante)}${encabezado.id ? ` ${this.t('ticketNumero', encabezado.id)}` : ''}`;
      return html`
        <article class="base" part="base" aria-label=${titulo}>
          <header class="cabecera" part="cabecera">
            <h2 class="titulo" part="titulo">${titulo}</h2>
            ${this.negocio ? html`<p class="negocio" part="negocio">${this.negocio}</p>` : ''}
            <dl class="datos" part="datos">
              ${repetir(this.#datosCabecera(), (dato: DatoCabecera) => dato.etiqueta, (dato: DatoCabecera) => html`
                <div class="dato" part="dato">
                  <dt>${dato.etiqueta}</dt>
                  <dd>${dato.valor}</dd>
                </div>`)}
            </dl>
            <slot name="header"></slot>
          </header>

          <table class="items" part="items">
            <caption class="titulo-oculto">${this.t('itemsDelTicket')}</caption>
            <thead>
              <tr>
                <th scope="col">${this.t('cantidad')}</th>
                <th scope="col">${this.t('item')}</th>
                <th scope="col">${this.t('importe')}</th>
              </tr>
            </thead>
            <tbody>
              ${repetir(this.#items, (item: ItemTicket) => item.id, (item: ItemTicket) => this.#plantillaItem(item))}
            </tbody>
          </table>

          <div class="vacio" part="vacio" ?hidden=${!this.vacio}>
            <slot name="empty">${this.t('ticketVacio')}</slot>
          </div>

          <section class="notas" part="notas" ?hidden=${!encabezado.nota}>
            <h3 class="notas-titulo">${this.t('notas')}</h3>
            <p class="nota" part="nota">${encabezado.nota}</p>
          </section>

          <div class="totales" part="totales" role="status" aria-live="polite">
            <div class="total" part="subtotal">
              <span class="total-etiqueta">${this.t('subtotal')}</span>
              <span class="total-valor">${this.#importe(totales.subtotal)}</span>
            </div>
            <div class="total" part="descuento" ?hidden=${totales.descuento <= 0}>
              <span class="total-etiqueta">${this.t('descuento')}</span>
              <span class="total-valor">-${this.#importe(totales.descuento)}</span>
            </div>
            <div class="total" part="propina" ?hidden=${totales.propina <= 0}>
              <span class="total-etiqueta">${this.t('propina')}</span>
              <span class="total-valor">${this.#importe(totales.propina)}</span>
            </div>
            <div class="total total-final" part="total">
              <span class="total-etiqueta">${this.t('total')}</span>
              <span class="total-valor">${this.#importe(totales.total)}</span>
            </div>
            <p class="articulos">${this.t('articulos', totales.articulos)}</p>
          </div>

          <div class="acciones" part="acciones" ?hidden=${!this.imprimible}>
            <button class="imprimir" part="imprimir" type="button" @click=${this.#imprimir}>${this.t('imprimir')}</button>
            <slot name="footer"></slot>
          </div>
        </article>`;
    }

    // ---- privados ---------------------------------------------------------

    /** Un ítem del ticket (su fila y, si tiene nota, la fila de la nota). */
    #plantillaItem(item: ItemTicket): Resultado {
      const importe = Math.max(0, item.precio * item.cantidad - (item.descuento ?? 0));
      return html`
        <tr class="item" part="item" data-id=${item.id}>
          <td class="item-cantidad" part="item-cantidad">${item.cantidad}</td>
          <td class="item-nombre" part="item-nombre">
            <span class="item-texto">${item.nombre}</span>
            ${item.comensal ? html`<span class="item-comensal" part="item-comensal">${item.comensal}</span>` : ''}
          </td>
          <td class="item-importe" part="item-importe">${this.#importe(importe)}</td>
        </tr>
        ${item.nota ? html`
          <tr class="item-nota-fila">
            <td class="item-nota" part="item-nota" colspan="3">${this.t('nota')}: ${item.nota}</td>
          </tr>` : ''}`;
    }

    /** Los datos de la cabecera (los que hay). */
    #datosCabecera(): DatoCabecera[] {
      const encabezado = this.#encabezado;
      const datos: DatoCabecera[] = [];
      if (encabezado.mesa) datos.push({ etiqueta: this.t('mesa'), valor: encabezado.mesa });
      if (encabezado.comensal) datos.push({ etiqueta: this.t('comensal'), valor: encabezado.comensal });
      if (encabezado.comensales) datos.push({ etiqueta: this.t('comensales'), valor: this.t('comensalesDe', encabezado.comensales) });
      if (encabezado.canal) datos.push({ etiqueta: this.t('canal'), valor: encabezado.canal });
      if (encabezado.fecha) datos.push({ etiqueta: this.t('fecha'), valor: encabezado.fecha });
      return datos;
    }

    /** El importe con su moneda. */
    #importe(valor: number): string {
      return formatoMoneda(valor, this.moneda, this.locale, this.decimals);
    }

    /** Se pide imprimir el ticket: avisa y llama al imprimir del navegador. */
    #imprimir = (): void => {
      this.emit('iswc-ticket-print', { variante: this.variante, total: this.totales.total });
      try {
        window.print?.();
      } catch {
        /* el navegador puede no tener impresora: el aviso ya sale */
      }
    };

    // ---- los datos --------------------------------------------------------

    /** Arranca: lee la comanda de la base de datos y, si no hay, se queda con las propiedades. */
    async #arrancar(): Promise<void> {
      const motor = await this.#abrirMotor();
      this.#motor = motor;
      if (!motor) {
        this.#aplicarPropiedades();
        return;
      }
      await this.#leerDeBase();
    }

    /** Lee la comanda de la base de datos (la que pide `ticketId`, o la primera). */
    async #leerDeBase(): Promise<void> {
      const motor = this.#motor;
      if (!motor) {
        this.#aplicarPropiedades();
        return;
      }
      this.#leyendo = true;
      this.solicitarRender();
      const comandas = await motor.listar(ENTIDAD_COMANDAS.plural);
      const comanda = this.#elegirComanda(comandas);
      if (!comanda) {
        this.#aplicarPropiedades();
        return;
      }
      const filas = await motor.listar(ENTIDAD_ITEMS.plural);
      this.#encabezado = normalizarEncabezado(this.#encabezadoDeFila(comanda));
      this.#items = normalizarItems(this.#itemsDeFilas(filas, this.#encabezado.id));
      this.#desdeBase = true;
      this.#leyendo = false;
      this.solicitarRender();
      this.emit('iswc-ticket-load', { comanda: this.#encabezado.id, items: this.#items.length, variante: this.variante });
    }

    /** Abre el motor de DER (si la página no lo trae, el ticket se queda con las propiedades). */
    async #abrirMotor(): Promise<Motor | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(ESPECIFICADOR_DER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTIDAD_COMANDAS, ENTIDAD_ITEMS] });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }

    /** Se queda con lo que llega en las propiedades (la semilla). */
    #aplicarPropiedades(): void {
      this.#encabezado = normalizarEncabezado(this.ticket);
      this.#items = normalizarItems(this.items);
      this.#leyendo = false;
      this.solicitarRender();
      this.emit('iswc-ticket-load', { comanda: this.#encabezado.id, items: this.#items.length, variante: this.variante });
    }

    /** La comanda que se lee (la del identificador pedido; si no, la primera). */
    #elegirComanda(comandas: Record<string, unknown>[]): Record<string, unknown> | null {
      if (!Array.isArray(comandas) || !comandas.length) return null;
      if (this.ticketId) {
        const elegida = comandas.find((fila) => String(fila['id'] ?? '') === this.ticketId);
        if (elegida) return elegida;
      }
      return comandas[0] ?? null;
    }

    /** La cabecera tal como está en la base de datos. */
    #encabezadoDeFila(fila: Record<string, unknown>): Partial<EncabezadoTicket> {
      const comensales = Number(fila['comensales'] ?? 0);
      return {
        id: String(fila['id'] ?? ''),
        mesa: String(fila['mesa'] ?? '') || undefined,
        comensal: String(fila['comensal'] ?? '') || undefined,
        comensales: Number.isFinite(comensales) ? comensales : undefined,
        canal: String(fila['canal'] ?? '') || undefined,
        fecha: String(fila['fecha'] ?? '') || undefined,
        nota: String(fila['nota'] ?? '') || undefined,
        propina: Number(fila['propina'] ?? 0),
        descuento: Number(fila['descuento'] ?? 0),
        moneda: String(fila['moneda'] ?? '') || undefined,
      };
    }

    /** Los ítems de la base: los de la comanda (si las filas dicen de qué comanda son). */
    #itemsDeFilas(filas: Record<string, unknown>[], comandaId: string): Partial<ItemTicket>[] {
      const lista = Array.isArray(filas) ? filas : [];
      const conComanda = lista.filter((fila) => String(fila['comandaId'] ?? '').trim() !== '');
      const propias = conComanda.length ? lista.filter((fila) => String(fila['comandaId'] ?? '') === comandaId) : lista;
      return propias.map((fila) => ({
        id: String(fila['id'] ?? ''),
        comandaId: String(fila['comandaId'] ?? '') || undefined,
        nombre: String(fila['nombre'] ?? ''),
        precio: Number(fila['precio'] ?? 0),
        cantidad: Number(fila['cantidad'] ?? 1),
        nota: String(fila['nota'] ?? '') || undefined,
        descuento: Number(fila['descuento'] ?? 0),
        comensal: String(fila['comensal'] ?? '') || undefined,
      }));
    }
  }

  define(IswcTicketPreview);
})();
