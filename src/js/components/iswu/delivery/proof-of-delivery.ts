// @contexto INDICE.md · src/components/delivery/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import css from 'iswc:css';
import type { ProofEvidence, ProofOfDeliveryEventos, ProofStatus } from './schemas/proof-of-delivery.schemas.js';
import {
  CODIGO_LONGITUD,
  codeIsComplete,
  codeMatches,
  evidenceForDb,
  normalizeCode,
  normalizeEvidence,
} from './utils/proof-of-delivery.js';

/**
 * `<iswc-proof-of-delivery>` — the proof of a delivery: it asks for the four-digit code the client gives, admits a
 * photo as evidence and closes the delivery ONLY when the code matches the expected one.
 *
 * It is a Web Component vanilla with Shadow DOM, built on the reactive mould of the kit (`IswcReactive`): states,
 * focus and typed events.
 *
 * The code is written in `<iswc-pin-input>` and the photo in `<iswc-file-input>` (the two are re-used, not
 * re-implemented). The closed delivery is saved in the browser database (DER engine, by CDN with the pinned SHA).
 *
 *   <iswc-proof-of-delivery order="P-1" code="4821" base="iswc-demo-proof"></iswc-proof-of-delivery>
 *
 * Attributes
 *   order        the delivery (the id of the order that is being delivered).
 *   code         the expected code (four digits): the one the client gives.
 *   base         the browser database where the closed delivery is saved (empty = nothing is saved).
 *   photo        the photo of the evidence (a URL or a data URL): it can also come from the file input.
 *   require-photo  the photo is needed to close the delivery.
 *
 * Properties
 *   order        string — the delivery.
 *   code         string — the expected code.
 *   base         string — the browser database.
 *   photo        string — the photo of the evidence.
 *   requirePhoto boolean — the photo is needed to close the delivery.
 *   verified     boolean — the delivery is closed.
 *   evidence     ProofEvidence | null — the photo that proves the delivery.
 *   status       ProofStatus — how the proof stands.
 *
 * Events
 *   iswc-proof-verified  detail: { order, code, photo } — the code matched and the delivery closed.
 *   iswc-proof-rejected  detail: { order, code } — the code did not match (the delivery stays open).
 *   iswc-proof-photo     detail: { photo, name } — a photo of evidence was attached.
 *
 * CSS parts: base, code, photo, preview, status
 * Custom states: verified (the delivery is closed), rejected (the code did not match),
 *                waiting-photo (the code matched but the photo is missing), saving (it is saving)
 */
