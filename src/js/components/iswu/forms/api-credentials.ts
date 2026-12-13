// @contexto INDICE.md · src/components/forms/api-credentials.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcFormChrome } from '@jeff-aporta/iswc-base/core/iswc-form-chrome.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import type { Validez } from '@jeff-aporta/iswc-base/core/schemas/iswc-form-control.schemas.ts';
import css from 'iswc:css';
import './input.js';
import '../actions/button.js';
import '../actions/copy-button.js';
import { colaMascarada, puedeGuardar } from './utils/credentials.js';
import type { ApiCredentialsEventos } from './schemas/api-credentials.schemas.js';

/**
 * <iswc-api-credentials> — La credencial (clave de API) de una integración.
 *
 * La guarda, la enmascara y avisa si la copia falla.
 *
 * El campo de dentro es <iswc-input> (la base de <iswc-masked-input>): la etiqueta, la ayuda, el error,
 * las variantes y el foco vienen de ahí. La máscara NO es la de <iswc-masked-input>: aquella aplica un
 * patrón y descarta todo lo que no es alfanumérico, y una credencial real trae guiones y signos (=, _),
 * que se perderían. Aquí la credencial se enmascara con el campo de contraseña (type="password") y el
 * botón de ver la enseña.
 *
 * Atributos
 *   integration      id de la integración (la fila donde se guarda la credencial)
 *   value            la credencial (no se refleja al atributo: el secreto no va al DOM)
 *   reveal           la credencial se ve en claro (por defecto va enmascarada)
 *   autoload         al conectar, carga la credencial guardada de la integración (default true)
 *   base             nombre de la base de datos del navegador (default 'iswc-api-credentials')
 *   label, hint, error, error-text, placeholder, variant, label-placement, full-width, clearable,
 *   disabled, readonly, required, name   (los del campo)
 *
 * Slots
 *   label, hint      (los del campo de dentro)
 *
 * Events (bubbles + composed)
 *   iswc-credential-save    { integration, actualizado }
 *   iswc-credential-copy    { ok }
 *   iswc-credential-error   { message }
 *   iswc-credential-input   { length }
 *   iswc-credential-change  { length }
 *
 * Custom states: empty, saved, revealed, copy-error, loading
 * CSS Parts: field, actions, copy, reveal, save, warning
 * Tokens: --iswc-field-width
 */
