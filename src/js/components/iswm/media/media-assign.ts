// @contexto INDICE.md · src/components/media/media-assign.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import css from 'iswc:css';
import type {
  MediaAsignacion,
  MediaAssignChangeDetail,
  MediaAssignEventos,
  MediaImagen,
  MediaNodo,
  MediaProducto,
} from './schemas/media-assign.schemas.js';
import { borrarAsignacion, guardarAsignacion, leerAsignaciones } from './utils/media-assign-db.js';

/**
 * <iswc-media-assign> — la imagen de cada producto (o de cada nodo de la jerarquía): la galería
 * de imágenes, la vista previa y el guardado.
 *
 * Dos modos:
 *
 *   producto    cada producto tiene su imagen; si no tiene una propia, la hereda de su categoría.
 *   jerarquia   la imagen se asigna a un nodo de la jerarquía (sección › subsección) y la heredan
 *               sus descendientes.
 *
 * Las asignaciones se guardan en la base de datos del navegador (el motor de DER, por CDN con el
 * SHA pinado): una fila por objetivo. El catálogo (las imágenes, los productos y la jerarquía) lo
 * pasa la app; el componente guarda lo que se le asigna.
 *
 * Atributos
 *   modo             producto | jerarquia   (default producto)
 *   base             la base de datos del navegador   (default iswc-media-assign)
 *   seleccion        el id del objetivo seleccionado
 *   etiquetaGaleria  el título de la galería
 *   etiquetaObjetivos  el título de la lista de objetivos
 *   etiquetaPrevia   el título de la vista previa
 *
 * Propiedades (JSON, sin atributo)
 *   imagenes         las imágenes de la galería
 *   productos        los productos (con su categoría)
 *   jerarquia        los nodos de la jerarquía (con su padre)
 *
 * Eventos
 *   iswc-media-assign-change   detail: { objetivo, imagen, modo, propia }
 *
 * API
 *   asignaciones      las asignaciones guardadas (las leídas de la base de datos)
 *   asignacionActual  la imagen que tiene el objetivo seleccionado y de dónde viene
 *   asignar(imagen)   asigna una imagen al objetivo seleccionado
 *   quitar()          quita la asignación propia del objetivo seleccionado
 *   recargar()        relee las asignaciones de la base de datos del navegador
 *
 * CSS parts: root, objetivos, lista-objetivos, objetivo, galeria, rejilla, imagen, previa,
 *   previa-imagen, pie, quitar, vacio.
 */

registrarTerminos('es', {
  galeria: 'Galería',
  objetivos: 'Objetivos',
  previa: 'Vista previa',
  sinImagenes: 'Sin imágenes',
  sinObjetivos: 'Sin objetivos',
  sinAsignacion: 'Este objetivo no tiene imagen',
  asignada: 'Asignada a este objetivo',
  heredada: 'Heredada de',
  quitar: 'Quitar la asignación',
  modoProducto: 'Por producto',
  modoJerarquia: 'Por jerarquía',
});

const MODOS = ['producto', 'jerarquia'] as const;

const PLANTILLA = document.createElement('template');
PLANTILLA.innerHTML = /* html */ `
  <div class="root" part="root">
    <section class="panel objetivos" part="objetivos">
      <h3 class="titulo" part="titulo-objetivos"></h3>
      <div class="lista" part="lista-objetivos"></div>
      <p class="vacio" part="vacio-objetivos" hidden></p>
    </section>
    <section class="panel galeria" part="galeria">
      <h3 class="titulo" part="titulo-galeria"></h3>
      <div class="rejilla" part="rejilla"></div>
      <p class="vacio" part="vacio-galeria" hidden></p>
    </section>
    <section class="panel previa" part="previa">
      <h3 class="titulo" part="titulo-previa"></h3>
      <figure class="marco-previa">
        <img class="imagen-previa" part="previa-imagen" alt="" />
        <figcaption class="pie" part="pie"></figcaption>
      </figure>
      <button class="quitar" part="quitar" type="button" hidden></button>
    </section>
  </div>
`;

