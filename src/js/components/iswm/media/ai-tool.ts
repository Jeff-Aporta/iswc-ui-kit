// @contexto INDICE.md · src/components/media/ai-tool.md
import { emit, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { crearNodo } from '@jeff-aporta/iswc-base/core/dom.min.mjs';
import { atributosDe, PropsElement } from '@jeff-aporta/iswc-base/core/props-element.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { pospuesta } from '@jeff-aporta/iswc-base/lib/ai/descarga.min.mjs';
import { herramienta, mbDe, pesoDe } from '@jeff-aporta/iswc-base/lib/ai/herramientas.min.mjs';
import { ejecutar } from '@jeff-aporta/iswc-base/lib/ai/motores.min.mjs';
import type { Caja, Entrada, Herramienta, Opcion, Opciones, Salida } from '@iswc/ai-schemas';
import { AiToolPropsSchema, type AiField, type AiMessage, type AiSeries, type AiToolErrorDetail, type AiToolQuestionDetail, type AiToolProps, type AiToolResultDetail, type AiToolResponseDetail, type AiZone, type AiToolEvents } from './schemas.ts';
// Los componentes de la LIB viven aquí (no en el núcleo): se piden por su ruta RELATIVA (el kit ya no los publica).
import '../../iswu/feedback/progress-ring.ts';
import '../../iswu/forms/dropzone.ts';
import '../../iswu/forms/input.ts';
import '../../iswu/forms/option.ts';
import '../../iswu/forms/select.ts';
import '../../iswu/forms/textarea.ts';
import '../../iswu/layout/drawer.js';
import '@jeff-aporta/iswc-base/media/icon.min.mjs';
import './media-recorder.js';
import { saveMessage, listMessages } from './utils/ai-conversation.js';
import { graficoDe } from './utils/ai-chart.js';
import css from 'iswc:css';

registrarTerminos('es', {
  iaAbrir: 'Abrir el panel de IA',
  iaTitulo: 'Asistente de IA',
  iaPregunta: 'Escribe tu pregunta',
  iaPreguntar: 'Preguntar',
  iaPensando: 'Pensando…',
  iaVacio: 'Todavía no hay preguntas en esta conversación.',
  iaSinTexto: 'Esta herramienta no admite preguntas: necesita una imagen o un audio.',
  iaResponseEmpty: 'La respuesta no trae texto.',
});

/**
 * <iswc-ai-tool> — una herramienta de IA que corre en el navegador: recibe una imagen, un audio o un texto, baja su modelo
 * la primera vez y muestra el resultado. Nada sale del equipo. Sin UI, lo mismo se usa con `ejecutar()` de `ai/motores`.
 *
 * Con `panel`, el componente es el BOTÓN de IA: abre el panel de conversación y cada respuesta trae su gráfico.
 *
 * Eventos: `iswc-ai-result { herramienta, salida, entrada }`, `iswc-ai-error { herramienta, mensaje }`,
 * `iswc-ai-pregunta { pregunta }`, `iswc-ai-answer { pregunta, texto, series }`.
 * Métodos: `ejecutar()`, `abrir()`, `cerrar()`, `responder({ texto, series })`.
 * CSS parts: herramienta, resultado, abrir, panel, hilos, mensaje.
 */

const Initial: AiToolProps = {
  herramienta: 'ocr',
  texto: '',
  variant: 'plain',
  panel: false,
  titulo: '',
  grafico: 'barras',
  modo: 'tool',
  base: 'iswc-ia',
  clave: 'principal',
};

const porcentaje = (n: number): string => `${Math.round(n * 100)} %`;

/** Frase para la persona; el detalle técnico queda en consola. */
const motivo = (err: unknown): string => {
  const m = err instanceof Error ? err.message : String(err);
  console.error('[iswc-ai-tool]', err);
  if (/fetch|network|load failed|importing a module/i.test(m)) return 'No se pudo descargar el modelo. Revisa la conexión e inténtalo de nuevo.';
  if (/memory|allocation|out of bounds/i.test(m)) return 'Este equipo se quedó sin memoria para el modelo. Cierra otras pestañas o prueba una herramienta más liviana.';
  return 'El modelo falló en este navegador. El detalle está en la consola.';
};

const OptionField = (o: Opcion): HTMLElement => (o.valores
  ? crearNodo('iswc-select', { class: 'opcion', 'data-id': o.id, label: o.rotulo, value: o.defecto }, ...Object.entries(o.valores).map(([v, r]) => crearNodo('iswc-option', { value: v }, r)))
  : crearNodo('iswc-input', { class: 'opcion', 'data-id': o.id, label: o.rotulo, value: o.defecto }));

const aviso = (color: string, texto: string): HTMLElement => crearNodo('iswc-callout', { color }, texto);

class IswcAiTool extends PropsElement<AiToolProps> {
  static override tag = 'iswc-ai-tool';
  declare static events: AiToolEvents;
  static override css = css;
  static override deps = ['iswc-button', 'iswc-copy-button', 'iswc-tag', 'iswc-callout', 'iswc-drawer', 'iswc-input'];
  static override observed = atributosDe(Initial);

  #root: ShadowRoot;
  #caja: HTMLElement | null = null;
  #pintada = '';
  #urls: string[] = [];
  #grabado: Blob | null = null;
  #ocupada = false;
  #h: Herramienta = herramienta('');
  /** La conversación del panel (lo que se ha preguntar y lo que se ha respondido). */
  #mensajes: AiMessage[] = [];
  /** La pregunta que está esperando la respuesta de la app. */
  #questionCurrent = '';
  /** Si se espera la respuesta de la app (se pinta el estado «pensando»). */
  #esperando = false;

  constructor() {
    super(Initial, AiToolPropsSchema.partial());
    this.#root = this.shadowRoot!;
  }

  override onConnected(): void {
    super.onConnected();
    if (this.props.panel) void this.#cargar();
  }

  override onDisconnected(): void {
    this.#releaseUrls();
  }

  #releaseUrls(): void {
    for (const u of this.#urls) URL.revokeObjectURL(u);
    this.#urls = [];
  }

  #url(blob: Blob): string {
    const u = URL.createObjectURL(blob);
    this.#urls.push(u);
    return u;
  }

  #q<T extends Element>(selector: string): T {
    return this.#caja!.querySelector(selector) as T;
  }

  #opciones(): Opciones {
    return Object.fromEntries([...this.#caja!.querySelectorAll<AiField>('.opcion')].map((c) => [c.dataset['id']!, c.value]));
  }

  #entrada(): Entrada | null {
    if (this.#h.entrada === 'texto') return this.#q<AiField>('.entrada').value.trim() || null;
    return this.#q<AiZone>('.entrada').files.at(-1)?.file ?? this.#grabado;
  }

  #rotular(): void {
    this.#q<HTMLElement>('.peso').textContent = pesoDe(mbDe(this.#h, this.#opciones()));
  }

  #fallar(mensaje: string): void {
    const error = this.#q<HTMLElement>('.error');
    error.textContent = mensaje;
    error.hidden = false;
  }

  /** `rotulo` falta en el OCR: la línea ya se lee en la imagen y en el texto de abajo. */
  #marca(c: Caja, rotulo: boolean): HTMLElement {
    const marca = crearNodo('span', { class: 'caja', title: `${c.etiqueta} · ${porcentaje(c.puntaje)}` }, rotulo ? crearNodo('b', {}, c.etiqueta) : null);
    marca.style.cssText = `left:${c.xmin * 100}%;top:${c.ymin * 100}%;width:${(c.xmax - c.xmin) * 100}%;height:${(c.ymax - c.ymin) * 100}%`;
    return marca;
  }

  #bajar(blob: Blob, nombre: string): HTMLElement {
    return crearNodo('iswc-button', { class: 'bajar', variant: 'plain', color: 'brand', href: this.#url(blob), download: nombre }, crearNodo('iswc-icon', { slot: 'start', icon: 'mdi:download' }), 'Descargar');
  }

  #texto(t: string, copiar: boolean): HTMLElement {
    return crearNodo('div', { class: 'texto' }, crearNodo('p', {}, t), copiar ? crearNodo('iswc-copy-button', { value: t }) : null);
  }

  #paintOutput(s: Salida, e: Entrada): void {
    const h = this.#h;
    const lista: HTMLElement[] = [];
    if (s.cajas && e instanceof Blob) lista.push(crearNodo('figure', { class: 'lienzo' }, crearNodo('img', { src: this.#url(e), alt: '' }), ...s.cajas.map((c) => this.#marca(c, !s.texto))));
    if (s.imagen) lista.push(crearNodo('figure', { class: 'lienzo transparente' }, crearNodo('img', { src: this.#url(s.imagen), alt: `Resultado: ${h.nombre}` })), this.#bajar(s.imagen, `${h.id}.png`));
    if (s.audio) lista.push(crearNodo('audio', { controls: true, src: this.#url(s.audio) }), this.#bajar(s.audio, `${h.id}.wav`));
    if (s.barras?.length) {
      lista.push(crearNodo('ul', { class: 'barras' }, ...s.barras.map((b) => crearNodo('li', {}, crearNodo('span', { title: b.etiqueta }, b.etiqueta), crearNodo('b', {}, porcentaje(b.valor)), crearNodo('iswc-progress-ring', { shape: 'bar', value: Math.round(Math.max(0, b.valor) * 100), label: b.etiqueta })))));
    }
    if (s.texto != null) lista.push(this.#texto(s.texto, true));
    if (s.barras?.length === 0 || (s.cajas && !s.texto && !s.cajas.length)) lista.push(crearNodo('p', { class: 'nada' }, 'No se encontró nada.'));
    this.#q<HTMLElement>('.resultado').replaceChildren(...lista);
  }

  /** Corre la herramienta con lo que hay en sus campos. No hace nada si ya está corriendo. */
  async ejecutar(): Promise<Salida | null> {
    if (this.props.panel) {
      await this.#preguntar();
      return null;
    }
    if (this.#ocupada) return null;
    const h = this.#h;
    const e = this.#entrada();
    if (!e) {
      this.#fallar(h.entrada === 'texto' ? 'Escribe un texto primero.' : `Agrega ${h.entrada === 'imagen' ? 'una imagen' : 'un audio'} primero.`);
      return null;
    }
    const caja = this.#caja!;
    const boton = this.#q<HTMLElement>('.correr');
    const estado = this.#q<HTMLElement>('.estado');
    const resultado = this.#q<HTMLElement>('.resultado');
    this.#q<HTMLElement>('.error').hidden = true;
    this.#ocupada = true;
    boton.toggleAttribute('loading', true);
    resultado.replaceChildren();
    this.#releaseUrls();
    const inicio = performance.now();
    let salida: Salida | null = null;
    try {
      estado.textContent = 'Procesando…';
      salida = await ejecutar(h, e, this.#opciones(), (t) => resultado.replaceChildren(this.#texto(t, false)));
      // Cambiaron de herramienta a mitad: el resultado ya no tiene dónde pintarse, pero el evento sí vale.
      if (caja === this.#caja) {
        this.#paintOutput(salida, e);
        estado.textContent = `Listo en ${((performance.now() - inicio) / 1000).toFixed(1)} s`;
      }
      emit<AiToolResultDetail>(this, 'iswc-ai-result', { herramienta: h.id, salida, entrada: e });
    } catch (err) {
      estado.textContent = '';
      if (!pospuesta(err)) {
        const mensaje = motivo(err);
        if (caja === this.#caja) this.#fallar(mensaje);
        emit<AiToolErrorDetail>(this, 'iswc-ai-error', { herramienta: h.id, mensaje });
      }
    }
    this.#ocupada = false;
    boton.toggleAttribute('loading', false);
    if (caja === this.#caja) this.#rotular();
    return salida;
  }

  // ── El panel de conversación (con el gráfico de la respuesta) ──

  /** El título del panel (el de la prop o, por defecto, el del idioma). */
  #titulo(): string {
    return this.props.titulo || this.t('iaTitulo');
  }

  /** Un mensaje de la conversación, con su gráfico si trae serie. */
  #mensaje(m: AiMessage): HTMLElement {
    const articulo = crearNodo('article', { class: 'mensaje', part: 'mensaje', 'data-rol': m.rol });
    if (m.texto) articulo.appendChild(crearNodo('p', { class: 'frase' }, m.texto));
    if (m.series.length && this.props.grafico !== 'ninguno') {
      articulo.appendChild(graficoDe(m.series, this.props.grafico === 'linea' ? 'linea' : 'barras'));
    }
    return articulo;
  }

  /** Pinta la conversación (y el estado de «pensando» si la app todavía no ha respondido). */
  #paintMessages(): void {
    const hilos = this.#caja?.querySelector('.hilos');
    if (!hilos) return;
    if (!this.#mensajes.length) {
      hilos.replaceChildren(crearNodo('p', { class: 'vacio' }, this.t('iaVacio')));
      return;
    }
    const lista = this.#mensajes.map((m) => this.#mensaje(m));
    if (this.#esperando) lista.push(crearNodo('p', { class: 'esperando', role: 'status' }, this.t('iaPensando')));
    hilos.replaceChildren(...lista);
    hilos.scrollTop = hilos.scrollHeight;
  }

  /** Agrega un mensaje a la conversación: lo pinta y lo guarda en la base de datos del navegador. */
  async #añadir(rol: 'persona' | 'asistente', texto: string, series: AiSeries[] = []): Promise<void> {
    const mensaje: AiMessage = { id: `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`, rol, texto, series, fecha: Date.now() };
    this.#mensajes = [...this.#mensajes, mensaje];
    this.#paintMessages();
    try {
      await saveMessage(this.props.base, this.props.clave, mensaje);
    } catch (err) {
      console.error('[iswc-ai-tool] no se pudo guardar el mensaje', err);
    }
  }

  /** Lee la conversación guardada en la base de datos del navegador. */
  async #cargar(): Promise<void> {
    try {
      const mensajes = await listMessages(this.props.base, this.props.clave);
      if (!mensajes.length) return;
      this.#mensajes = mensajes;
      this.#paintMessages();
    } catch (err) {
      console.error('[iswc-ai-tool] no se pudo leer la conversación', err);
    }
  }

  /** La pregunta que se hace: la guarda en la conversación y pide la respuesta. */
  async #preguntar(): Promise<void> {
    const campo = this.#caja?.querySelector<AiField>('.pregunta');
    if (!campo) return;
    const pregunta = (campo.value ?? '').trim();
    if (!pregunta) return;
    campo.value = '';
    await this.#añadir('persona', pregunta);
    if (this.props.modo === 'app') {
      this.#questionCurrent = pregunta;
      this.#esperando = true;
      this.#paintMessages();
      emit<AiToolQuestionDetail>(this, 'iswc-ai-pregunta', { pregunta });
      return;
    }
    await this.#answerWithTool(pregunta);
  }

  /** La respuesta de la herramienta local: su texto y, si la trae, su serie (el gráfico). */
  async #answerWithTool(pregunta: string): Promise<void> {
    const h = this.#h;
    if (h.entrada !== 'texto') {
      await this.#añadir('asistente', this.t('iaSinTexto'));
      return;
    }
    try {
      const salida = await ejecutar(h, pregunta, {}, () => {});
      const series = (salida.barras ?? []).map((b) => ({ etiqueta: b.etiqueta, valor: Number(b.valor) || 0 }));
      const texto = salida.texto ?? '';
      await this.#añadir('asistente', texto, series);
      emit<AiToolResponseDetail>(this, 'iswc-ai-answer', { pregunta, texto, series });
      emit<AiToolResultDetail>(this, 'iswc-ai-result', { herramienta: h.id, salida, entrada: pregunta });
    } catch (err) {
      const mensaje = motivo(err);
      await this.#añadir('asistente', mensaje);
      emit<AiToolErrorDetail>(this, 'iswc-ai-error', { herramienta: h.id, mensaje });
    }
  }

  /**
   * La respuesta de la app: la pintan en la conversación con su gráfico. Es lo que llama la app cuando
   * escucha `iswc-ai-pregunta`.
   */
  /**
   * @deprecated Renombrado a `answer` (migración de idioma, 11-dic-2026).
   * Se retira tras la Ola 6: no usar en código nuevo.
   */
  get answer(): typeof this.answer {
    return this.answer.bind(this);
  }

  /**
   * @deprecated Renombrado a `answer` (migración de idioma, 11-dic-2026).
   * Se retira tras la Ola 6: no usar en código nuevo.
   */
  get responder(): typeof this.answer {
    return this.answer.bind(this);
  }

  async answer(detalle: { texto: string; series?: AiSeries[] }): Promise<void> {
    const pregunta = this.#questionCurrent;
    const series = detalle.series ?? [];
    this.#questionCurrent = '';
    this.#esperando = false;
    await this.#añadir('asistente', detalle.texto, series);
    emit<AiToolResponseDetail>(this, 'iswc-ai-answer', { pregunta, texto: detalle.texto, series });
  }

  /** Abre el panel de conversación (y relee la conversación guardada). */
  abrir(): void {
    this.#caja?.querySelector('iswc-drawer')?.setAttribute('open', '');
    void this.#cargar();
  }

  /** Cierra el panel de conversación. */
  cerrar(): void {
    this.#caja?.querySelector('iswc-drawer')?.removeAttribute('open');
  }

  /** El panel: el botón de IA y la conversación, con el gráfico de cada respuesta. */
  #buildPanel(): HTMLElement {
    const boton = crearNodo('iswc-button', { class: 'abrir', part: 'abrir', color: 'brand', 'aria-haspopup': 'dialog', 'aria-expanded': 'false' },
      crearNodo('iswc-icon', { slot: 'start', icon: 'mdi:creation' }), this.t('iaAbrir'));
    const cajon = crearNodo('iswc-drawer', { class: 'cajon', part: 'panel', placement: 'end', size: '26em', label: this.#titulo() },
      crearNodo('div', { class: 'hilos', part: 'hilos', role: 'log', 'aria-live': 'polite' }),
      crearNodo('div', { class: 'pie' },
        crearNodo('iswc-input', { class: 'pregunta', label: this.t('iaPregunta'), 'aria-label': this.t('iaPregunta') }),
        crearNodo('iswc-button', { class: 'enviar', color: 'brand' }, this.t('iaPreguntar'))));
    const caja = crearNodo('section', { class: 'ia panel', part: 'herramienta', 'data-modo': 'panel' }, boton, cajon);
    boton.addEventListener('iswc-click', () => this.abrir());
    cajon.addEventListener('iswc-show', () => boton.setAttribute('aria-expanded', 'true'));
    cajon.addEventListener('iswc-hide', () => boton.setAttribute('aria-expanded', 'false'));
    const campo = caja.querySelector<AiField>('.pregunta');
    campo?.addEventListener('iswc-enter', () => void this.#preguntar());
    caja.querySelector('.enviar')?.addEventListener('iswc-click', () => void this.#preguntar());
    return caja;
  }

  #construir(h: Herramienta, texto: string): HTMLElement {
    const withoutGpu = h.gpu && !('gpu' in navigator);
    const caja = crearNodo('section', { class: 'ia', part: 'herramienta', 'data-entrada': h.entrada },
      crearNodo('header', {},
        crearNodo('iswc-icon', { class: 'icono', icon: h.icono }),
        crearNodo('div', { class: 'titulo' }, crearNodo('strong', {}, h.nombre), crearNodo('p', {}, h.descripcion)),
        crearNodo('iswc-tag', { class: 'peso' })),
      h.entrada === 'texto'
        ? crearNodo('iswc-textarea', { class: 'entrada', rows: 4, 'aria-label': h.nombre, value: texto || h.ejemplo || '' })
        : crearNodo('iswc-dropzone', { class: 'entrada', 'max-files': 1, accept: h.entrada === 'imagen' ? 'image/*' : 'audio/*,video/webm' }),
      h.entrada === 'audio' ? crearNodo('iswc-media-recorder', { class: 'grabar', source: 'mic' }) : null,
      h.opciones?.length ? crearNodo('div', { class: 'opciones' }, ...h.opciones.map(OptionField)) : null,
      h.aviso ? aviso('brand', h.aviso) : null,
      withoutGpu ? aviso('warning', 'Este navegador no tiene WebGPU, que esta herramienta necesita.') : null,
      crearNodo('div', { class: 'accion' },
        crearNodo('iswc-button', { class: 'correr', color: 'brand', disabled: !!withoutGpu }, 'Ejecutar'),
        crearNodo('span', { class: 'estado', role: 'status' })),
      crearNodo('iswc-callout', { class: 'error', color: 'danger', hidden: true }),
      crearNodo('div', { class: 'resultado', part: 'resultado', 'aria-live': 'polite' }));
    caja.querySelector('.opciones')?.addEventListener('iswc-change', () => this.#rotular());
    caja.querySelector('.grabar')?.addEventListener('iswc-stop', (e) => {
      this.#grabado = (e as CustomEvent<{ blob: Blob }>).detail.blob;
    });
    caja.querySelector('.correr')!.addEventListener('iswc-click', () => void this.ejecutar());
    return caja;
  }

  protected override pintar(): void {
    const { herramienta: id, texto, variant, panel, titulo, grafico, modo, base, clave } = this.props;
    const signature = `${id}\n${texto}\n${panel}\n${titulo}\n${grafico}\n${modo}\n${base}\n${clave}`;
    if (this.#caja && signature !== this.#pintada) {
      this.#caja.remove();
      this.#caja = null;
    }
    if (!this.#caja) {
      this.#releaseUrls();
      this.#grabado = null;
      this.#h = herramienta(id);
      this.#pintada = signature;
      this.#caja = panel ? this.#buildPanel() : this.#construir(this.#h, texto);
      this.#root.append(this.#caja);
      if (panel) {
        this.#paintMessages();
        void this.#cargar();
      } else {
        this.#rotular();
      }
    }
    this.#caja.dataset['variant'] = variant;
  }
}

define(IswcAiTool, 'IswcAiTool');