(() => {
  registrarTerminos('es', {
    guardarCredencial: 'Guardar la credencial',
    verCredencial: 'Ver la credencial',
    ocultarCredencial: 'Ocultar la credencial',
    copiarCredencial: 'Copiar la credencial',
    credencialCopiada: 'Credencial copiada',
    credencialCopiaFallida: 'No se pudo copiar la credencial',
    credencialGuardada: 'Credencial guardada',
    credencialFalloGuardado: 'No se pudo guardar la credencial',
    credencialFalta: 'Escribe la credencial de la integración',
  });

  /** El motor de DER se pide por el alias del import map (`@der/navegador`): la pagina lo resuelve por CDN. */
  const ESPECIFICADOR_DER = '@der/navegador';

  /** La entidad de las credenciales (la misma que siembra la pagina de prueba). */
  const ENTIDAD_CREDENCIALES = {
    plural: 'credenciales',
    singular: 'credencial',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 80 },
        integracion: { type: 'string', length: 80 },
        valor: { type: 'string', length: 200 },
        actualizado: { type: 'string', length: 40 },
      },
    },
  };

  /** Lo minimo del motor de DER que usa esta pieza (el motor de navegador). */
  type Motor = {
    abrir(): Promise<void>;
    obtener(plural: string, pk: string): Promise<Record<string, unknown> | null>;
    insertar(plural: string, fila: Record<string, unknown>): Promise<Record<string, unknown>>;
    actualizar(plural: string, pk: string, cambios: Record<string, unknown>): Promise<Record<string, unknown> | null>;
  };

  /** Los atributos que el campo de dentro ya sabe resolver: se le pasan tal cual. */
  const REENVIADOS: string[] = [
    'label', 'hint', 'error-text', 'error', 'placeholder', 'variant', 'label-placement',
    'full-width', 'clearable', 'disabled', 'readonly', 'required', 'autocomplete',
  ];

  /** Los que mira el componente ademas de los del campo (los @prop ya se observan solos). */
  const OBSERVADOS: string[] = ['placeholder', 'variant', 'label-placement', 'full-width', 'clearable', 'autocomplete'];

  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = /* html */ `
    <div class="fila" part="row">
      <iswc-input id="campo" class="field" part="field"></iswc-input>
      <div class="acciones" part="actions">
        <iswc-copy-button id="copiar" class="copiar" part="copy" tooltip="none"></iswc-copy-button>
        <iswc-button id="ver" class="ver" part="reveal" variant="ghost">
          <iswc-icon slot="start" icon="mdi:eye"></iswc-icon>
        </iswc-button>
        <iswc-button id="guardar" class="guardar" part="save" variant="soft"></iswc-button>
      </div>
    </div>
    <p id="aviso" class="aviso" part="warning" role="status" aria-live="polite" hidden></p>
  `;

  class IswcApiCredentials extends IswcFormChrome {
    static override tag = 'iswc-api-credentials';
    declare static events: ApiCredentialsEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
    static override observed = OBSERVADOS;
    static override deps = ['iswc-input', 'iswc-button', 'iswc-copy-button', 'iswc-icon'];

    /** El campo de dentro (el <iswc-input> que pinta la etiqueta, la ayuda y el error). */
    #campo!: HTMLElement & { value: string };

    /** El boton de copiar (del <iswc-copy-button>). */
    #copiar!: HTMLElement;

    /** El boton de ver (muestra la credencial en claro). */
    #ver!: HTMLElement;

    /** El boton de guardar. */
    #guardar!: HTMLElement;

    /** La linea de aviso (copia fallida, guardado o error). */
    #aviso!: HTMLElement;

    /** El motor de la base de datos del navegador (se abre la primera vez que hace falta). */
    #motor: Motor | null = null;

    constructor() {
      super();
      const shadow = this.shadowRoot!;
      shadow.appendChild(TEMPLATE.content.cloneNode(true));
      this.#campo = shadow.querySelector('#campo') as HTMLElement & { value: string };
      this.#copiar = shadow.querySelector('#copiar') as HTMLElement;
      this.#ver = shadow.querySelector('#ver') as HTMLElement;
      this.#guardar = shadow.querySelector('#guardar') as HTMLElement;
      this.#aviso = shadow.querySelector('#aviso') as HTMLElement;
      // Los eventos del campo interno se atienden aqui y no salen hacia fuera (la credencial no viaja en un evento).
      this.#campo.addEventListener('iswc-input', (e: Event) => {
        e.stopPropagation();
        this.#alEscribir();
      });
      this.#campo.addEventListener('iswc-change', (e: Event) => {
        e.stopPropagation();
        this.#alConfirmar();
      });
      // La copia: el boton de copiar avisa del exito y del fallo (el aviso lo pone esta pieza).
      this.#copiar.addEventListener('iswc-copy', (e: Event) => {
        e.stopPropagation();
        this.#copiado();
      });
      this.#copiar.addEventListener('iswc-error', (e: Event) => {
        e.stopPropagation();
        this.#copiaFallida();
      });
      this.#ver.addEventListener('click', (e: Event) => {
        e.stopPropagation();
        this.#alternarVisibilidad();
      });
      this.#guardar.addEventListener('click', (e: Event) => {
        e.stopPropagation();
        void this.#guardarCredencial();
      });
    }

    // ---- ciclo de vida ----------------------------------------------------

    override onConnected(): void {
      // El `part` y el `exportparts` del campo se escriben al conectar, NO en el constructor: un elemento
      // creado por script no puede traer atributos cuando su constructor termina.
      this.#campo.setAttribute('part', 'field');
      this.#campo.setAttribute('exportparts', 'form-control, label, base, input, prefix, suffix, hint, error-text');
      for (const name of REENVIADOS) this.#reenviar(name);
      this.#campo.setAttribute('autocomplete', this.getAttribute('autocomplete') ?? 'off');
      this.#campo.setAttribute('spellcheck', 'false');
      // El boton de copiar toma la credencial del campo de dentro (su valor real, no el enmascarado).
      this.#copiar.setAttribute('from', 'campo.value');
      this.#textos();
      this.#pintar();
      this.sincronizarFormulario();
      const propia = this.getAttribute('value');
      if (!propia && this.autoload && this.integration) void this.#cargar();
    }

    override onAttributeChanged(name: string, oldVal: string | null, newVal: string | null): void {
      if (oldVal === newVal) return;
      if (REENVIADOS.includes(name)) this.#reenviar(name);
    }

    /** Tras cada pintado: si cambio el idioma, los textos se vuelven a poner. */
    override actualizado(): void {
      if (this.mounted) this.#textos();
    }

    // ---- propiedades ------------------------------------------------------

    /** La integracion a la que pertenece la credencial. */
    @prop({ vacio: true }) accessor integration: string = '';

    /** El nombre de la base de datos del navegador donde se guarda la credencial. */
    @prop({ vacio: true }) accessor base: string = 'iswc-api-credentials';

    /** Al conectar, carga la credencial guardada de la integracion. */
    @prop({ type: 'bool' }) accessor autoload: boolean = true;

    /** La credencial se ve en claro (por defecto va enmascarada: el campo va como contrasena). */
    @prop({ type: 'bool' }) accessor reveal: boolean = false;

    /** La credencial (no se refleja al atributo: el secreto no se escribe en el DOM). */
    @prop({ attr: 'value', reflect: false, vacio: true }) accessor value: string = '';

    // ---- API publica ------------------------------------------------------

    /** Lo que el campo entrega al `<form>`: la credencial (o `null` si esta vacia). */
    override valorFormulario(): string | null {
      return this.value || null;
    }

    /** Sin credencial no es valido si es obligatoria. */
    override validar(): Validez {
      const [flags, mensaje] = super.validar();
      if (Object.keys(flags).length) return [flags, mensaje];
      if (this.required && !this.value) return [{ valueMissing: true }, this.t('campoObligatorio')];
      return [flags, mensaje];
    }

    /** Restaura la credencial inicial (el atributo `value`): lo llama `formResetCallback`. */
    override restablecer(): void {
      this.value = this.defaultValue;
      this.#pintar();
    }

    override focus(options?: FocusOptions): void {
      this.#campo.focus(options);
    }

    override blur(): void {
      this.#campo.blur();
    }

    // ---- privados ---------------------------------------------------------

    /** El motor de la base de datos del navegador (se abre la primera vez). */
    async #abrirMotor(): Promise<Motor | null> {
      if (this.#motor) return this.#motor;
      try {
        const mod = (await import(ESPECIFICADOR_DER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
        if (!mod.crearMotorNavegador) return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTIDAD_CREDENCIALES] });
        await motor.abrir();
        this.#motor = motor;
        return motor;
      } catch {
        return null;
      }
    }

    /** Carga la credencial guardada de la integracion. */
    async #cargar(): Promise<void> {
      const integracion = this.integration;
      if (!integracion) return;
      this.estado('loading', true);
      const motor = await this.#abrirMotor();
      if (!motor) {
        this.estado('loading', false);
        return;
      }
      try {
        const fila = await motor.obtener(ENTIDAD_CREDENCIALES.plural, integracion);
        const valor = fila?.valor;
        // Si la persona ya escribio su credencial mientras se cargaba, la suya manda.
        if (this.value) return;
        if (typeof valor === 'string' && valor) {
          this.value = valor;
          this.estado('saved', true);
          this.#pintar();
          this.sincronizarFormulario();
        }
      } catch {
        // Sin base de datos disponible: el campo se queda con lo que traia.
      }
      this.estado('loading', false);
    }

    /** Guarda la credencial de la integracion en la base de datos del navegador. */
    async #guardarCredencial(): Promise<void> {
      const integracion = this.integration;
      const credencial = this.value;
      if (!puedeGuardar(credencial, integracion)) {
        this.#avisoError(this.t('credencialFalta'));
        return;
      }
      const motor = await this.#abrirMotor();
      if (!motor) {
        this.#avisoError(this.t('credencialFalloGuardado'));
        this.emit('iswc-credential-error', { message: this.t('credencialFalloGuardado') });
        return;
      }
      const actualizado = new Date().toISOString();
      try {
        const existente = await motor.obtener(ENTIDAD_CREDENCIALES.plural, integracion);
        if (existente) {
          await motor.actualizar(ENTIDAD_CREDENCIALES.plural, integracion, { valor: credencial, actualizado });
        } else {
          await motor.insertar(ENTIDAD_CREDENCIALES.plural, {
            id: integracion,
            integracion,
            valor: credencial,
            actualizado,
          });
        }
        this.estado('saved', true);
        this.#avisoOk(this.t('credencialGuardada'));
        this.emit('iswc-credential-save', { integration: integracion, actualizado });
      } catch {
        this.#avisoError(this.t('credencialFalloGuardado'));
        this.emit('iswc-credential-error', { message: this.t('credencialFalloGuardado') });
      }
    }

    /** Lo que se escribe: la credencial cambia y deja de estar guardada. */
    #alEscribir(): void {
      const valor = this.#campo.value;
      if (valor !== this.value) {
        this.value = valor;
        this.estado('saved', false);
      }
      this.#pintar();
      this.emit('iswc-credential-input', { length: this.value.length });
    }

    /** Al confirmar (blur): la credencial queda fija. */
    #alConfirmar(): void {
      this.interactuado = true;
      this.#pintar();
      this.emit('iswc-credential-change', { length: this.value.length });
    }

    /** La copia salio bien. */
    #copiado(): void {
      this.estado('copy-error', false);
      this.#limpiarAviso();
      this.emit('iswc-credential-copy', { ok: true });
    }

    /** La copia fallo: se avisa (el aviso queda a la vista y el estado lo marca). */
    #copiaFallida(): void {
      this.estado('copy-error', true);
      const mensaje = this.t('credencialCopiaFallida');
      this.#avisoError(mensaje);
      this.emit('iswc-credential-copy', { ok: false });
      this.emit('iswc-credential-error', { message: mensaje });
    }

    /** Muestra la credencial en claro o la vuelve a enmascarar. */
    #alternarVisibilidad(): void {
      this.reveal = !this.reveal;
      this.#pintar();
      this.#textos();
    }

    /** La credencial cambio: se repinta el campo. */
    @watch('value')
    onCredencialChanged(): void {
      if (this.mounted) this.#pintar();
    }

    /** El enmascarado cambio: se repinta el campo. */
    @watch('reveal')
    onEnmascaradoChanged(): void {
      if (this.mounted) {
        this.#pintar();
        this.#textos();
      }
    }

    /** La integracion cambio: se repinta el campo (los botones dependen de ella). */
    @watch('integration')
    onIntegracionChanged(): void {
      if (this.mounted) this.#pintar();
    }

    /** Pinta el campo con la credencial y deja los botones como deben estar. */
    #pintar(): void {
      const credencial = this.value;
      if (this.#campo.value !== credencial) this.#campo.value = credencial;
      this.#campo.setAttribute('type', this.reveal ? 'text' : 'password');
      this.#campo.setAttribute('suffix', this.#cola());
      this.estado('empty', credencial === '');
      this.estado('revealed', this.reveal);
      this.#guardar.toggleAttribute('disabled', !puedeGuardar(credencial, this.integration));
      this.#copiar.toggleAttribute('disabled', !credencial);
      this.sincronizarFormulario();
    }

    /** Los ultimos caracteres de la credencial (para reconocerla sin verla). */
    #cola(): string {
      return colaMascarada(this.value, this.reveal);
    }

    /** Los textos de la pieza (se vuelven a pintar cuando cambia el idioma). */
    #textos(): void {
      this.#ver.setAttribute('aria-label', this.reveal ? this.t('ocultarCredencial') : this.t('verCredencial'));
      this.#ver.setAttribute('aria-pressed', String(this.reveal));
      const icono = this.#ver.querySelector('iswc-icon');
      icono?.setAttribute('icon', this.reveal ? 'mdi:eye-off-outline' : 'mdi:eye');
      this.#guardar.textContent = this.t('guardarCredencial');
      this.#copiar.setAttribute('copy-label', this.t('copiarCredencial'));
      this.#copiar.setAttribute('success-label', this.t('credencialCopiada'));
      this.#copiar.setAttribute('error-label', this.t('credencialCopiaFallida'));
    }

    /** Pone un aviso de error en la linea de abajo. */
    #avisoError(mensaje: string): void {
      this.#aviso.textContent = mensaje;
      this.#aviso.hidden = false;
      this.#aviso.setAttribute('data-tipo', 'error');
    }

    /** Pone un aviso de que la operacion salio bien. */
    #avisoOk(mensaje: string): void {
      this.#aviso.textContent = mensaje;
      this.#aviso.hidden = false;
      this.#aviso.setAttribute('data-tipo', 'ok');
    }

    /** Quita el aviso. */
    #limpiarAviso(): void {
      this.#aviso.textContent = '';
      this.#aviso.hidden = true;
      this.#aviso.removeAttribute('data-tipo');
    }

    /** Pasa un atributo al campo de dentro. */
    #reenviar(name: string): void {
      const valor = this.getAttribute(name);
      if (valor == null) {
        this.#campo.removeAttribute(name);
        return;
      }
      if (name === 'error' && valor === 'false') {
        this.#campo.removeAttribute(name);
        return;
      }
      this.#campo.setAttribute(name, valor);
    }
  }

  define(IswcApiCredentials);
})();