/** Un objetivo de la asignación: un producto o un nodo de la jerarquía. */
type Objetivo = { id: string; nombre: string; padreId?: string; profundidad: number };

/** La imagen que tiene un objetivo: la suya o la heredada de un ancestro. */
type Efectiva = { imagen: MediaImagen; propia: boolean; origen: string };

class IswcMediaAssign extends IswcReactive {
  static override tag = 'iswc-media-assign';
  static override css = css;
  static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
  declare static events: MediaAssignEventos;

  /** `producto` (cada producto con su imagen) o `jerarquia` (la imagen se asigna a un nodo). */
  @prop({ enum: MODOS }) accessor modo: 'producto' | 'jerarquia' = 'producto';

  /** La base de datos del navegador (el motor de DER). */
  @prop() accessor base = 'iswc-media-assign';

  /** El id del objetivo seleccionado (vacío: el primero). */
  @prop() accessor seleccion = '';

  /** El título de la galería (vacío: el texto del idioma). */
  @prop() accessor etiquetaGaleria = '';

  /** El título de la lista de objetivos (vacío: el texto del idioma). */
  @prop() accessor etiquetaObjetivos = '';

  /** El título de la vista previa (vacío: el texto del idioma). */
  @prop() accessor etiquetaPrevia = '';

  /** Las imágenes de la galería. */
  @prop({ type: 'json', attr: false }) accessor imagenes: MediaImagen[] = [];

  /** Los productos (con su categoría: de ella heredan la imagen). */
  @prop({ type: 'json', attr: false }) accessor productos: MediaProducto[] = [];

  /** Los nodos de la jerarquía (con su padre). */
  @prop({ type: 'json', attr: false }) accessor jerarquia: MediaNodo[] = [];

  /** Las asignaciones guardadas (las leídas de la base de datos del navegador). */
  @state() accessor asignaciones: MediaAsignacion[] = [];

  #lista!: HTMLElement;
  #rejilla!: HTMLElement;
  #vacioObjetivos!: HTMLElement;
  #vacioGaleria!: HTMLElement;
  #tituloObjetivos!: HTMLElement;
  #tituloGaleria!: HTMLElement;
  #tituloPrevia!: HTMLElement;
  #imagenPrevia!: HTMLImageElement;
  #pie!: HTMLElement;
  #quitar!: HTMLButtonElement;

  constructor() {
    super();
    const sombra = this.shadowRoot!;
    sombra.appendChild(PLANTILLA.content.cloneNode(true));
    this.#lista = sombra.querySelector('.lista')!;
    this.#rejilla = sombra.querySelector('.rejilla')!;
    this.#vacioObjetivos = sombra.querySelector('[part="vacio-objetivos"]')!;
    this.#vacioGaleria = sombra.querySelector('[part="vacio-galeria"]')!;
    this.#tituloObjetivos = sombra.querySelector('[part="titulo-objetivos"]')!;
    this.#tituloGaleria = sombra.querySelector('[part="titulo-galeria"]')!;
    this.#tituloPrevia = sombra.querySelector('[part="titulo-previa"]')!;
    this.#imagenPrevia = sombra.querySelector('[part="previa-imagen"]')!;
    this.#pie = sombra.querySelector('[part="pie"]')!;
    this.#quitar = sombra.querySelector('[part="quitar"]')!;
    this.#rejilla.addEventListener('keydown', this.#alTeclaGaleria);
    this.#quitar.addEventListener('click', () => void this.quitar());
  }

  /* Ciclo de vida */

  override onConnected(): void {
    void this.#cargarAsignaciones();
    this.#pintar();
  }

