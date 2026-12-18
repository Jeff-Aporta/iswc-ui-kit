// @contexto INDICE.md · src/components/delivery/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import css from 'iswc:css';
import { type ProofEvidence, type ProofOfDeliveryEvents, type ProofStatus } from './schemas.ts';
import {
  CODE_LENGTH,
  codeIsComplete,
  codeMatches,
  evidenceForDb,
  normalizeCode,
  normalizeEvidence,
} from './utils/proof-of-delivery.js';

/**
 * `<iswc-proof-of-delivery>` — la prueba de una entrega: pide el código de cuatro dígitos que da el cliente,
 * admite una foto como evidencia y cierra la entrega SOLO cuando el código coincide con el esperado.
 *
 * Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`):
 * estados, foco y eventos tipados.
 *
 * El código se escribe en `<iswc-pin-input>` y la foto en `<iswc-file-input>` (los dos se reutilizan, no se
 * reimplementan). La entrega cerrada se guarda en la base de datos del navegador (motor DER, por CDN con el
 * SHA fijado).
 *
 *   <iswc-proof-of-delivery order="P-1" code="4821" base="iswc-demo-proof"></iswc-proof-of-delivery>
 *
 * Atributos
 *   order        la entrega (el id del pedido que se está entregando).
 *   code         el código esperado (cuatro dígitos): el que da el cliente.
 *   base         la base de datos del navegador donde se guarda la entrega cerrada (vacío = no se guarda nada).
 *   photo        la foto de la evidencia (una URL o una data URL): también puede venir del campo de archivo.
 *   require-photo  la foto hace falta para cerrar la entrega.
 *
 * Propiedades
 *   order        string — la entrega.
 *   code         string — el código esperado.
 *   base         string — la base de datos del navegador.
 *   photo        string — la foto de la evidencia.
 *   requirePhoto boolean — la foto hace falta para cerrar la entrega.
 *   verified     boolean — la entrega está cerrada.
 *   evidence     ProofEvidence | null — la foto que prueba la entrega.
 *   status       ProofStatus — cómo está la prueba.
 *
 * Eventos
 *   iswc-proof-verified  detail: { order, code, photo } — el código coincidió y la entrega se cerró.
 *   iswc-proof-rejected  detail: { order, code } — el código no coincidió (la entrega sigue abierta).
 *   iswc-proof-photo     detail: { photo, name } — se adjuntó una foto de evidencia.
 *
 * CSS parts: base, code, photo, preview, status
 * Custom states: verified (la entrega está cerrada), rejected (el código no coincidió),
 *                waiting-photo (el código coincidió pero falta la foto), saving (está guardando)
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

  /** Al motor de DER se le pide por el alias del import map (`@der/navegador`): la página lo resuelve por CDN. */
  const SPECIFIER_DER = '@der/navegador';

  /** Las entregas cerradas (la misma entidad que declara la página de prueba). */
  const ENTITY_DELIVERIES = {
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

  /** El mínimo del motor de DER que usa esta pieza (el motor del navegador). */
type Engine = { abrir(): Promise<void>; listar(plural: string): Promise<Record<string, unknown>[]>; insertar?(plural: string, datos: Record<string, unknown>): Promise<unknown>; actualizar?(plural: string, pk: string, datos: Record<string, unknown>): Promise<unknown>; };

  /** Una fila de la base de datos del navegador (una fila llega como objeto plano). */
  type Row = Record<string, unknown>;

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
    declare static events: ProofOfDeliveryEvents;
    static override css = css;
    static override deps = ['iswc-pin-input', 'iswc-file-input'];
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
    static override template = TEMPLATE;

    /** La entrega (el id del pedido que se está entregando). */
    @prop({ vacio: true }) accessor order = '';

    /** El código esperado (los cuatro dígitos que da el cliente). */
    @prop({ vacio: true }) accessor code = '';

    /** La base de datos del navegador donde se guarda la entrega cerrada (vacío = no se guarda nada). */
    @prop({ vacio: true }) accessor base = 'iswc-proof-of-delivery';

    /** La foto de la evidencia (una URL o una data URL). */
    @prop({ vacio: true, reflect: false }) accessor photo = '';

    /** La foto hace falta para cerrar la entrega. */
    @prop({ type: 'bool', attr: 'require-photo', reflect: false }) accessor requirePhoto = false;

    /** Cómo está la prueba. */
    @state() accessor status: ProofStatus = 'pending';

    /** El código que está escrito. */
    #codigo = '';

    /** La foto que prueba la entrega. */
    #evidence: ProofEvidence | null = null;

    /** El motor de la base de datos del navegador. */
    #motor: Engine | null = null;

    /** Si la pieza está guardando la entrega cerrada. */
    #saving = false;

    /** El pin del código. */
    get #pin(): HTMLElement | null {
      return this.shadowRoot?.querySelector('iswc-pin-input') ?? null;
    }

    /** El campo de la foto. */
    get #file(): HTMLElement | null {
      return this.shadowRoot?.querySelector('iswc-file-input') ?? null;
    }

    /** La línea del estado. */
    get #status(): HTMLElement | null {
      return this.shadowRoot?.querySelector('.status') ?? null;
    }

    /** La vista previa de la foto. */
    get #preview(): HTMLImageElement | null {
      return this.shadowRoot?.querySelector('.preview') ?? null;
    }

    override onConnected(): void {
      this.#syncFields();
      this.#listen();
      void this.#readClose();
    }

    override actualizado(): void {
      this.estado('verified', this.status === 'verified');
      this.estado('rejected', this.status === 'rejected');
      this.estado('waiting-photo', this.status === 'waiting-photo');
      this.estado('saving', this.#saving);
      this.#syncStatus();
      this.#syncPreview();
    }

    // ---- API pública -------------------------------------------------------

    /** `true` cuando la entrega está cerrada (el código coincidió). */
    get verified(): boolean {
      return this.status === 'verified';
    }

    /** La foto que prueba la entrega (una copia). */
    get evidence(): ProofEvidence | null {
      return this.#evidence ? { ...this.#evidence } : null;
    }

    /** El código que está escrito (una copia de los cuatro dígitos). */
    get writtenCode(): string {
      return this.#codigo;
    }

    /** Escribe el código (lo mismo que teclearlo en el pin) y lo comprueba. */
    async writeCode(value: string): Promise<void> {
      await this.#evaluar(value);
    }

    /** Adjunta la foto de la evidencia (lo mismo que elegirla en el campo de archivo). */
    async attachPhoto(value: unknown): Promise<void> {
      const evidencia = normalizeEvidence(value);
      this.#evidence = evidencia;
      this.photo = evidencia?.url ?? '';
      this.solicitarRender();
      this.emit('iswc-proof-photo', { photo: evidencia?.url ?? '', name: evidencia?.name ?? '' });
      if (evidencia) await this.#evaluar(this.#codigo);
    }

    // ---- los campos ---------------------------------------------------------

    /** Pone las etiquetas y los límites en los campos (el código de cuatro dígitos, la foto). */
    #syncFields(): void {
      const pin = this.#pin;
      if (pin) {
        pin.setAttribute('length', String(CODE_LENGTH));
        pin.setAttribute('label', this.t('codeLabel'));
        pin.setAttribute('hint', this.t('codeHint'));
      }
      const file = this.#file;
      if (file) {
        file.setAttribute('label', this.t('photoLabel'));
        file.setAttribute('accept', 'image/*');
      }
    }

    /** Escucha los dos campos (el código y la foto). */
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

    /** Lee un archivo elegido (la foto de la evidencia). */
    async #leerArchivo(archivo: File): Promise<void> {
      const url = await this.#leerComoUrl(archivo);
      await this.attachPhoto({ name: archivo.name, type: archivo.type, size: archivo.size, url });
    }

    /** El archivo como data URL (para que la evidencia se pueda guardar y mostrar). */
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

    // ---- la comprobación ------------------------------------------------------

    /** Comprueba el código que está escrito: la entrega se cierra solo cuando coincide con el esperado. */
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

    /** El mensaje que se muestra (el estado de la prueba). */
    #mensaje(): string {
      if (this.status === 'verified') return this.t('verified');
      if (this.status === 'rejected') return this.t('mismatch');
      if (this.status === 'waiting-photo') return this.t('needPhoto');
      if (!normalizeCode(this.code)) return this.t('noExpected');
      return this.t('waiting');
    }

    /** Pone el mensaje en la línea del estado. */
    #syncStatus(): void {
      const status = this.#status;
      if (!status) return;
      status.textContent = this.#mensaje();
      status.dataset['status'] = this.status;
    }

    /** Muestra la vista previa de la foto (y dice qué archivo es). */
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

    // ---- los datos ------------------------------------------------------------

    /** Lee la entrega cerrada (la que ya está guardada). */
    async #readClose(): Promise<void> {
      const motor = await this.#abrirMotor();
      if (!motor) return;
      try {
        const filas = await motor.listar(ENTITY_DELIVERIES.plural);
        const id = this.#id();
        const fila = filas.find((candidate) => String(candidate['id'] ?? '') === id);
        if (!fila) return;
        if (String(fila['estado'] ?? '') !== 'cerrada') return;
        this.#evidence = normalizeEvidence({ url: String(fila['evidencia'] ?? ''), name: String(fila['evidenciaNombre'] ?? '') });
        this.status = 'verified';
        this.solicitarRender();
      } catch {
        /* la base de datos no se pudo leer: la pieza se queda con lo que hay */
      }
    }

    /** Guarda la entrega cerrada en la base de datos del navegador. */
    async #guardar(): Promise<void> {
      const motor = await this.#abrirMotor();
      if (!motor) return;
      this.#saving = true;
      this.solicitarRender();
      try {
        const id = this.#id();
        const { evidencia, evidenciaNombre } = evidenceForDb(this.#evidence);
        const datos: Row = {
          id,
          pedidoId: this.order,
          codigo: this.#codigo,
          evidencia,
          evidenciaNombre,
          estado: 'cerrada',
          cerradaEn: new Date().toISOString(),
        };
        const filas = await motor.listar(ENTITY_DELIVERIES.plural);
        const existe = filas.some((fila) => String(fila['id'] ?? '') === id);
        if (existe) await motor.actualizar?.(ENTITY_DELIVERIES.plural, id, datos);
        else await motor.insertar?.(ENTITY_DELIVERIES.plural, datos);
      } catch {
        /* la entrega no se pudo guardar: el evento sigue diciendo que el código coincidió */
      } finally {
        this.#saving = false;
        this.solicitarRender();
      }
    }

    /** El id de la entrega cerrada (el del pedido). */
    #id(): string {
      return this.order || 'entrega';
    }

    /** Abre el motor de DER (si la página no lo trae, la pieza sigue funcionando sin la base de datos). */
    async #abrirMotor(): Promise<Engine | null> {
      if (this.#motor) return this.#motor;
      if (!this.base) return null;
      try {
        const mod = (await import(SPECIFIER_DER)) as { crearMotorNavegador?: (opciones: unknown) => Engine };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTITY_DELIVERIES] });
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
