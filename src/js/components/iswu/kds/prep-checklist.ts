// @contexto INDICE.md · src/components/kds/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import {
  contarHechos,
  estaCompleta,
  marcarPunto,
  normalizarPuntos,
  normalizarReceta,
  ordenarPuntos,
  puntosDeReceta,
} from './utils/prep-checklist.js';
import type { PrepChecklistEventos, PrepPoint, PrepProgress, PrepRecipe } from './schemas/prep-checklist.schemas.js';
import css from 'iswc:css';

/**
 * `<iswc-prep-checklist>` — el checklist de preparación de un plato: los puntos de su receta, con los
 * que ya están hechos marcados.
 *
 * La receta (el plato y sus puntos) vive en la base de datos del navegador (motor de DER, por CDN con
 * el SHA pinado); sin base de datos, los puntos llegan por la propiedad `points`. Marcar un punto se
 * guarda en la base de datos y se avisa con `iswc-prep-checklist-change`.
 *
 *   <iswc-prep-checklist recipe="hamburguesa" base="iswc-demo-prep"></iswc-prep-checklist>
 *
 * Atributos
 *   base      la base de datos del navegador donde se lee la receta (vacío = solo la propiedad).
 *   recipe    el id de la receta (el plato) que se lee de la base de datos.
 *   points    los puntos de la receta, en JSON (la semilla cuando no hay base de datos).
 *   dish      el nombre del plato (si no viene de la base de datos).
 *   readonly  si los puntos se pueden marcar (por defecto, sí).
 *
 * Propiedades
 *   checklist      PrepPoint[] — los puntos de la receta, en orden.
 *   plate          string — el nombre del plato.
 *   recipeId       string — el id de la receta que se está pintando.
 *   progress       { done, total } — el avance del checklist.
 *   complete       boolean — si la receta está completa.
 *
 * Eventos
 *   iswc-prep-checklist-load   detail: { recipe, dish, points } — se cargó la receta.
 *   iswc-prep-checklist-change detail: { recipe, dish, point, done, doneCount, total } — cambió un punto.
 *
 * CSS parts: base, cabecera, plato, progreso, puntos, punto, punto-etiqueta, punto-caja, punto-texto,
 *            punto-nota, vacio
 * Custom states: loading (está leyendo la base de datos), empty (no hay puntos), complete (todo hecho),
 *                readonly (no se puede marcar)
 */
