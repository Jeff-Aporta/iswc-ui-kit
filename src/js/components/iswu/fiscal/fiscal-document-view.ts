// @contexto INDICE.md · src/components/fiscal/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import { formatoMoneda } from '../forms/utils/money.js';
import type { FiscalDocument, FiscalDocumentCrudo, FiscalDocumentEventos, FiscalItem } from './schemas/fiscal-document-view.schemas.js';
import {
  camposFiscalesDeFila,
  documentoVacio,
  estadoAnulado,
  fusionarDocumento,
  normalizarDocumento,
  payloadQr,
  texto,
} from './utils/fiscal-document.js';
import css from 'iswc:css';

/**
 * `<iswc-fiscal-document-view>` — el documento fiscal: el QR, el folio, el CUFE y los datos del emisor,
 * listo para imprimir y para reimprimir.
 *
 * Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`):
 * estados, foco y eventos tipados.
 *
 * El documento llega por la propiedad `document` (o por el atributo, en JSON) y sus campos fiscales (el
 * folio, el CUFE, el tipo, el estado y la fecha de emision) se leen de la base de datos del navegador
 * (motor de DER, por CDN con el SHA pinado), que manda sobre la propiedad cuando tiene el documento.
 *
 *   <iswc-fiscal-document-view base="iswc-demo-fiscal"></iswc-fiscal-document-view>
 *
 * Attributes
 *   base        la base de datos del navegador de la que se lee el documento (vacio = solo la propiedad).
 *   document    el documento fiscal, en JSON (la semilla cuando la base esta vacia).
 *   document-id el identificador del documento a leer de la base (vacio = el primero).
 *   currency    el codigo de moneda ISO 4217 ('USD').
 *   decimals    los decimales del importe (0-6; 2).
 *   printable   si se muestra el boton de imprimir (true).
 *   qr          el texto que va en el QR (vacio = el XML, o el CUFE).
 *
 * Properties
 *   documento   FiscalDocument — el documento que se ve.
 *   folio       string — el folio del documento.
 *   cufe        string — el CUFE del documento.
 *   estado      string — el estado de la emision.
 *   vacio       boolean — si no hay documento que mostrar.
 *   qrPayload   string — el texto que va en el QR.
 *
 * Slots
 *   emisor    lo que se pinta en vez de los datos del emisor.
 *   footer    lo que se pinta bajo los totales (el sello, la firma).
 *   empty     lo que se pinta cuando no hay documento.
 *
 * Events
 *   iswc-fiscal-document-load   detail: { id, folio, cufe, estado, tipo } — se cargo el documento.
 *   iswc-fiscal-document-print  detail: { id, folio, cufe, tipo } — se pidio imprimir (o reimprimir).
 *
 * CSS parts: base, cabecera, emisor, emisor-nombre, emisor-datos, dato, identidad, tipo, folio, cufe,
 *            fecha, estado, receptor, receptor-datos, items, item, item-cantidad, item-descripcion,
 *            item-valor, totales, total, total-etiqueta, total-valor, qr, qr-caption, acciones, imprimir, vacio
 * Custom states: loading (lee la base de datos), empty (no hay documento), anulado (el documento esta anulado)
 */
