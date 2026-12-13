// @contexto INDICE.md · src/js/components/iswu/locales/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import type { Resultado } from '@jeff-aporta/iswc-base/core/schemas/plantilla.schemas.ts';
import type { BranchSelectorEventos, Local } from './schemas/branch-selector.schemas.js';
import {
  guardarSeleccion,
  leerLocales,
  leerSeleccion,
  localDeSemilla,
  localesOrdenados,
  localesVisibles,
  nivelDe,
  rutaDe,
  textoAlcance,
  tonoDeAlcance,
} from './utils/branch-selector.js';
import css from 'iswc:css';

/**
 * `<iswc-branch-selector>` — el selector de local de una cadena: la jerarquía (cadena → zona → local),
 * el camino del nodo activo y el aviso del alcance de los datos (qué se ve al cambiar de local).
 *
 * Es un Web Component vanilla con Shadow DOM, sobre el molde reactivo del kit (`IswcReactive`):
 * estados, foco y eventos tipados.
 *
 * Los locales viven en la base de datos del navegador (el motor de DER, por CDN con el SHA pinado);
 * también se leen de la propiedad `locales`. La base de datos manda cuando tiene datos, y la
 * elección se guarda en ella (vuelve al local elegido al recargar).
 *
 *   <iswc-branch-selector base="iswc-demo-locales" activa="l-1"></iswc-branch-selector>
 *
 * Atributos
 *   base      la base de datos del navegador de la que se leen los locales (vacío = solo la propiedad).
 *   activa    el id del nodo activo (vacío = el guardado o el primero).
 *   locales   los locales (la semilla cuando la base de datos está vacía).
 *   alcance   `auto` (el aviso solo si el nodo lo declara), `visible` o `oculta`.
 *   etiqueta  el título del selector (vacío = el texto del idioma).
 *
 * Propiedades
 *   localActual  Local | null — el nodo activo.
 *   ruta         string[] — el camino del nodo activo (raíz → nodo).
 *   total        number — cuántos locales hay.
 *
 * Eventos
 *   iswc-branch-load   detail: { total, origen } — los locales se cargaron.
 *   iswc-branch-change detail: { id, tipo, nombre, jerarquia, alcance, datos } — se eligió un nodo.
 *
 * CSS parts: base, cabecera, titulo, ruta, filtro, filtro-etiqueta, filtro-control, lista, opcion,
 *            opcion-input, opcion-nombre, opcion-codigo, opcion-alcance, vacio, alcance,
 *            alcance-titulo, alcance-texto
 * Custom states: loading (está leyendo la base de datos), empty (no hay locales que mostrar)
 */
