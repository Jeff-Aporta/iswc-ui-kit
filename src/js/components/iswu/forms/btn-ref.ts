// @contexto INDICE.md · src/components/forms/btn-ref.md
import { emit, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcFormChrome } from '@jeff-aporta/iswc-base/core/iswc-form-chrome.min.mjs';
import { createPopupDismiss, placementHaciaCentro } from '@jeff-aporta/iswc-base/core/position.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { prop } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { type Validez } from '@jeff-aporta/iswc-base/core/schemas.ts';
import css from 'iswc:css';
import type {
  BtnRefEsquema,
  BtnRefEventos,
  BtnRefMotor,
  BtnRefRegistro,
} from './schemas.ts';

/**
 * <iswc-btn-ref> — campo de referencia con modo `picker`.
 *
 * Un input con busqueda: al escribir, el componente busca en la entidad DER del navegador
 * (IndexedDB) y muestra los resultados; al elegir uno, el campo guarda la clave y emite
 * `iswc-btn-ref-pick` con la fila elegida. Con `allow-create` ofrece ademas el ALTA RAPIDA
 * (crea la fila con el texto tecleado y la elige). NO depende del CRUD: la fuente de datos es
 * el motor DER de navegador (`motor` o `esquema`).
 *
 * Atributos: label, hint, error, error-text, name, value, placeholder, required, readonly,
 *            entity (plural DER), base (namespace DER), pk (columna pk), columns (etiqueta),
 *            search (columnas buscadas), create-column (columna del alta rapida), allow-create
 * Propiedades: esquema (entidad DER), motor (motor DER ya abierto), onSelectedRecord, onChange,
 *            onTypingEnd, handleInput
 * Eventos: iswc-btn-ref-pick, iswc-btn-ref-create, iswc-selected-record, iswc-change,
 *          iswc-input, iswc-typing-end
 *
 * Metodos: focus(), open(), close()
 * CSS Parts: ::part(form-control) ::part(label) ::part(base) ::part(input) ::part(trigger)
 *            ::part(hint) ::part(error-text) ::part(dialog) ::part(listbox) ::part(option)
 *            ::part(create)
 */