(() => {
  registrarTerminos('es', {
    fiscalDocument: 'Documento fiscal',
    fiscalType: 'Tipo',
    fiscalFolio: 'Folio',
    fiscalCufe: 'CUFE',
    fiscalIssuedAt: 'Emitido',
    fiscalStatus: 'Estado',
    fiscalStatusIssued: 'Emitido',
    fiscalStatusVoided: 'Anulado',
    fiscalStatusPending: 'Pendiente',
    fiscalIssuer: 'Emisor',
    fiscalNit: 'NIT',
    fiscalAddress: 'Direccion',
    fiscalPhone: 'Telefono',
    fiscalEmail: 'Correo',
    fiscalReceiver: 'Receptor',
    fiscalItems: 'Detalle',
    fiscalDescription: 'Descripcion',
    fiscalQuantity: 'Cantidad',
    fiscalUnitValue: 'Valor unitario',
    fiscalSubtotal: 'Subtotal',
    fiscalTax: 'Impuesto',
    fiscalTotal: 'Total',
    fiscalPrint: 'Imprimir',
    fiscalEmpty: 'No hay documento fiscal',
    fiscalQrCaption: 'Codigo de verificacion',
    fiscalVoidedNotice: 'Este documento esta anulado',
  });

  /** El motor de DER se pide por el alias del import map (`@der/navegador`): la pagina lo resuelve por CDN. */
  const DER_SPECIFIER = '@der/navegador';

  /** La entidad de los documentos fiscales (la misma que siembra la pagina de prueba). */
  const ENTIDAD_DOCUMENTOS = {
    plural: 'documento_fiscal',
    singular: 'documento_fiscal',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        comanda_id: { type: 'string', length: 40 },
        tipo: { type: 'string', length: 20 },
        folio: { type: 'string', length: 40 },
        estado: { type: 'string', length: 20 },
        cufe: { type: 'string', length: 64 },
        xml_url: { type: 'string', length: 240 },
        emitida_en: { type: 'string', length: 40 },
      },
    },
  };

  /** Lo minimo del motor de DER que usa esta pieza (el motor de navegador). */
  type Motor = {
    abrir(): Promise<void>;
    listar(plural: string): Promise<Record<string, unknown>[]>;
  };

  /** Una fila de la base de datos del navegador (una fila viene como un objeto plano). */
  type Fila = Record<string, unknown>;

  /** El cargador de plugins (para traer el QR si la pagina no lo trajo). */
  type Cargador = { load?: (tag: string) => Promise<void> };

  class IswcFiscalDocumentView extends IswcReactive {
    static override tag = 'iswc-fiscal-document-view';
    declare static events: FiscalDocumentEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** La base de datos del navegador de la que se lee el documento (vacio = solo la propiedad). */
    @prop({ vacio: true }) accessor base = 'iswc-fiscal-documents';

    /** El documento fiscal (la semilla cuando la base esta vacia). */
    @prop({ type: 'json', reflect: false }) accessor document: FiscalDocumentCrudo = {};

    /** El identificador del documento a leer de la base (vacio = el primero). */
    @prop() accessor documentId = '';

    /** La moneda (codigo ISO 4217). */
    @prop() accessor currency = 'USD';

    /** Los decimales del importe (0-6). */
    @prop({ type: 'num' }) accessor decimals = 2;

    /** Si se muestra el boton de imprimir. */
    @prop({ type: 'bool' }) accessor printable = true;

    /** El texto que va en el QR (vacio = el XML, o el CUFE). */
    @prop() accessor qr = '';

    /** El documento que se ve (el que se ha resuelto). */
    #modelo: FiscalDocument = normalizarDocumento({});

    /** El documento de la propiedad (el emisor, el receptor y las lineas). */
    #propiedad: FiscalDocument = normalizarDocumento({});

    /** Los campos fiscales que salieron de la base de datos (la base manda sobre la propiedad). */
    #camposBase: Partial<FiscalDocument> = {};

    /** El motor de la base de datos del navegador. */
    #motor: Motor | null = null;

    /** Si la pieza esta leyendo la base de datos. */
    #leyendo = false;

    override onConnected(): void {
      this.estado('loading', true);
      void this.#arrancar();
    }

    override onDisconnected(): void {
      this.#motor = null;
    }

    override actualizado(): void {
      this.estado('loading', this.#leyendo);
      this.estado('empty', this.vacio);
      this.estado('anulado', estadoAnulado(this.estadoActual));
    }

    /** El documento cambia: se ve el que llega (con los campos fiscales de la base, si los hay). */
    @watch('document')
    onDocumentChanged(): void {
      this.#propiedad = normalizarDocumento(this.document);
      this.#modelo = fusionarDocumento(this.#propiedad, this.#camposBase);
      this.solicitarRender();
    }

    /** El texto del QR cambia: se vuelve a pintar. */
    @watch('qr')
    onQrChanged(): void {
      this.solicitarRender();
    }

    /** La moneda o los decimales cambian: los importes se vuelven a pintar. */
    @watch('currency')
    onCurrencyChanged(): void {
      this.solicitarRender();
    }

    @watch('decimals')
    onDecimalsChanged(): void {
      this.solicitarRender();
    }

    // ---- API publica --------------------------------------------------------

    /** El documento que se ve (una copia: quien la lee no toca el modelo). */
    get documento(): FiscalDocument {
      return { ...this.#modelo, emisor: { ...this.#modelo.emisor }, receptor: { ...this.#modelo.receptor }, items: this.#modelo.items.map((item) => ({ ...item })) };
    }

    /** El folio del documento. */
    get folio(): string {
      return this.#modelo.folio;
    }

    /** El CUFE del documento. */
    get cufe(): string {
      return this.#modelo.cufe;
    }

    /** El estado de la emision. */
    get estadoActual(): string {
      return this.#modelo.estado;
    }

    /** `true` cuando no hay documento que mostrar. */
    get vacio(): boolean {
      return documentoVacio(this.#modelo);
    }

    /** El texto que va en el QR. */
    get qrPayload(): string {
      return payloadQr(this.#modelo, this.qr);
    }

    /** Pide imprimir el documento (o reimprimirlo): avisa y llama al imprimir del navegador. */
    print(): void {
      this.emit('iswc-fiscal-document-print', {
        id: this.#modelo.id,
        folio: this.#modelo.folio,
        cufe: this.#modelo.cufe,
        tipo: this.#modelo.tipo,
      });
      try {
        window.print?.();
      } catch {
        /* el navegador puede no tener impresora: el aviso ya sale */
      }
    }

    /** Vuelve a leer el documento de la base de datos. */
    async reload(): Promise<void> {
      await this.#leerDeBase();
    }

    // ---- vista --------------------------------------------------------------

    override render(): Resultado | null {
      const documento = this.#modelo;
      const payload = this.qrPayload;
      return html`
        <article class="base" part="base" data-folio=${documento.folio} data-cufe=${documento.cufe} data-estado=${documento.estado}>
          <header class="cabecera" part="cabecera">
            <div class="emisor" part="emisor">
              <slot name="emisor">
                <h2 class="emisor-nombre" part="emisor-nombre">${documento.emisor.nombre || this.t('fiscalIssuer')}</h2>
                <dl class="emisor-datos" part="emisor-datos">
                  ${documento.emisor.nit ? html`<div class="dato" part="dato"><dt>${this.t('fiscalNit')}</dt><dd>${documento.emisor.nit}</dd></div>` : ''}
                  ${documento.emisor.direccion ? html`<div class="dato" part="dato"><dt>${this.t('fiscalAddress')}</dt><dd>${documento.emisor.direccion}</dd></div>` : ''}
                  ${documento.emisor.telefono ? html`<div class="dato" part="dato"><dt>${this.t('fiscalPhone')}</dt><dd>${documento.emisor.telefono}</dd></div>` : ''}
                  ${documento.emisor.correo ? html`<div class="dato" part="dato"><dt>${this.t('fiscalEmail')}</dt><dd>${documento.emisor.correo}</dd></div>` : ''}
                </dl>
              </slot>
            </div>
            <div class="identidad" part="identidad">
              <p class="tipo" part="tipo">${documento.tipo || this.t('fiscalDocument')}</p>
              <p class="folio" part="folio"><span class="etiqueta">${this.t('fiscalFolio')}</span> <span class="valor">${documento.folio || '—'}</span></p>
              <p class="cufe" part="cufe"><span class="etiqueta">${this.t('fiscalCufe')}</span> <span class="valor">${documento.cufe || '—'}</span></p>
              ${documento.emitidaEn ? html`<p class="fecha" part="fecha"><span class="etiqueta">${this.t('fiscalIssuedAt')}</span> <span class="valor">${documento.emitidaEn}</span></p>` : ''}
              ${documento.estado ? html`<p class="estado" part="estado">${this.#textoEstado()}</p>` : ''}
            </div>
          </header>

          ${documento.receptor.nombre || documento.receptor.nit ? html`
            <section class="receptor" part="receptor">
              <h3 class="receptor-titulo">${this.t('fiscalReceiver')}</h3>
              <dl class="receptor-datos" part="receptor-datos">
                ${documento.receptor.nombre ? html`<div class="dato" part="dato"><dt>${this.t('fiscalIssuer')}</dt><dd>${documento.receptor.nombre}</dd></div>` : ''}
                ${documento.receptor.nit ? html`<div class="dato" part="dato"><dt>${this.t('fiscalNit')}</dt><dd>${documento.receptor.nit}</dd></div>` : ''}
              </dl>
            </section>` : ''}

          <table class="items" part="items">
            <thead>
              <tr>
                <th scope="col">${this.t('fiscalDescription')}</th>
                <th scope="col">${this.t('fiscalQuantity')}</th>
                <th scope="col">${this.t('fiscalUnitValue')}</th>
                <th scope="col">${this.t('fiscalTotal')}</th>
              </tr>
            </thead>
            <tbody>
              ${repetir(documento.items, (item: FiscalItem) => item.id, (item: FiscalItem) => html`
                <tr class="item" part="item" data-id=${item.id}>
                  <td class="item-descripcion" part="item-descripcion">${item.descripcion}</td>
                  <td class="item-cantidad" part="item-cantidad">${item.cantidad}</td>
                  <td class="item-valor" part="item-valor">${this.#importe(item.valorUnitario)}</td>
                  <td class="item-valor item-total" part="item-valor">${this.#importe(item.total)}</td>
                </tr>`)}
            </tbody>
          </table>

          <div class="totales" part="totales">
            <div class="total" part="total">
              <span class="total-etiqueta" part="total-etiqueta">${this.t('fiscalSubtotal')}</span>
              <span class="total-valor" part="total-valor" data-subtotal=${documento.subtotal}>${this.#importe(documento.subtotal)}</span>
            </div>
            <div class="total" part="total">
              <span class="total-etiqueta" part="total-etiqueta">${this.t('fiscalTax')}</span>
              <span class="total-valor" part="total-valor" data-impuesto=${documento.impuesto}>${this.#importe(documento.impuesto)}</span>
            </div>
            <div class="total total-final" part="total">
              <span class="total-etiqueta" part="total-etiqueta">${this.t('fiscalTotal')}</span>
              <span class="total-valor" part="total-valor" data-total=${documento.total}>${this.#importe(documento.total)}</span>
            </div>
          </div>

          <div class="qr" part="qr">
            ${payload ? html`<iswc-qrcode value=${payload} cell="3" margin="1"></iswc-qrcode>` : ''}
            <p class="qr-caption" part="qr-caption">${this.t('fiscalQrCaption')}: ${documento.cufe || '—'}</p>
            ${estadoAnulado(documento.estado) ? html`<p class="aviso" part="aviso" role="status">${this.t('fiscalVoidedNotice')}</p>` : ''}
          </div>

          <div class="acciones" part="acciones" ?hidden=${!this.printable}>
            <button class="imprimir" part="imprimir" type="button" @click=${(): void => this.print()}>${this.t('fiscalPrint')}</button>
            <slot name="footer"></slot>
          </div>

          <p class="vacio" part="vacio" ?hidden=${!this.vacio}>
            <slot name="empty">${this.t('fiscalEmpty')}</slot>
          </p>
        </article>`;
    }

    // ---- privado ------------------------------------------------------------

    /** El estado de la emision, en texto. */
    #textoEstado(): string {
      const estado = texto(this.#modelo.estado).toLowerCase();
      if (estadoAnulado(estado)) return this.t('fiscalStatusVoided');
      if (estado === 'pendiente' || estado === 'pending') return this.t('fiscalStatusPending');
      return this.t('fiscalStatusIssued');
    }

    /** El importe con su moneda. */
    #importe(valor: number): string {
      return formatoMoneda(valor, this.currency, this.locale, this.decimals);
    }

    // ---- los datos ----------------------------------------------------------

    /** Arranca: lee el documento de la base de datos y, si no hay, se queda con la propiedad. */
    async #arrancar(): Promise<void> {
      await this.#traerQr();
      const motor = await this.#abrirMotor();
      this.#motor = motor;
      if (!motor) {
        this.#aplicarPropiedades();
        return;
      }
      await this.#leerDeBase();
    }

    /** El documento de la base de datos (el que pide `documentId`, o el primero). */
    async #leerDeBase(): Promise<void> {
      const motor = this.#motor;
      if (!motor) {
        this.#aplicarPropiedades();
        return;
      }
      this.#leyendo = true;
      this.solicitarRender();
      try {
        const filas = await motor.listar(ENTIDAD_DOCUMENTOS.plural);
        const fila = this.#elegirDocumento(filas);
        if (fila) {
          this.#camposBase = camposFiscalesDeFila(fila);
          this.#modelo = fusionarDocumento(this.#propiedad, this.#camposBase);
        }
      } catch {
        /* la base no se pudo leer: se queda con la propiedad */
      }
      this.#leyendo = false;
      this.solicitarRender();
      this.emit('iswc-fiscal-document-load', {
        id: this.#modelo.id,
        folio: this.#modelo.folio,
        cufe: this.#modelo.cufe,
        estado: this.#modelo.estado,
        tipo: this.#modelo.tipo,
      });
    }

    /** Se queda con lo que llega en la propiedad (la semilla). */
    #aplicarPropiedades(): void {
      this.#propiedad = normalizarDocumento(this.document);
      this.#modelo = fusionarDocumento(this.#propiedad, this.#camposBase);
      this.#leyendo = false;
      this.solicitarRender();
      this.emit('iswc-fiscal-document-load', {
        id: this.#modelo.id,
        folio: this.#modelo.folio,
        cufe: this.#modelo.cufe,
        estado: this.#modelo.estado,
        tipo: this.#modelo.tipo,
      });
    }

    /** La fila del documento que se muestra (la que pide `documentId`, o la primera). */
    #elegirDocumento(filas: Fila[]): Fila | null {
      if (!filas.length) return null;
      const pedido = texto(this.documentId);
      if (!pedido) return filas[0] ?? null;
      return filas.find((fila) => texto(fila['id']) === pedido) ?? filas[0] ?? null;
    }

    /** Abre el motor de DER (si la pagina no lo trae, se queda con la propiedad). */
    async #abrirMotor(): Promise<Motor | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(DER_SPECIFIER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTIDAD_DOCUMENTOS] });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }

    /** Trae el componente del QR si la pagina no lo trajo (el QR es una pieza del kit, no una copia). */
    async #traerQr(): Promise<void> {
      if (customElements.get('iswc-qrcode')) return;
      const cargador = (globalThis as { iswcLoader?: Cargador }).iswcLoader;
      if (typeof cargador?.load !== 'function') return;
      try {
        await cargador.load('iswc-qrcode');
      } catch {
        /* sin QR la pagina sigue: solo falta el codigo */
      }
    }
  }

  define(IswcFiscalDocumentView);
})();