(() => {
  registrarTerminos('es', {
    checklist: 'Checklist de preparación',
    progress: (done: number, total: number) => `${done} de ${total}`,
    points: (count: number) => `${count} ${count === 1 ? 'punto' : 'puntos'}`,
    empty: 'Esta receta no tiene puntos de preparación',
    done: 'Hecho',
    pending: 'Pendiente',
    dish: 'Plato',
  });

  /** El motor de DER se pide por el alias del import map (`@der/navegador`): la página lo resuelve por CDN. */
  const ESPECIFICADOR_DER = '@der/navegador';

  /** La entidad de las recetas (los platos: su nombre y su estación). */
  const ENTIDAD_RECETAS = {
    plural: 'recetas',
    singular: 'receta',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        plato: { type: 'string', length: 80 },
        estacion: { type: 'string', length: 40 },
      },
    },
  };

  /** La entidad de los puntos de preparación (los pasos de la receta). */
  const ENTIDAD_PUNTOS = {
    plural: 'receta_puntos',
    singular: 'receta_punto',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        recetaId: { type: 'string', length: 40 },
        orden: { type: 'int' },
        texto: { type: 'string', length: 160 },
        nota: { type: 'string', length: 160 },
        hecho: { type: 'int' },
      },
    },
  };

  /** Lo mínimo del motor de DER que usa esta pieza (el motor de navegador). */
  type Motor = {
    abrir(): Promise<void>;
    listar(plural: string): Promise<Record<string, unknown>[]>;
    insertar(plural: string, fila: Record<string, unknown>): Promise<Record<string, unknown>>;
    actualizar(plural: string, id: string, cambios: Record<string, unknown>): Promise<Record<string, unknown> | null>;
  };

  /** Una fila de la base de datos del navegador (una fila llega como un objeto plano). */
  type Fila = Record<string, unknown>;

  class IswcPrepChecklist extends IswcReactive {
    static override tag = 'iswc-prep-checklist';
    declare static events: PrepChecklistEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** La base de datos del navegador donde se lee la receta (vacío = solo la propiedad). */
    @prop({ vacio: true }) accessor base = 'iswc-prep-checklist';

    /** El id de la receta (el plato) que se lee de la base de datos. */
    @prop() accessor recipe = '';

    /** Los puntos de la receta, en JSON (la semilla cuando no hay base de datos). */
    @prop({ type: 'json', reflect: false }) accessor points: unknown[] = [];

    /** El nombre del plato (si no viene de la base de datos). */
    @prop() accessor dish = '';

    /** Si los puntos se pueden marcar (el atributo `readonly`, por presencia, lo apaga con la propiedad). */
    @prop({ type: 'bool', reflect: false, attr: 'readonly' }) accessor readOnly = false;

    /** Los puntos que se están pintando. */
    #puntos: PrepPoint[] = [];

    /** La receta que se está pintando. */
    #receta: PrepRecipe | null = null;

    /** Si la pieza está leyendo la base de datos. */
    #loading = false;

    /** Si los datos vienen de la base de datos (entonces la propiedad no los cambia). */
    #fromDatabase = false;

    /** El motor de la base de datos del navegador. */
    #motor: Motor | null = null;

    override onConnected(): void {
      this.estado('loading', true);
      void this.#arrancar();
    }

    override onDisconnected(): void {
      this.#motor = null;
    }

    override actualizado(): void {
      this.estado('loading', this.#loading);
      this.estado('empty', this.#puntos.length === 0);
      this.estado('complete', estaCompleta(this.#puntos));
      this.estado('readonly', this.readOnly);
    }

    // ---- API pública ---------------------------------------------------------

    /** Los puntos de la receta, en orden (una copia: quien lo lee no toca el modelo). */
    get checklist(): PrepPoint[] {
      return this.#puntos.map((punto) => ({ ...punto }));
    }

    /** El nombre del plato. */
    get plate(): string {
      return this.#receta?.dish ?? this.dish;
    }

    /** El id de la receta que se está pintando. */
    get recipeId(): string {
      return this.#receta?.id ?? this.recipe;
    }

    /** El avance del checklist (cuántos puntos están hechos de cuántos hay). */
    get progress(): { done: number; total: number } {
      return { done: contarHechos(this.#puntos), total: this.#puntos.length };
    }

    /** Si la receta está completa (todos sus puntos hechos). */
    get complete(): boolean {
      return estaCompleta(this.#puntos);
    }

    /** Marca un punto (o lo desmarca, si no se dice lo contrario) y avisa del cambio. */
    toggle(pointId: string, done?: boolean): void {
      if (this.readOnly) return;
      const punto = this.#puntos.find((item) => item.id === pointId);
      if (!punto) return;
      const marcado = done === undefined ? !punto.done : done;
      if (punto.done === marcado) return;
      this.#puntos = marcarPunto(this.#puntos, pointId, marcado);
      this.solicitarRender();
      void this.#guardarPunto(pointId);
      this.#emitirCambio(pointId, marcado);
    }

    /** Marca todos los puntos de la receta. */
    markAll(): void {
      for (const punto of this.checklist) this.toggle(punto.id, true);
    }

    /** Desmarca todos los puntos de la receta. */
    reset(): void {
      for (const punto of this.checklist) this.toggle(punto.id, false);
    }

    // ---- vista ---------------------------------------------------------------

    override render(): Resultado | null {
      const { done, total } = this.progress;
      return html`
        <div class="base" part="base">
          <header class="cabecera" part="cabecera">
            <h3 class="plato" part="plato">${this.plate}</h3>
            <span class="progreso" part="progreso" role="status" aria-live="polite">
              ${this.t('progress', done, total)} · ${this.t('points', total)}
            </span>
          </header>
          <ul class="puntos" part="puntos" aria-label=${this.t('checklist')}>
            ${repetir(this.#puntos, (punto: PrepPoint) => punto.id, (punto: PrepPoint) => this.#plantillaPunto(punto))}
          </ul>
          <p class="vacio" part="vacio" ?hidden=${this.#puntos.length > 0}>${this.t('empty')}</p>
        </div>`;
    }

    // ---- privados -------------------------------------------------------------

    /** Un punto de la receta (la casilla, su texto y su nota). */
    #plantillaPunto(punto: PrepPoint): Resultado {
      return html`
        <li class=${`punto ${punto.done ? 'hecho' : ''}`} part="punto" data-point=${punto.id}>
          <label class="punto-etiqueta" part="punto-etiqueta">
            <input
              class="punto-caja"
              part="punto-caja"
              type="checkbox"
              .checked=${punto.done}
              ?disabled=${this.readOnly}
              @change=${(evento: Event) => this.#alMarcar(punto.id, evento)}
            >
            <span class="punto-texto" part="punto-texto">${punto.text}</span>
          </label>
          ${punto.note ? html`<span class="punto-nota" part="punto-nota">${punto.note}</span>` : ''}
        </li>`;
    }

    /** La persona marca (o desmarca) la casilla de un punto. */
    #alMarcar(pointId: string, evento: Event): void {
      const caja = evento.target as HTMLInputElement | null;
      this.toggle(pointId, !!caja?.checked);
    }

    /** Avisa de que cambió un punto. */
    #emitirCambio(pointId: string, done: boolean): void {
      const { done: doneCount, total } = this.progress;
      const detalle: PrepProgress = {
        recipe: this.recipeId,
        dish: this.plate,
        point: pointId,
        done,
        doneCount,
        total,
      };
      this.emit('iswc-prep-checklist-change', detalle);
    }

    // ---- los watchers ---------------------------------------------------------

    /** Cambia la receta que se lee: se vuelve a leer la base de datos. */
    @watch('recipe')
    alCambiarReceta(): void {
      if (this.#fromDatabase) void this.#leer();
    }

    /** Cambian los puntos que llegan por la propiedad (mientras no mande la base de datos). */
    @watch('points')
    alCambiarPuntos(): void {
      if (this.#fromDatabase) return;
      this.#puntos = ordenarPuntos(normalizarPuntos(this.points));
      this.solicitarRender();
    }

    // ---- los datos ------------------------------------------------------------

    /** Arranca: lee la receta de la base de datos (si la hay) y, si no, se queda con la propiedad. */
    async #arrancar(): Promise<void> {
      const motor = await this.#abrirMotor();
      this.#motor = motor;
      if (!motor) {
        this.#aplicarPropiedad();
        return;
      }
      await this.#leer();
    }

    /** Lee la receta y sus puntos de la base de datos del navegador. */
    async #leer(): Promise<void> {
      const motor = this.#motor;
      if (!motor) {
        this.#aplicarPropiedad();
        return;
      }
      this.#loading = true;
      this.solicitarRender();
      const recetas = await motor.listar(ENTIDAD_RECETAS.plural);
      const elegida = this.#recetaElegida(recetas);
      const filas = await motor.listar(ENTIDAD_PUNTOS.plural);
      const deLaReceta = elegida ? puntosDeReceta(filas, elegida.id) : [];
      if (elegida) {
        this.#receta = { id: elegida.id, dish: elegida.dish, points: deLaReceta };
        this.#puntos = deLaReceta;
        this.#fromDatabase = true;
      } else if (deLaReceta.length) {
        this.#receta = { id: this.recipe, dish: this.dish, points: deLaReceta };
        this.#puntos = deLaReceta;
        this.#fromDatabase = true;
      } else {
        this.#aplicarPropiedad();
      }
      this.#loading = false;
      this.solicitarRender();
      this.emit('iswc-prep-checklist-load', { recipe: this.recipeId, dish: this.plate, points: this.#puntos.length });
    }

    /** La receta que se lee: la del atributo `recipe` o, si no hay, la primera de la base de datos. */
    #recetaElegida(recetas: readonly Fila[]): { id: string; dish: string } | null {
      if (!recetas.length) return null;
      const pedida = recetas.find((fila) => String(fila['id'] ?? '') === this.recipe);
      if (!pedida && this.recipe) return null;
      const fila = pedida ?? recetas[0]!;
      return { id: String(fila['id'] ?? ''), dish: String(fila['plato'] ?? '') };
    }

    /** Se queda con los puntos que llegaron por la propiedad (la semilla). */
    #aplicarPropiedad(): void {
      const receta = normalizarReceta({ id: this.recipe, dish: this.dish, points: this.points });
      this.#receta = receta;
      this.#puntos = ordenarPuntos(receta?.points ?? []);
      this.#loading = false;
      this.solicitarRender();
      this.emit('iswc-prep-checklist-load', { recipe: this.recipeId, dish: this.plate, points: this.#puntos.length });
    }

    /** Abre el motor de DER (si la página no lo trae, el checklist sigue con la propiedad). */
    async #abrirMotor(): Promise<Motor | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(ESPECIFICADOR_DER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTIDAD_RECETAS, ENTIDAD_PUNTOS] });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }

    /** Guarda el estado de un punto en la base de datos del navegador (si hay base de datos). */
    async #guardarPunto(pointId: string): Promise<void> {
      const motor = this.#motor;
      if (!motor) return;
      const punto = this.#puntos.find((item) => item.id === pointId);
      if (!punto) return;
      const fila = {
        id: punto.id,
        recetaId: this.recipeId,
        orden: punto.order,
        texto: punto.text,
        nota: punto.note ?? '',
        hecho: punto.done ? 1 : 0,
      };
      try {
        const guardado = await motor.actualizar(ENTIDAD_PUNTOS.plural, punto.id, { hecho: fila.hecho });
        if (!guardado) await motor.insertar(ENTIDAD_PUNTOS.plural, fila);
      } catch {
        /* el motor puede estar cerrado: el estado sigue en el componente */
      }
    }
  }

  define(IswcPrepChecklist);
})();