(() => {
  registrarTerminos('es', {
    codeLabel: 'Código de entrega',
    codeHint: 'Los cuatro dígitos que da el cliente',
    photoLabel: 'Foto de la evidencia',
    waiting: 'Escribe el código de cuatro dígitos',
    noExpected: 'No hay código esperado para esta entrega',
    mismatch: 'El código no coincide: la entrega sigue abierta',
    needPhoto: 'Falta la foto de la evidencia para cerrar la entrega',
    verified: 'Entrega cerrada: el código coincide',
    alreadyClosed: 'La entrega ya estaba cerrada',
    evidenceOf: (name: string) => `Evidencia: ${name}`,
  });

  /** The DER engine is asked by the alias of the import map (`@der/navegador`): the page resolves it by CDN. */
  const ESPECIFICADOR_DER = '@der/navegador';

  /** The closed deliveries (the same entity the testing page declares). */
  const ENTIDAD_ENTREGAS = {
    plural: 'entrega',
    singular: 'entrega',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        pedidoId: { type: 'string', length: 40 },
        codigo: { type: 'string', length: 20 },
        evidencia: { type: 'string', length: 20000 },
        evidenciaNombre: { type: 'string', length: 120 },
        estado: { type: 'string', length: 20 },
        cerradaEn: { type: 'string', length: 40 },
      },
    },
  };

  /** The minimum of the DER engine that this piece uses (the browser engine). */
  type Motor = {
    abrir(): Promise<void>;
    listar(plural: string): Promise<Record<string, unknown>[]>;
    insertar?(plural: string, datos: Record<string, unknown>): Promise<unknown>;
    actualizar?(plural: string, pk: string, datos: Record<string, unknown>): Promise<unknown>;
  };

  /** A row of the browser database (a row comes as a plain object). */
  type Fila = Record<string, unknown>;

  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = /* html */ `
    <div class="base" part="base">
      <iswc-pin-input class="code" part="code"></iswc-pin-input>
      <iswc-file-input class="photo" part="photo"></iswc-file-input>
      <img class="preview" part="preview" alt="" hidden />
      <p class="status" part="status" role="status" aria-live="polite"></p>
    </div>
  `;

  class IswcProofOfDelivery extends IswcReactive {
    static override tag = 'iswc-proof-of-delivery';
    declare static events: ProofOfDeliveryEventos;
    static override css = css;
    static override deps = ['iswc-pin-input', 'iswc-file-input'];
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
    static override template = TEMPLATE;

    /** The delivery (the id of the order that is being delivered). */
    @prop({ vacio: true }) accessor order = '';

    /** The expected code (the four digits the client gives). */
    @prop({ vacio: true }) accessor code = '';

    /** The browser database where the closed delivery is saved (empty = nothing is saved). */
    @prop({ vacio: true }) accessor base = 'iswc-proof-of-delivery';

    /** The photo of the evidence (a URL or a data URL). */
    @prop({ vacio: true, reflect: false }) accessor photo = '';

    /** The photo is needed to close the delivery. */
    @prop({ type: 'bool', attr: 'require-photo', reflect: false }) accessor requirePhoto = false;

    /** How the proof stands. */
    @state() accessor status: ProofStatus = 'pending';

    /** The code that is written. */
    #codigo = '';

    /** The photo that proves the delivery. */
    #evidence: ProofEvidence | null = null;

    /** The engine of the browser database. */
    #motor: Motor | null = null;

    /** If the piece is saving the closed delivery. */
    #saving = false;

    /** The pin of the code. */
    get #pin(): HTMLElement | null {
      return this.shadowRoot?.querySelector('iswc-pin-input') ?? null;
    }

    /** The field of the photo. */
    get #file(): HTMLElement | null {
      return this.shadowRoot?.querySelector('iswc-file-input') ?? null;
    }

    /** The line of the status. */
    get #status(): HTMLElement | null {
      return this.shadowRoot?.querySelector('.status') ?? null;
    }

    /** The preview of the photo. */
    get #preview(): HTMLImageElement | null {
      return this.shadowRoot?.querySelector('.preview') ?? null;
    }

    override onConnected(): void {
      this.#syncFields();
      this.#listen();
      void this.#leerCierre();
    }

    override actualizado(): void {
      this.estado('verified', this.status === 'verified');
      this.estado('rejected', this.status === 'rejected');
      this.estado('waiting-photo', this.status === 'waiting-photo');
      this.estado('saving', this.#saving);
      this.#syncStatus();
      this.#syncPreview();
    }

    // ---- public API ---------------------------------------------------------

    /** `true` when the delivery is closed (the code matched). */
    get verified(): boolean {
      return this.status === 'verified';
    }

    /** The photo that proves the delivery (a copy). */
    get evidence(): ProofEvidence | null {
      return this.#evidence ? { ...this.#evidence } : null;
    }

    /** The code that is written (a copy of the four digits). */
    get writtenCode(): string {
      return this.#codigo;
    }

    /** Writes the code (the same as typing it in the pin) and checks it. */
    async writeCode(value: string): Promise<void> {
      await this.#evaluar(value);
    }

    /** Attaches the photo of the evidence (the same as choosing it in the file input). */
    async attachPhoto(value: unknown): Promise<void> {
      const evidencia = normalizeEvidence(value);
      this.#evidence = evidencia;
      this.photo = evidencia?.url ?? '';
      this.solicitarRender();
      this.emit('iswc-proof-photo', { photo: evidencia?.url ?? '', name: evidencia?.name ?? '' });
      if (evidencia) await this.#evaluar(this.#codigo);
    }

    // ---- the fields ---------------------------------------------------------

    /** Puts the labels and the limits in the fields (the code of four digits, the photo). */
    #syncFields(): void {
      const pin = this.#pin;
      if (pin) {
        pin.setAttribute('length', String(CODIGO_LONGITUD));
        pin.setAttribute('label', this.t('codeLabel'));
        pin.setAttribute('hint', this.t('codeHint'));
      }
      const file = this.#file;
      if (file) {
        file.setAttribute('label', this.t('photoLabel'));
        file.setAttribute('accept', 'image/*');
      }
    }

    /** Listens to the two fields (the code and the photo). */
    #listen(): void {
      const root = this.shadowRoot;
      if (!root) return;
      root.addEventListener('iswc-pin-change', (event) => {
        const detail = (event as CustomEvent<{ value?: string }>).detail;
        this.#codigo = normalizeCode(detail?.value ?? '');
        if (this.status !== 'verified') this.status = 'pending';
        this.solicitarRender();
      });
      root.addEventListener('iswc-pin-complete', (event) => {
        const detail = (event as CustomEvent<{ value?: string }>).detail;
        void this.#evaluar(detail?.value ?? '');
      });
      root.addEventListener('iswc-change', (event) => {
        const detail = (event as CustomEvent<{ files?: File[] }>).detail;
        const archivo = detail?.files?.[0];
        if (!archivo) return;
        void this.#leerArchivo(archivo);
      });
    }

    /** Reads a chosen file (the photo of the evidence). */
    async #leerArchivo(archivo: File): Promise<void> {
      const url = await this.#leerComoUrl(archivo);
      await this.attachPhoto({ name: archivo.name, type: archivo.type, size: archivo.size, url });
    }

    /** The file as a data URL (so the evidence can be saved and shown). */
    #leerComoUrl(archivo: File): Promise<string> {
      return new Promise((resolve) => {
        try {
          const lector = new FileReader();
          lector.onload = (): void => resolve(String(lector.result ?? ''));
          lector.onerror = (): void => resolve('');
          lector.readAsDataURL(archivo);
        } catch {
          resolve('');
        }
      });
    }

    // ---- the check ----------------------------------------------------------

    /** Checks the code that is written: the delivery closes only when it matches the expected one. */
    async #evaluar(valor: string): Promise<void> {
      const escrito = normalizeCode(valor);
      this.#codigo = escrito;
      const esperado = normalizeCode(this.code);
      if (!esperado) {
        this.status = 'pending';
        this.solicitarRender();
        return;
      }
      if (!codeIsComplete(escrito)) {
        this.status = 'pending';
        this.solicitarRender();
        return;
      }
      if (!codeMatches(escrito, esperado)) {
        this.status = 'rejected';
        this.solicitarRender();
        this.emit('iswc-proof-rejected', { order: this.order, code: escrito });
        return;
      }
      if (this.requirePhoto && !this.#evidence) {
        this.status = 'waiting-photo';
        this.solicitarRender();
        return;
      }
      this.status = 'verified';
      this.solicitarRender();
      await this.#guardar();
      this.emit('iswc-proof-verified', { order: this.order, code: escrito, photo: this.#evidence?.url ?? '' });
    }

    /** The message that is shown (the status of the proof). */
    #mensaje(): string {
      if (this.status === 'verified') return this.t('verified');
      if (this.status === 'rejected') return this.t('mismatch');
      if (this.status === 'waiting-photo') return this.t('needPhoto');
      if (!normalizeCode(this.code)) return this.t('noExpected');
      return this.t('waiting');
    }

    /** Puts the message in the status line. */
    #syncStatus(): void {
      const status = this.#status;
      if (!status) return;
      status.textContent = this.#mensaje();
      status.dataset['status'] = this.status;
    }

    /** Shows the preview of the photo (and says which file it is). */
    #syncPreview(): void {
      const preview = this.#preview;
      if (!preview) return;
      const evidencia = this.#evidence;
      if (!evidencia) {
        preview.hidden = true;
        preview.removeAttribute('src');
        return;
      }
      preview.hidden = false;
      preview.src = evidencia.url;
      preview.alt = this.t('evidenceOf', evidencia.name);
    }

    // ---- the data ------------------------------------------------------------

    /** Reads the closed delivery (the one that is already saved). */
    async #leerCierre(): Promise<void> {
      const motor = await this.#abrirMotor();
      if (!motor) return;
      try {
        const filas = await motor.listar(ENTIDAD_ENTREGAS.plural);
        const id = this.#id();
        const fila = filas.find((candidate) => String(candidate['id'] ?? '') === id);
        if (!fila) return;
        if (String(fila['estado'] ?? '') !== 'cerrada') return;
        this.#evidence = normalizeEvidence({ url: String(fila['evidencia'] ?? ''), name: String(fila['evidenciaNombre'] ?? '') });
        this.status = 'verified';
        this.solicitarRender();
      } catch {
        /* the database could not be read: the piece keeps what it has */
      }
    }

    /** Saves the closed delivery in the browser database. */
    async #guardar(): Promise<void> {
      const motor = await this.#abrirMotor();
      if (!motor) return;
      this.#saving = true;
      this.solicitarRender();
      try {
        const id = this.#id();
        const { evidencia, evidenciaNombre } = evidenceForDb(this.#evidence);
        const datos: Fila = {
          id,
          pedidoId: this.order,
          codigo: this.#codigo,
          evidencia,
          evidenciaNombre,
          estado: 'cerrada',
          cerradaEn: new Date().toISOString(),
        };
        const filas = await motor.listar(ENTIDAD_ENTREGAS.plural);
        const existe = filas.some((fila) => String(fila['id'] ?? '') === id);
        if (existe) await motor.actualizar?.(ENTIDAD_ENTREGAS.plural, id, datos);
        else await motor.insertar?.(ENTIDAD_ENTREGAS.plural, datos);
      } catch {
        /* the delivery could not be saved: the event still says that the code matched */
      } finally {
        this.#saving = false;
        this.solicitarRender();
      }
    }

    /** The id of the closed delivery (the one of the order). */
    #id(): string {
      return this.order || 'entrega';
    }

    /** Opens the DER engine (if the page does not bring it, the piece keeps working without the database). */
    async #abrirMotor(): Promise<Motor | null> {
      if (this.#motor) return this.#motor;
      if (!this.base) return null;
      try {
        const mod = (await import(ESPECIFICADOR_DER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTIDAD_ENTREGAS] });
        await motor.abrir();
        this.#motor = motor;
        return motor;
      } catch {
        return null;
      }
    }
  }

  define(IswcProofOfDelivery);
})();