  override actualizado(cambios: Map<string, unknown>): void {
    // La base de datos cambia: las asignaciones se releen de ella.
    if (cambios.has('base')) {
      void this.#cargarAsignaciones().then(() => this.#pintar());
      return;
    }
    this.#pintar();
  }

  /* API pública */

  /** Las asignaciones guardadas (las leídas de la base de datos del navegador). */
  get asignacionesGuardadas(): MediaAsignacion[] {
    return this.asignaciones;
  }

  /** La imagen que tiene el objetivo seleccionado: la suya o la heredada de un ancestro. */
  get asignacionActual(): Efectiva | null {
    const objetivo = this.#objetivoActual();
    if (!objetivo) return null;
    return this.#efectiva(objetivo.id);
  }

  /** Asigna una imagen al objetivo seleccionado (la guarda en la base de datos del navegador). */
  async asignar(imagen: string): Promise<void> {
    const objetivo = this.#objetivoActual();
    if (!objetivo || !imagen) return;
    if (!this.imagenes.some((i) => i.id === imagen)) return;
    await this.#guardar(objetivo.id, imagen);
    await this.#cargarAsignaciones();
    this.#pintar();
    this.#avisa(objetivo.id, imagen, true);
  }

  /** Quita la asignación propia del objetivo seleccionado (la heredada sigue igual). */
  async quitar(): Promise<void> {
    const objetivo = this.#objetivoActual();
    if (!objetivo) return;
    const propia = this.asignaciones.find((a) => a.objetivo === objetivo.id);
    if (!propia) return;
    await borrarAsignacion(this.base, objetivo.id);
    await this.#cargarAsignaciones();
    this.#pintar();
    this.#avisa(objetivo.id, '', false);
  }

  /** Relee las asignaciones de la base de datos del navegador. */
  async recargar(): Promise<void> {
    await this.#cargarAsignaciones();
    this.#pintar();
  }

  /* Private */