(() => {
  registrarTerminos('es', {
    localActivo: 'Local activo',
    jerarquia: 'Cadena, zona y local',
    buscarLocal: 'Buscar local',
    sinLocales: 'No hay locales en esta cadena',
    sinCoincidencias: 'Ningún local coincide con la búsqueda',
    alcanceDatos: 'Alcance de datos',
    alcanceCadena: 'toda la cadena',
    alcanceZona: 'los locales de la zona',
    alcanceLocal: 'solo este local',
  });

  const ALCANCES = ['auto', 'visible', 'oculta'] as const;
  type Alcance = (typeof ALCANCES)[number];

  class IswcBranchSelector extends IswcReactive {
    static override tag = 'iswc-branch-selector';
    declare static events: BranchSelectorEventos;
    static override css = css;
    static override deps = ['iswc-icon'];
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };

    /** La base de datos del navegador de la que se leen los locales (vacío = solo la propiedad). */
    @prop({ vacio: true }) accessor base = 'iswc-branch-selector';

    /** El id del nodo activo (vacío = el guardado en la base de datos o el primero). */
    @prop() accessor activa = '';

    /** Los locales (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor locales: Partial<Local>[] = [];

    /** `auto` muestra el aviso del alcance solo si el nodo lo declara; `visible` lo fuerza; `oculta` lo esconde. */
    @prop({ enum: ALCANCES }) accessor alcance: Alcance = 'auto';

    /** El título del selector (vacío = el texto del idioma). */
    @prop() accessor etiqueta = '';

    /** La búsqueda (el texto que se escribe para filtrar). */
    @prop() accessor busqueda = '';

    /** Los locales que se están mostrando (los que se leyeron). */
    #locales: Local[] = [];

    /** Si los locales vienen de la base de datos (entonces la propiedad no los cambia). */
    #desdeBase = false;

    /** Si la pieza está leyendo la base de datos. */
    #cargando = false;

    /** El nombre del grupo de los radios (para que el teclado los(recorre como un grupo). */
    #grupo = '';

    override onConnected(): void {
      this.#grupo = `branch-${Math.random().toString(36).slice(2, 8)}`;
      this.#cargando = true;
      this.estado('loading', true);
      void this.#leer();
    }

    override actualizado(): void {
      this.estado('loading', this.#cargando);
      this.estado('empty', this.visibles.length === 0);
    }

    /** Los locales de la semilla cambian: se repinta la lista. */
    @watch('locales')
    onLocalesChanged(): void {
      if (this.#desdeBase) return;
      this.#aplicarSemilla();
    }

    /** La búsqueda cambia: se repinta la lista. */
    @watch('busqueda')
    onBusquedaChanged(): void {
      this.solicitarRender();
    }

    // ---- public API --------------------------------------------------------

    /** Los locales que se están mostrando (en el orden de la jerarquía y filtrados). */
    get visibles(): Local[] {
      const ordenados = localesOrdenados(this.#locales);
      return localesVisibles(ordenados, this.busqueda);
    }

    /** El nodo activo (el local, la zona o la cadena). */
    get localActual(): Local | null {
      if (!this.activa) return this.#porDefecto();
      return this.#locales.find((local) => String(local.id) === String(this.activa)) ?? null;
    }

    /** El camino del nodo activo (los nombres de la raíz al nodo). */
    get ruta(): string[] {
      const local = this.localActual;
      if (!local) return [];
      return rutaDe(this.#locales, local.id);
    }

    /** Cuántos locales hay. */
    get total(): number {
      return this.#locales.length;
    }

    /** Elige un nodo (un local, una zona o una cadena) y lo avisa. */
    elegir(id: string): void {
      const local = this.#locales.find((candidato) => String(candidato.id) === String(id));
      if (!local) return;
      if (String(this.activa) === String(local.id)) return;
      this.activa = local.id;
      this.solicitarRender();
      this.emit('iswc-branch-change', {
        id: local.id,
        tipo: local.tipo,
        nombre: local.nombre,
        jerarquia: rutaDe(this.#locales, local.id),
        alcance: local.alcance ?? this.#alcanceDefecto(local),
        datos: local.datos,
      });
      if (!this.base) return;
      void guardarSeleccion(this.base, local.id);
    }

    // ---- view ---------------------------------------------------------------

    override render(): Resultado | null {
      const local = this.localActual;
      const visibles = this.visibles;
      const titulo = this.etiqueta.trim() || this.t('localActivo');
      return html`
        <div class="base" part="base">
          <header class="cabecera" part="cabecera">
            <h3 class="titulo" part="titulo">${titulo}</h3>
            <span class="ruta" part="ruta" aria-live="polite">${this.ruta.join(' · ')}</span>
          </header>
          <label class="filtro" part="filtro">
            <span class="filtro-etiqueta" part="filtro-etiqueta">${this.t('buscarLocal')}</span>
            <input
              class="filtro-control"
              part="filtro-control"
              type="search"
              .value=${this.busqueda}
              @input=${(evento: Event): void => { this.busqueda = (evento.target as HTMLInputElement).value; }}
            />
          </label>
          <div class="lista" part="lista" role="radiogroup" aria-label=${this.t('jerarquia')}>
            ${repetir(visibles, (local: Local) => local.id, (local: Local) => this.#opcion(local))}
          </div>
          <p class="vacio" part="vacio" ?hidden=${visibles.length > 0}>${this.#vacio()}</p>
          ${this.#aviso(local)}
        </div>`;
    }

    // ---- private ------------------------------------------------------------

    /** Una opción de la lista (el radio con su nombre y su código). */
    #opcion(local: Local): Resultado {
      const activo = String(this.localActual?.id ?? '') === String(local.id);
      const nivel = nivelDe(this.#locales, local.id);
      return html`
        <label class="opcion" part="opcion" data-tipo=${local.tipo} style=${`--_nivel:${nivel}`}>
          <input
            class="opcion-input"
            part="opcion-input"
            type="radio"
            name=${this.#grupo}
            .checked=${activo}
            @change=${(): void => this.elegir(local.id)}
          />
          <span class="opcion-nombre" part="opcion-nombre">${local.nombre}</span>
          ${local.codigo ? html`<span class="opcion-codigo" part="opcion-codigo">${local.codigo}</span>` : ''}
        </label>`;
    }

    /** El aviso del alcance de los datos (qué se ve al cambiar de nodo). */
    #aviso(local: Local | null): Resultado | '' {
      if (!local) return '';
      if (this.alcance === 'oculta') return '';
      const defecto = this.#alcanceDefecto(local);
      const texto = textoAlcance(local.alcance, local.datos, defecto);
      if (this.alcance === 'auto' && !(local.alcance ?? '').trim() && !(local.datos ?? '').trim()) return '';
      return html`
        <div class="alcance" part="alcance" data-tono=${tonoDeAlcance(local.tipo)} role="status" aria-live="polite">
          <span class="alcance-titulo" part="alcance-titulo">${this.t('alcanceDatos')}</span>
          <span class="alcance-texto" part="alcance-texto">${texto}</span>
        </div>`;
    }

    /** El texto del aviso cuando el nodo no lo declara (según su tipo). */
    #alcanceDefecto(local: Local): string {
      if (local.tipo === 'cadena') return this.t('alcanceCadena');
      if (local.tipo === 'zona') return this.t('alcanceZona');
      return this.t('alcanceLocal');
    }

    /** El aviso de que no hay nada que mostrar. */
    #vacio(): string {
      if (this.#locales.length === 0) return this.t('sinLocales');
      return this.t('sinCoincidencias');
    }

    /** El nodo por defecto (el primer local; si no hay ninguno, el primero). */
    #porDefecto(): Local | null {
      const ordenados = localesOrdenados(this.#locales);
      return ordenados.find((local) => local.tipo === 'local') ?? ordenados[0] ?? null;
    }

    // ---- the data ------------------------------------------------------------

    /** Lee la base de datos del navegador (si no hay, se queda con la semilla). */
    async #leer(): Promise<void> {
      const filas = this.base ? await leerLocales(this.base) : [];
      if (filas.length) {
        this.#locales = filas;
        this.#desdeBase = true;
      } else {
        this.#aplicarSemilla();
      }
      if (!this.activa) {
        const guardada = this.base ? await leerSeleccion(this.base) : '';
        if (guardada) this.activa = guardada;
      }
      this.#cargando = false;
      this.solicitarRender();
      this.emit('iswc-branch-load', { total: this.total, origen: this.#desdeBase ? 'base' : 'propiedad' });
    }

    /** Se queda con los locales de la propiedad (la semilla). */
    #aplicarSemilla(): void {
      this.#locales = this.locales.map((local) => localDeSemilla(local));
      this.solicitarRender();
    }
  }

  define(IswcBranchSelector);
})();
