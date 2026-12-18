// @contexto INDICE.md · src/components/media/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type AiMessage, type AiSeries, type AiChatEvents } from './schemas.ts';
// Los componentes de la LIB viven aquí (no en el núcleo): se piden por su ruta RELATIVA (el kit ya no los publica).
import '../../iswu/actions/button.ts';
import '../../iswu/forms/input.ts';
import { listMessages } from './utils/ai-conversation.js';
import { graficoDe } from './utils/ai-chart.js';
import css from 'iswc:css';

registrarTerminos('es', {
  iaChatTitulo: 'Pregunta a los datos',
  iaChatPregunta: 'Escribe tu pregunta',
  iaChatPreguntar: 'Preguntar',
  iaChatPensando: 'Pensando…',
  iaChatVacio: 'Todavía no hay preguntas en esta conversación.',
  iaChatResumen: (n: number) => (n === 1 ? '1 mensaje' : `${n} mensajes`),
  iaChatError: 'No se pudo leer la conversación.',
});

/**
 * `<iswc-ai-chat-panel>` — el panel de PREGUNTA y RESPUESTA sobre los datos del negocio.
 *
 * La persona pregunta en lenguaje natural; la respuesta trae el DATO y el GRÁFICO que lo respalda.
 * El panel es de SOLO LECTURA: lee la conversación de la base de datos del navegador (motor de DER) y
 * nunca escribe en ella (guardar la conversación es de quien la escribe, `<iswc-ai-tool>`).
 *
 *   <iswc-ai-chat-panel base="iswc-ia" clave="principal"></iswc-ai-chat-panel>
 *
 * La pregunta se avisa con `iswc-ai-chat-question { pregunta }`; la app contesta llamando a
 * `responder({ texto, series })` (el dato y la serie que lo respalda) y el panel pinta la respuesta
 * con su gráfico (el motor de gráficas del kit, el MISMO que usa `<iswc-ai-tool>`).
 *
 * Events
 *   iswc-ai-chat-question { pregunta }
 *   iswc-ai-chat-answer   { pregunta, texto, series }
 *   iswc-ai-chat-error    { mensaje }
 *
 * Methods
 *   preguntar()                — hace la pregunta que hay escrita en el campo.
 *   responder({ texto, series }) — muestra la respuesta con su gráfico.
 *   fallar(mensaje)            — muestra que la respuesta no llegó.
 *   reload()                   — vuelve a leer la conversación de la base de datos.
 *
 * CSS parts: base, cabecera, titulo, resumen, hilos, mensaje, frase, vacio, esperando, pie, pregunta, enviar.
 * Custom states: loading (lee la base de datos), empty (no hay mensajes), waiting (se espera la respuesta).
 */

const Types = ['barras', 'linea', 'ninguno'] as const;

/** El tipo de gráfico que respalda la respuesta. */
type TypeChart = (typeof Types)[number];

/** El campo de la pregunta (el `iswc-input` del kit). */
type FieldQuestion = HTMLElement & { value: string };

class IswcAiChatPanel extends IswcReactive {
  static override tag = 'iswc-ai-chat-panel';
  declare static events: AiChatEvents;
  static override css = css;
  static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
  static override deps = ['iswc-input', 'iswc-button'];

  /** La base de datos del navegador donde vive la conversación (la lee; nunca escribe). */
  @prop() accessor base = 'iswc-ia';

  /** La clave de la conversación dentro de la base. */
  @prop() accessor clave = 'principal';

  /** El título del panel (vacío: el texto del idioma). */
  @prop() accessor titulo = '';

  /** El tipo de gráfico que respalda la respuesta (`barras`, `linea` o ninguno). */
  @prop({ enum: Types }) accessor grafico: TypeChart = 'barras';

  /** El texto de ejemplo del campo de la pregunta. */
  @prop() accessor placeholder = '';

  /** La conversación leída de la base de datos del navegador. */
  @state() accessor mensajes: AiMessage[] = [];

  /** La conversación de esta sesión (la pregunta y la respuesta en vivo). */
  @state() accessor vivo: AiMessage[] = [];

  /** Si se espera la respuesta de la app. */
  @state() accessor esperando = false;

  /** Si el panel está leyendo la base de datos del navegador. */
  @state() accessor leyendo = false;

  /** La pregunta que espera la respuesta de la app. */
  #questionCurrent = '';

  /** Los gráficos ya pintados (uno por mensaje: no se redibuja en cada pintado). */
  #graficos = new Map<string, HTMLElement>();

  /** Los mensajes de la sesión en vivo. */
  #contador = 0;

  override onConnected(): void {
    void this.#leer();
  }

  override actualizado(): void {
    this.estado('loading', this.leyendo);
    this.estado('empty', this.mensajes.length === 0 && this.vivo.length === 0);
    this.estado('waiting', this.esperando);
  }

  /** La base de datos cambia: se relee la conversación. */
  @watch('base')
  onBaseChanged(): void {
    void this.#leer();
  }

  /** La clave de la conversación cambia: se relee la conversación. */
  @watch('clave')
  onKeyChanged(): void {
    void this.#leer();
  }