  async #cargarAsignaciones(): Promise<void> {
    try {
      this.asignaciones = await leerAsignaciones(this.base);
    } catch {
      // Sin motor (o sin base de datos): el componente sigue con lo que ya tenía.
      this.asignaciones = [];
    }
  }

  async #guardar(objetivo: string, imagen: string): Promise<void> {
    try {
      await guardarAsignacion(this.base, objetivo, imagen, this.modo);
    } catch {
      // Sin base de datos: la asignación vive solo en el estado del componente.
      const resto = this.asignaciones.filter((a) => a.objetivo !== objetivo);
      this.asignaciones = [...resto, { objetivo, imagen, modo: this.modo }];
    }
  }

  #avisa(objetivo: string, imagen: string, propia: boolean): void {
    const detail: MediaAssignChangeDetail = { objetivo, imagen, modo: this.modo, propia };
    this.emit('iswc-media-assign-change', detail);
  }

  /** Los objetivos del modo actual: los productos o los nodos de la jerarquía (con su nivel). */
  #objetivos(): Objetivo[] {
    if (this.modo === 'jerarquia') return this.#nodosConNivel(this.jerarquia);
    return this.productos.map((p) => ({ id: p.id, nombre: p.nombre, padreId: p.categoria, profundidad: 0 }));
  }

  /** Los nodos de la jerarquía con su nivel (la sangría del camino). */
  #nodosConNivel(nodos: MediaNodo[]): Objetivo[] {
    const porId = new Map(nodos.map((n) => [n.id, n]));
    const nivel = (id: string, vistos: Set<string>): number => {
      const nodo = porId.get(id);
      if (!nodo || vistos.has(id)) return 0;
      if (!nodo.padreId) return 0;
      const padre = porId.get(nodo.padreId);
      if (!padre) return 0;
      return nivel(nodo.padreId, new Set([...vistos, id])) + 1;
    };
    return nodos.map((n) => ({ id: n.id, nombre: n.nombre, padreId: n.padreId, profundidad: nivel(n.id, new Set()) }));
  }

  /** El objetivo seleccionado (o el primero, si el seleccionado no existe). */
  #objetivoActual(): Objetivo | null {
    const objetivos = this.#objetivos();
    if (!objetivos.length) return null;
    const elegido = objetivos.find((o) => o.id === this.seleccion);
    return elegido ?? objetivos[0]!;
  }

  /** El camino de un objetivo: él, su categoría y los ancestros de la categoría. */
  #cadena(objetivo: Objetivo): string[] {
    const cadena: string[] = [objetivo.id];
    const nodos = new Map(this.jerarquia.map((n) => [n.id, n]));
    let padre = objetivo.padreId;
    const vistos = new Set<string>([objetivo.id]);
    while (padre && !vistos.has(padre)) {
      cadena.push(padre);
      vistos.add(padre);
      const nodo = nodos.get(padre);
      padre = nodo?.padreId;
    }
    return cadena;
  }

  /** La imagen que tiene un objetivo: la suya o la heredada del ancestro más cercano. */
  #efectiva(objetivoId: string): Efectiva | null {
    const objetivo = this.#objetivos().find((o) => o.id === objetivoId);
    if (!objetivo) return null;
    for (const id of this.#cadena(objetivo)) {
      const asignacion = this.asignaciones.find((a) => a.objetivo === id);
      if (!asignacion) continue;
      const imagen = this.imagenes.find((i) => i.id === asignacion.imagen);
      if (!imagen) continue;
      const propia = id === objetivo.id;
      const origen = propia ? objetivo.nombre : this.#nombreDe(id);
      return { imagen, propia, origen };
    }
    return null;
  }

  /** El nombre de un objetivo (un producto o un nodo de la jerarquía). */
  #nombreDe(id: string): string {
    const producto = this.productos.find((p) => p.id === id);
    if (producto) return producto.nombre;
    const nodo = this.jerarquia.find((n) => n.id === id);
    return nodo?.nombre ?? id;
  }

  /** El texto de la imagen: su título o su id. */
  #tituloImagen(imagen: MediaImagen): string {
    return imagen.titulo || imagen.id;
  }

  #pintar(): void {
    const objetivos = this.#objetivos();
    const actual = this.#objetivoActual();
    this.estado('vacio', this.imagenes.length === 0);
    this.estado('sin-objetivos', objetivos.length === 0);
    const efectiva = actual ? this.#efectiva(actual.id) : null;
    this.estado('heredada', !!efectiva && !efectiva.propia);

    this.#tituloObjetivos.textContent = this.etiquetaObjetivos || this.t(this.modo === 'jerarquia' ? 'modoJerarquia' : 'modoProducto');
    this.#tituloGaleria.textContent = this.etiquetaGaleria || this.t('galeria');
    this.#tituloPrevia.textContent = this.etiquetaPrevia || this.t('previa');
    this.#vacioObjetivos.textContent = this.t('sinObjetivos');
    this.#vacioObjetivos.hidden = objetivos.length > 0;
    this.#vacioGaleria.textContent = this.t('sinImagenes');
    this.#vacioGaleria.hidden = this.imagenes.length > 0;

    this.#pintarObjetivos(objetivos, actual);
    this.#pintarGaleria(actual);
    this.#pintarPrevia(actual, efectiva);
  }

  #pintarObjetivos(objetivos: Objetivo[], actual: Objetivo | null): void {
    const nodos: HTMLElement[] = [];
    for (const objetivo of objetivos) {
      const sangria = '— '.repeat(objetivo.profundidad);
      const efectiva = this.#efectiva(objetivo.id);
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'objetivo';
      boton.setAttribute('part', 'objetivo');
      boton.setAttribute('aria-pressed', String(objetivo.id === actual?.id));
      boton.dataset.objetivo = objetivo.id;
      if (efectiva) boton.dataset.asignada = efectiva.imagen.id;
      const nombre = document.createElement('span');
      nombre.className = 'objetivo-nombre';
      nombre.textContent = `${sangria}${objetivo.nombre}`;
      boton.appendChild(nombre);
      if (efectiva) {
        const marca = document.createElement('span');
        marca.className = 'objetivo-marca';
        marca.textContent = efectiva.propia ? '•' : '◦';
        marca.setAttribute('aria-hidden', 'true');
        boton.appendChild(marca);
      }
      boton.addEventListener('click', () => this.#seleccionar(objetivo.id));
      nodos.push(boton);
    }
    this.#lista.replaceChildren(...nodos);
  }

  #pintarGaleria(actual: Objetivo | null): void {
    const efectiva = actual ? this.#efectiva(actual.id) : null;
    const botones: HTMLElement[] = [];
    this.imagenes.forEach((imagen, indice) => {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'imagen';
      boton.setAttribute('part', 'imagen');
      boton.setAttribute('aria-pressed', String(!!efectiva && efectiva.imagen.id === imagen.id));
      boton.tabIndex = indice === 0 ? 0 : -1;
      boton.dataset.imagen = imagen.id;
      const miniatura = document.createElement('img');
      miniatura.className = 'miniatura';
      miniatura.src = imagen.url;
      miniatura.alt = '';
      miniatura.loading = 'lazy';
      const pie = document.createElement('span');
      pie.className = 'imagen-titulo';
      pie.textContent = this.#tituloImagen(imagen);
      boton.append(miniatura, pie);
      boton.addEventListener('click', () => void this.asignar(imagen.id));
      botones.push(boton);
    });
    this.#rejilla.replaceChildren(...botones);
  }

  #pintarPrevia(actual: Objetivo | null, efectiva: Efectiva | null): void {
    if (!actual || !efectiva) {
      this.#imagenPrevia.removeAttribute('src');
      this.#imagenPrevia.alt = '';
      this.#imagenPrevia.hidden = true;
      this.#pie.textContent = actual ? this.t('sinAsignacion') : '';
      this.#quitar.hidden = true;
      return;
    }
    this.#imagenPrevia.hidden = false;
    this.#imagenPrevia.src = efectiva.imagen.url;
    this.#imagenPrevia.alt = this.#tituloImagen(efectiva.imagen);
    this.#pie.textContent = efectiva.propia ? this.t('asignada') : `${this.t('heredada')} ${efectiva.origen}`;
    this.#quitar.textContent = this.t('quitar');
    this.#quitar.hidden = !efectiva.propia;
    this.#quitar.dataset.objetivo = actual.id;
  }

  #seleccionar(id: string): void {
    if (this.seleccion === id) return;
    this.seleccion = id;
    this.#pintar();
  }

  /** El teclado de la galería: las flechas mueven el foco y Enter asigna. */
  #alTeclaGaleria = (evento: KeyboardEvent): void => {
    const teclas = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'];
    if (!teclas.includes(evento.key)) return;
    const botones = [...this.#rejilla.querySelectorAll<HTMLButtonElement>('button.imagen')];
    if (!botones.length) return;
    evento.preventDefault();
    const actual = botones.findIndex((b) => b === this.shadowRoot!.activeElement);
    let siguiente = actual;
    if (evento.key === 'ArrowRight' || evento.key === 'ArrowDown') siguiente = actual + 1;
    if (evento.key === 'ArrowLeft' || evento.key === 'ArrowUp') siguiente = actual - 1;
    if (evento.key === 'Home') siguiente = 0;
    if (evento.key === 'End') siguiente = botones.length - 1;
    if (siguiente < 0) siguiente = botones.length - 1;
    if (siguiente >= botones.length) siguiente = 0;
    for (const boton of botones) boton.tabIndex = -1;
    botones[siguiente]!.tabIndex = 0;
    botones[siguiente]!.focus();
  };
}

define(IswcMediaAssign);