(() => {
  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = /* html */ `
    <div part="form-control" class="form-control">
      <label part="label" class="label" for="input" hidden></label>
      <div part="base" class="base">
        <input part="input" class="input" id="input" type="text" role="combobox"
          autocomplete="off" aria-autocomplete="list" aria-expanded="false"
          aria-haspopup="listbox" aria-controls="listbox" />
        <iswc-button
          type="button"
          part="trigger"
          class="trigger"
          variant="text"
          color="text"
          tabindex="-1"
        >
          <iswc-icon icon="mdi:chevron-down" aria-hidden="true"></iswc-icon>
        </iswc-button>
      </div>
      <div part="hint" class="hint" id="hint" hidden></div>
      <div part="error-text" class="error-text" id="error" hidden></div>
    </div>
    <dialog part="dialog" class="popup" tabindex="-1">
      <div part="listbox" class="listbox" id="listbox" role="listbox"></div>
    </dialog>
  `;

  // Los textos de la interfaz salen de `t()`: los declara `registrarTerminos`.
  registrarTerminos('es', {
    abrir: 'Abrir',
    buscar: 'Buscar',
    sinResultados: 'Sin resultados',
    sinFuente: 'El campo no tiene fuente de datos: pasa `esquema` o `motor`.',
    errorBusqueda: 'No se pudo buscar.',
    crear: 'Crear',
    seleccionarValor: 'Seleccione un valor',
  });

  const OBSERVED = [
    'value', 'placeholder', 'entity', 'base', 'pk', 'columns', 'search', 'create-column',
  ];

  /** Un id por instancia (el `aria-controls` del input apunta a su listbox). */
  let contador = 0;

  class IswcBtnRef extends IswcFormChrome {
    static override tag = 'iswc-btn-ref';
    declare static events: BtnRefEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
    static override deps = ['iswc-icon', 'iswc-button'];
    static override observed = OBSERVED;

    #input!: HTMLInputElement;
    #dialog!: HTMLDialogElement;
    #listbox!: HTMLElement;
    #base!: HTMLElement;
    #labelEl!: HTMLElement;
    #hintEl!: HTMLElement;
    #errorEl!: HTMLElement;
    #trigger!: HTMLElement;
    #uid = `br-${++contador}`;
    /** Capa en la pila de core/position.ts mientras el picker esta abierto. */
    #capa = createPopupDismiss(this, {});
    #resultados: BtnRefRegistro[] = [];
    #activeIndex = -1;
    #query = '';
    #buscando = false;
    /** El turno de la ultima busqueda pedida. */
    #turno = 0;
    #error = '';
    #timer = 0;
    #creando = false;
    #resuelto = '';
    #ignoreFocusOpen = false;
    #wasOpen = false;

    /** La entidad DER (para crear el motor si no le pasan uno listo). */
    esquema: BtnRefEsquema | null = null;
    /** El motor DER de navegador ya abierto (tiene prioridad sobre `esquema`). */
    motor: BtnRefMotor | null = null;
    /** Callbacks heredados del componente anterior (no dependen del CRUD). */
    onSelectedRecord: (record: BtnRefRegistro) => void = () => {};
    onChange: () => void = () => {};
    onTypingEnd: () => void = () => {};
    handleInput: () => void = () => {};

    constructor() {
      super();
      const shadow = this.shadowRoot!;
      shadow.appendChild(TEMPLATE.content.cloneNode(true));

      this.#input = shadow.querySelector<HTMLInputElement>('.input')!;
      this.#dialog = shadow.querySelector<HTMLDialogElement>('.popup')!;
      this.#listbox = shadow.querySelector<HTMLElement>('.listbox')!;
      this.#base = shadow.querySelector<HTMLElement>('.base')!;
      this.#labelEl = shadow.querySelector<HTMLElement>('.label')!;
      this.#hintEl = shadow.querySelector<HTMLElement>('.hint')!;
      this.#errorEl = shadow.querySelector<HTMLElement>('.error-text')!;
      this.#trigger = shadow.querySelector<HTMLElement>('.trigger')!;

      this.#input.id = `${this.#uid}-input`;
      this.#input.setAttribute('aria-controls', `${this.#uid}-listbox`);
      this.#listbox.id = `${this.#uid}-listbox`;
      this.#labelEl.setAttribute('for', `${this.#uid}-input`);

      this.#input.addEventListener('input', this.#onInput);
      this.#input.addEventListener('keydown', this.#onKeydown);
      this.#input.addEventListener('focus', this.#onInputFocus);
      this.#trigger.addEventListener('click', this.#onTrigger);
      this.#listbox.addEventListener('mousedown', this.#onListMouseDown as EventListener);
      this.#dialog.addEventListener('cancel', this.#onDialogCancel);
      this.#dialog.addEventListener('keydown', this.#onKeydown);
      addEventListener('resize', this.#onReposition, { passive: true });
      addEventListener('scroll', this.#onReposition, true);
    }

    /** Textos internos en el idioma heredado (repinta al cambiar `lang`). */
    override actualizado(): void {
      super.actualizado();
      this.#trigger.setAttribute('aria-label', this.t('abrir'));
    }

    override onConnected(): void {
      this.#leerEsquema();
      this.#syncMeta();
      this.#syncOpen();
      this.sincronizarFormulario();
      void this.#resolverEtiqueta();
    }

    /** La entidad puede venir como prop (`esquema`) o como un `<script type="application/json">` hijo. */
    #leerEsquema(): void {
      if (this.esquema) return;
      const script = [...this.children].find((c) => c.tagName === 'SCRIPT' && /json/i.test((c as HTMLScriptElement).type || ''));
      if (!script) return;
      try {
        this.esquema = JSON.parse(script.textContent ?? '') as BtnRefEsquema;
      } catch {
        this.esquema = null;
      }
    }

    override onDisconnected(): void {
      removeEventListener('resize', this.#onReposition);
      removeEventListener('scroll', this.#onReposition, true);
      clearTimeout(this.#timer);
      if (this.#dialog.open) this.#dialog.close();
      this.#capa.detach();
    }

    override attributeChangedCallback(name: string, oldVal: string | null, newVal: string | null): void {
      super.attributeChangedCallback(name, oldVal, newVal);
      if (!this.mounted || oldVal === newVal) return;
      if (name === 'open') this.#syncOpen();
      else if (name === 'value') {
        this.sincronizarFormulario();
        void this.#resolverEtiqueta();
      } else if (name === 'placeholder') this.#syncMeta();
      else if (name === 'entity' || name === 'base' || name === 'pk' || name === 'columns' || name === 'search') {
        this.#resuelto = '';
        void this.#resolverEtiqueta();
      }
    }

    get value(): string { return this.getAttribute('value') ?? ''; }
    set value(v: string | null) {
      const next = v == null ? '' : String(v);
      if (next) this.setAttribute('value', next);
      else this.removeAttribute('value');
    }

    /** El picker esta abierto (mismo contrato que el resto de campos con lista). */
    @prop({ type: 'bool' }) accessor open: boolean = false;

    /** Ofrece el ALTA RAPIDA: crear la fila con el texto tecleado y elegirla. */
    @prop({ type: 'bool' }) accessor allowCreate: boolean = false;

    /** El valor elegido (la clave del registro) es lo que entra en FormData. */
    override valorFormulario(): string | null { return this.value || null; }

    override validar(): Validez {
      const [flags, mensaje] = super.validar();
      return flags.valueMissing ? [flags, this.t('seleccionarValor')] : [flags, mensaje];
    }

    override restablecer(): void {
      this.value = this.getAttribute('value') ?? '';
      this.#query = '';
      this.#resuelto = '';
    }

    override focus(): void {
      this.#input?.focus();
    }

    /** Abre el picker (y busca con lo que haya escrito). */
    openPicker(): void {
      this.open = true;
    }

    /** Cierra el picker. */
    close(): void {
      this.open = false;
    }

    #syncMeta(): void {
      const label = this.getAttribute('label');
      this.#labelEl.hidden = !label;
      this.#labelEl.textContent = label || '';
      const hint = this.getAttribute('hint');
      const errorText = this.hasAttribute('error') ? (this.getAttribute('error-text') || '') : '';
      this.#errorEl.hidden = !errorText;
      this.#errorEl.textContent = errorText;
      this.#hintEl.hidden = !hint || !!errorText;
      this.#hintEl.textContent = hint || '';
      this.#input.setAttribute('aria-invalid', this.hasAttribute('error') ? 'true' : 'false');
      this.#input.placeholder = this.getAttribute('placeholder') || '';
      this.#input.required = this.required;
      if (label) this.setAttribute('aria-label', label);
      else this.removeAttribute('aria-label');
      if (errorText) this.#input.setAttribute('aria-describedby', `${this.#uid}-error`);
      else if (hint) this.#input.setAttribute('aria-describedby', `${this.#uid}-hint`);
      else this.#input.removeAttribute('aria-describedby');
      this.#hintEl.id = `${this.#uid}-hint`;
      this.#errorEl.id = `${this.#uid}-error`;
    }

    /** La entidad DER (plural) que se consulta. */
    #entidad(): string {
      return this.getAttribute('entity') || this.esquema?.plural || '';
    }

    /** La columna pk de la entidad. */
    #pk(): string {
      return this.getAttribute('pk') || this.#pkDelEsquema() || 'id';
    }

    #pkDelEsquema(): string {
      const columnas = this.esquema?.schema?.columns ?? {};
      for (const [nombre, columna] of Object.entries(columnas)) {
        if (columna.pk) return nombre;
      }
      return '';
    }

    /** Las columnas de texto de la entidad (las que se pueden buscar y etiquetar). */
    #columnasTexto(): string[] {
      const columnas = this.esquema?.schema?.columns ?? {};
      const salida: string[] = [];
      for (const [nombre, columna] of Object.entries(columnas)) {
        const tipo = String(columna.type ?? 'string');
        if (tipo === 'string' || tipo === 'text') salida.push(nombre);
      }
      return salida;
    }

    /** Las columnas donde se busca (atributo `search`; si no, las de texto). */
    #columnasBusqueda(): string[] {
      const attr = (this.getAttribute('search') || '').split(',').map((c) => c.trim()).filter(Boolean);
      if (attr.length) return attr;
      const texto = this.#columnasTexto();
      if (texto.length) return texto;
      return (this.getAttribute('columns') || '').split(',').map((c) => c.trim()).filter(Boolean);
    }

    /** Las columnas que forman la etiqueta (atributo `columns`; si no, las de texto sin pk). */
    #columnasEtiqueta(): string[] {
      const attr = (this.getAttribute('columns') || '').split(',').map((c) => c.trim()).filter(Boolean);
      if (attr.length) return attr;
      const pk = this.#pk();
      return this.#columnasTexto().filter((c) => c !== pk);
    }

    /** La etiqueta de una fila (las columnas de etiqueta, unidas por espacio). */
    #etiqueta(registro: BtnRefRegistro): string {
      const partes: string[] = [];
      for (const columna of this.#columnasEtiqueta()) {
        const valor = registro[columna];
        if (valor === null || valor === undefined) continue;
        const texto = String(valor).trim();
        if (texto) partes.push(texto);
      }
      return partes.join(' ');
    }

    /** El motor DER: el que le pasan, o el que se crea con `esquema`. */
    async #motor(): Promise<BtnRefMotor | null> {
      if (this.motor) return this.motor;
      if (!this.esquema) return null;
      const mod = (await import('@der/navegador')) as unknown as {
        crearMotorNavegador: (cfg: { base: string; entidades: BtnRefEsquema[] }) => BtnRefMotor;
      };
      const motor = mod.crearMotorNavegador({
        base: this.getAttribute('base') || 'iswc-btn-ref',
        entidades: [this.esquema],
      });
      await motor.abrir();
      this.motor = motor;
      return motor;
    }

    /** Busca por texto en la entidad y pinta los resultados. */
    async #buscar(texto: string): Promise<void> {
      const turno = ++this.#turno;
      const entidad = this.#entidad();
      const motor = await this.#motor();
      if (turno !== this.#turno) return;
      if (!entidad || !motor) {
        this.#resultados = [];
        this.#error = this.t('sinFuente');
        this.#render();
        return;
      }
      this.#buscando = true;
      this.#error = '';
      this.#render();
      const columnas = this.#columnasBusqueda();
      const limpio = texto.trim();
      const where = limpio && columnas.length
        ? { $or: columnas.map((columna) => ({ [columna]: { contains: limpio } })) }
        : undefined;
      let filas: BtnRefRegistro[] = [];
      let error = '';
      try {
        const leidas = await motor.consultar(entidad, { where, pageSize: 20 });
        if (Array.isArray(leidas)) filas = leidas;
      } catch {
        error = this.t('errorBusqueda');
      }
      // Solo pinta la ultima busqueda: una anterior que termina tarde no pisa lo que se esta viendo.
      if (turno !== this.#turno) return;
      this.#resultados = filas;
      this.#error = error;
      this.#buscando = false;
      this.#activeIndex = this.#resultados.length ? 0 : -1;
      this.#render();
    }

    /** Resuelve la etiqueta del valor ya puesto (para pintar el nombre de la fila). */
    async #resolverEtiqueta(): Promise<void> {
      const valor = this.value;
      if (!valor) {
        this.#input.value = '';
        this.#resuelto = '';
        return;
      }
      if (valor === this.#resuelto) return;
      const motor = this.motor;
      const entidad = this.#entidad();
      if (!motor || !entidad) {
        this.#input.value = valor;
        this.#resuelto = valor;
        return;
      }
      try {
        const fila = await motor.obtener(entidad, valor);
        this.#resuelto = valor;
        this.#input.value = fila ? (this.#etiqueta(fila) || valor) : valor;
      } catch {
        this.#resuelto = valor;
        this.#input.value = valor;
      }
    }

    /** Elige una fila: guarda la clave, la etiqueta y avisa. */
    #elegir(registro: BtnRefRegistro, creado = false): void {
      const valor = String(registro[this.#pk()] ?? '');
      const etiqueta = this.#etiqueta(registro) || valor;
      this.#resuelto = valor;
      this.value = valor;
      this.#input.value = etiqueta;
      this.#query = '';
      this.open = false;
      this.sincronizarFormulario();
      emit(this, 'iswc-btn-ref-pick', { value: valor, label: etiqueta, record: registro });
      if (creado) emit(this, 'iswc-btn-ref-create', { value: valor, label: etiqueta, record: registro });
      emit(this, 'iswc-selected-record', { record: registro, records: [registro], value: valor, label: etiqueta });
      this.onSelectedRecord(registro);
      this.interactuado = true;
      this.onChange();
      emit(this, 'iswc-change', { value: valor });
    }

    /** El ALTA RAPIDA: crea la fila con el texto tecleado y la elige. */
    async #crear(): Promise<void> {
      const texto = this.#query.trim();
      const entidad = this.#entidad();
      const motor = await this.#motor();
      if (!texto || !entidad || !motor || this.#creando) return;
      const columna = this.getAttribute('create-column') || this.#columnasBusqueda()[0] || '';
      if (!columna) return;
      this.#creando = true;
      this.#render();
      try {
        const fila = await motor.insertar(entidad, { [columna]: texto });
        this.#elegir(fila, true);
      } catch {
        this.#error = this.t('errorBusqueda');
        this.#render();
      }
      this.#creando = false;
    }

    /** Pinta la lista de resultados (y el alta rapida, si toca). */
    #render(): void {
      const items = this.#resultados;
      this.#listbox.replaceChildren();
      if (this.#buscando) {
        const cargando = document.createElement('div');
        cargando.className = 'empty';
        cargando.textContent = this.t('buscar');
        this.#listbox.appendChild(cargando);
        return;
      }
      if (this.#error) {
        const error = document.createElement('div');
        error.className = 'empty';
        error.textContent = this.#error;
        this.#listbox.appendChild(error);
        return;
      }
      if (!items.length) {
        const vacio = document.createElement('div');
        vacio.className = 'empty';
        vacio.textContent = this.t('sinResultados');
        this.#listbox.appendChild(vacio);
      }
      items.forEach((fila, i) => {
        const opcion = document.createElement('div');
        opcion.className = 'option';
        opcion.setAttribute('part', 'option');
        opcion.setAttribute('role', 'option');
        opcion.setAttribute('id', `${this.#uid}-opt-${i}`);
        opcion.setAttribute('aria-selected', String(this.value === String(fila[this.#pk()] ?? '')));
        if (i === this.#activeIndex) opcion.setAttribute('data-active', '');
        opcion.textContent = this.#etiqueta(fila) || String(fila[this.#pk()] ?? '');
        this.#listbox.appendChild(opcion);
      });
      if (this.#puedeCrear()) {
        const crear = document.createElement('div');
        crear.className = 'create';
        crear.setAttribute('part', 'create');
        crear.setAttribute('role', 'option');
        crear.setAttribute('id', `${this.#uid}-create`);
        crear.setAttribute('aria-selected', 'false');
        if (this.#activeIndex === items.length) crear.setAttribute('data-active', '');
        crear.textContent = `${this.t('crear')} «${this.#query.trim()}»`;
        this.#listbox.appendChild(crear);
      }
      this.#syncActiveDescendant();
    }

    /** Se puede ofrecer el alta rapida: hay texto y no hay una fila igual. */
    #puedeCrear(): boolean {
      if (!this.allowCreate) return false;
      const texto = this.#query.trim();
      if (!texto) return false;
      const pk = this.#pk();
      return !this.#resultados.some((fila) => this.#etiqueta(fila).toLowerCase() === texto.toLowerCase());
    }

    #syncActiveDescendant(): void {
      const total = this.#resultados.length + (this.#puedeCrear() ? 1 : 0);
      const idx = this.#activeIndex;
      if (idx < 0 || idx >= total) {
        this.#input.removeAttribute('aria-activedescendant');
        return;
      }
      const id = idx < this.#resultados.length ? `${this.#uid}-opt-${idx}` : `${this.#uid}-create`;
      this.#input.setAttribute('aria-activedescendant', id);
    }

    #positionList(): void {
      const rect = this.#base.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom - 8;
      const openUp = placementHaciaCentro(rect).startsWith('top');
      const em = parseFloat(getComputedStyle(this).fontSize) || 16;
      const maxH = Math.min(14 * em, Math.max(7.5 * em, openUp ? rect.top - 8 : spaceBelow));
      Object.assign(this.#listbox.style, {
        left: `${rect.left}px`,
        width: `${Math.max(rect.width, 10)}px`,
        maxHeight: `${maxH}px`,
        top: openUp ? 'auto' : `${rect.bottom + 0.25 * em}px`,
        bottom: openUp ? `${window.innerHeight - rect.top + 0.25 * em}px` : 'auto',
      });
    }

    #syncOpen(): void {
      const open = this.open && !this.disabled && !this.readonly;
      this.#input.setAttribute('aria-expanded', String(open));
      this.estado('open', open);
      if (open) {
        this.#positionList();
        if (!this.#dialog.open) {
          // Dialog NO modal (top layer sin]]: el foco se queda en el input, que es donde se escribe.
          this.#dialog.show();
          this.#capa.attach();
        }
        void this.#buscar(this.#query);
      } else {
        this.#activeIndex = -1;
        this.#syncActiveDescendant();
        if (this.#dialog.open) this.#dialog.close();
        this.#capa.detach();
      }
      this.#wasOpen = open;
    }

    #onReposition = (): void => {
      if (this.open) this.#positionList();
    };

    #onInputFocus = (): void => {
      if (this.disabled || this.readonly || this.#ignoreFocusOpen) return;
      if (!this.open) this.open = true;
    };

    #onInput = (): void => {
      this.#query = this.#input.value;
      this.#activeIndex = 0;
      this.handleInput();
      emit(this, 'iswc-input', { value: this.#query });
      clearTimeout(this.#timer);
      this.#timer = setTimeout(() => {
        void this.#buscar(this.#query);
      }, 180);
      this.onTypingEnd();
      emit(this, 'iswc-typing-end', { value: this.#query });
      if (!this.open) this.open = true;
    };

    #onKeydown = (e: KeyboardEvent): void => {
      const total = this.#resultados.length + (this.#puedeCrear() ? 1 : 0);
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          if (!this.open) { this.open = true; return; }
          this.#activeIndex = Math.min(this.#activeIndex + 1, total - 1);
          this.#render();
          this.#scrollActive();
          break;
        case 'ArrowUp':
          e.preventDefault();
          if (!this.open) { this.open = true; return; }
          this.#activeIndex = Math.max(this.#activeIndex - 1, 0);
          this.#render();
          this.#scrollActive();
          break;
        case 'Home':
          e.preventDefault();
          if (!this.open) { this.open = true; return; }
          this.#activeIndex = 0;
          this.#render();
          this.#scrollActive();
          break;
        case 'End':
          e.preventDefault();
          if (!this.open) { this.open = true; return; }
          this.#activeIndex = total - 1;
          this.#render();
          this.#scrollActive();
          break;
        case 'Enter':
          if (this.open && this.#activeIndex >= 0) {
            e.preventDefault();
            if (this.#activeIndex < this.#resultados.length) {
              const fila = this.#resultados[this.#activeIndex];
              if (fila) this.#elegir(fila);
            } else {
              void this.#crear();
            }
          }
          break;
        case 'Escape':
          if (this.open) {
            e.preventDefault();
            this.open = false;
          }
          break;
      }
    };

    #scrollActive(): void {
      const el = this.#listbox.querySelector<HTMLElement>('[data-active]');
      el?.scrollIntoView({ block: 'nearest' });
    }

    #onListMouseDown = (e: PointerEvent): void => {
      const target = e.target as Element | null;
      const opcion = target?.closest('[role="option"]');
      if (!opcion) return;
      e.preventDefault();
      if (opcion.getAttribute('part') === 'create') {
        void this.#crear();
        return;
      }
      const indice = Number(opcion.id.replace(`${this.#uid}-opt-`, ''));
      const fila = this.#resultados[indice];
      if (fila) this.#elegir(fila);
    };

    #onDialogCancel = (e: Event): void => {
      e.preventDefault();
      this.open = false;
    };

    #onTrigger = (e: Event): void => {
      e.preventDefault();
      if (this.disabled || this.readonly) return;
      this.open = !this.open;
      if (!this.open) this.#input.focus();
    };
  }

  define(IswcBtnRef, 'IswcBtnRef');
})();