  /** El tipo de gráfico cambia: se redibujan los gráficos. */
  @watch('grafico')
  onChartChanged(): void {
    this.#graficos.clear();
    this.solicitarRender();
  }

  // ---- API pública --------------------------------------------------------

  /** Vuelve a leer la conversación de la base de datos del navegador. */
  async reload(): Promise<void> {
    await this.#leer();
  }

  /** Hace la pregunta que hay escrita en el campo (y avisa con `iswc-ai-chat-question`). */
  preguntar(): void {
    const campo = this.shadowRoot?.querySelector<FieldQuestion>('iswc-input.pregunta') ?? null;
    const pregunta = (campo?.value ?? '').trim();
    if (!pregunta) return;
    if (campo) campo.value = '';
    this.#questionCurrent = pregunta;
    this.vivo = [...this.vivo, this.#mensaje('persona', pregunta)];
    this.esperando = true;
    this.emit('iswc-ai-chat-question', { pregunta });
  }

  /** Muestra la respuesta con su gráfico (el dato y la serie que lo respalda). */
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

  answer(detalle: { texto: string; series?: AiSeries[] }): void {
    const pregunta = this.#questionCurrent;
    const series = detalle.series ?? [];
    this.#questionCurrent = '';
    this.esperando = false;
    this.vivo = [...this.vivo, this.#mensaje('asistente', detalle.texto, series)];
    this.emit('iswc-ai-chat-answer', { pregunta, texto: detalle.texto, series });
  }

  /** Muestra que la respuesta no llegó (y avisa con `iswc-ai-chat-error`). */
  fallar(mensaje: string): void {
    this.#questionCurrent = '';
    this.esperando = false;
    this.vivo = [...this.vivo, this.#mensaje('asistente', mensaje)];
    this.emit('iswc-ai-chat-error', { mensaje });
  }

  // ---- vista --------------------------------------------------------------

  override render(): Resultado | null {
    const mensajes = [...this.mensajes, ...this.vivo];
    return html`
      <article class="base" part="base">
        <header class="cabecera" part="cabecera">
          <h2 class="titulo" part="titulo">${this.titulo || this.t('iaChatTitulo')}</h2>
          <p class="resumen" part="resumen" role="status">${this.t('iaChatResumen', mensajes.length)}</p>
        </header>

        <div class="hilos" part="hilos" role="log" aria-live="polite" aria-busy=${this.leyendo ? 'true' : 'false'}>
          ${repetir(mensajes, (m: AiMessage) => m.id, (m: AiMessage) => this.#messageTemplate(m))}
          ${this.esperando ? html`<p class="esperando" part="esperando" role="status">${this.t('iaChatPensando')}</p>` : ''}
          ${mensajes.length ? '' : html`<p class="vacio" part="vacio">${this.t('iaChatVacio')}</p>`}
        </div>

        <div class="pie" part="pie">
          <iswc-input class="pregunta" part="pregunta" label=${this.t('iaChatPregunta')} placeholder=${this.placeholder}
            @iswc-enter=${(): void => this.preguntar()}></iswc-input>
          <iswc-button class="enviar" part="enviar" color="brand" @iswc-click=${(): void => this.preguntar()}>${this.t('iaChatPreguntar')}</iswc-button>
        </div>
      </article>`;
  }

  // ---- privado ------------------------------------------------------------

  /** Un mensaje del hilo: su texto y, si trae serie, el gráfico que lo respalda. */
  #messageTemplate(m: AiMessage): Resultado {
    const serie = this.grafico !== 'ninguno' && m.series.length ? this.#grafico(m) : '';
    return html`
      <article class="mensaje" part="mensaje" data-rol=${m.rol}>
        <p class="frase" part="frase">${m.texto}</p>
        ${serie}
      </article>`;
  }

  /** El gráfico de un mensaje (el motor del kit; se guarda para no redibujarlo). */
  #grafico(m: AiMessage): HTMLElement {
    const guardado = this.#graficos.get(m.id);
    if (guardado) return guardado;
    const figura = graficoDe(m.series, this.grafico === 'linea' ? 'linea' : 'barras');
    this.#graficos.set(m.id, figura);
    return figura;
  }

  /** Un mensaje de la sesión en vivo. */
  #mensaje(rol: 'persona' | 'asistente', texto: string, series: AiSeries[] = []): AiMessage {
    this.#contador += 1;
    return { id: `v-${Date.now().toString(36)}-${this.#contador}`, rol, texto, series, fecha: Date.now() };
  }

  /** Lee la conversación de la base de datos del navegador (SOLO LECTURA). */
  async #leer(): Promise<void> {
    this.leyendo = true;
    try {
      const lista = await listMessages(this.base, this.clave);
      this.#graficos.clear();
      this.mensajes = lista;
    } catch (err) {
      console.error('[iswc-ai-chat-panel] no se pudo leer la conversación', err);
      this.emit('iswc-ai-chat-error', { mensaje: this.t('iaChatError') });
    } finally {
      this.leyendo = false;
    }
  }
}

define(IswcAiChatPanel, 'IswcAiChatPanel');
