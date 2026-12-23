// @contexto INDICE.md · src/components/cart/README.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { type AccionCarrito, type CartEventos, type ConectorCarrito, type LineaCarrito, type TotalesCarrito } from './schemas.ts';
import { formatoMoneda } from '../forms/utils/money.js';
import { calcularTotales, importeDeLinea, normalizarLinea, normalizarLineas, unirLinea } from './utils/carrito.js';
import css from 'iswc:css';

/**
 * `<iswc-cart>` — el carrito: las líneas del pedido, la cantidad de cada una, la nota del ítem y los
 * totales (el subtotal, el descuento y el total).
 *
 * Es un Web Component vanilla con Shadow DOM. Las líneas llegan por la propiedad `lineas` (o por el
 * atributo `lineas`, en JSON), se cambian con los controles de cada línea y el carrito avisa de cada
 * cambio con `iswc-cart-change`. La pieza guarda las líneas en la base de datos del navegador (motor de
 * DER, por CDN con el SHA pinado), para que el carrito vuelva como estaba.
 *
 *   <iswc-cart base="iswc-demo-cart" currency="COP" decimals="0"></iswc-cart>
 *   <script>
 *     const carrito = document.querySelector('iswc-cart');
 *     carrito.anadir({ productoId: 'p1', nombre: 'Bandeja de mariscos', precio: 32000 });
 *   </script>
 *
 * Atributos
 *   lineas      las líneas del carrito, en JSON (por atributo; por propiedad es lo normal).
 *   currency    la moneda de los importes (por defecto 'USD').
 *   decimals    los decimales del importe (por defecto 2).
 *   base        la base de datos del navegador donde se guardan las líneas (vacío = no se guardan).
 *   empty-text  el texto cuando el carrito está vacío.
 *   read-only   solo lectura: las líneas no se pueden cambiar.
 *
 * Propiedades
 *   lineasDelCarrito  LineaCarrito[] — las líneas del carrito.
 *   totales           TotalesCarrito — el subtotal, el descuento y el total.
 *   vacio             boolean — si el carrito no tiene líneas.
 *
 * Slots
 *   empty    lo que se pinta cuando el carrito está vacío.
 *   footer   lo que se pinta debajo de los totales (el botón de cobrar, por ejemplo).
 *
 * Eventos
 *   iswc-cart-change  detail: { lineas, totales, accion } — el carrito cambió.
 *
 * CSS parts: base, lista, linea, linea-nombre, linea-precio, linea-importe, cantidad, boton-menos,
 *            cantidad-campo, boton-mas, boton-nota, nota, nota-campo, boton-quitar, vacio, totales,
 *            subtotal, descuento, total, articulos, acciones, vaciar
 * Custom states: empty (el carrito no tiene líneas)
 */
(() => {
  registrarTerminos('es', {
    carrito: 'Carrito',
    carritoVacio: 'El carrito está vacío',
    subtotal: 'Subtotal',
    descuento: 'Descuento',
    total: 'Total',
    articulos: (n: number) => `${n} ${n === 1 ? 'artículo' : 'artículos'}`,
    mas: (nombre: string) => `Añadir una unidad de ${nombre}`,
    menos: (nombre: string) => `Quitar una unidad de ${nombre}`,
    nota: 'Nota',
    notaDe: (nombre: string) => `Nota de ${nombre}`,
    cantidadDe: (nombre: string) => `Cantidad de ${nombre}`,
    precioDe: (nombre: string) => `Precio de ${nombre}`,
    quitarLinea: (nombre: string) => `Quitar ${nombre}`,
    vaciarCarrito: 'Vaciar el carrito',
  });

  /** El motor de DER se pide por el alias del import map (`@der/navegador`): la página lo resuelve por CDN. */
  const ESPECIFICADOR_DER = '@der/navegador';

  /** La entidad de las líneas (la misma que siembra la página de prueba). */
  const ENTIDAD_LINEAS = {
    plural: 'lineas',
    singular: 'linea',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        productoId: { type: 'string', length: 40 },
        nombre: { type: 'string', length: 80 },
        precio: { type: 'float' },
        cantidad: { type: 'int' },
        nota: { type: 'string', length: 160 },
        descuento: { type: 'float' },
      },
    },
  };

  /** Lo mínimo del motor de DER que usa esta pieza (el motor de navegador). */
type Motor = { abrir(): Promise<void>; listar(plural: string): Promise<Record<string, unknown>[]>; insertar(plural: string, fila: Record<string, unknown>): Promise<Record<string, unknown>>; actualizar(plural: string, id: string, cambios: Record<string, unknown>): Promise<Record<string, unknown> | null>; eliminar(plural: string, id: string): Promise<boolean>; };

  class IswcCart extends IswcReactive {
    static override tag = 'iswc-cart';
    declare static events: CartEventos;
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
    static override deps = ['iswc-icon'];

    /** Las líneas del carrito (la semilla cuando la base de datos está vacía). */
    @prop({ type: 'json', reflect: false }) accessor lineas: LineaCarrito[] = [];

    /** La moneda de los importes. */
    @prop() accessor currency = 'USD';

    /** Los decimales del importe. */
    @prop({ type: 'num' }) accessor decimals = 2;

    /** La base de datos del navegador donde se guardan las líneas (vacío = no se guardan). */
    @prop({ vacio: true }) accessor base = 'iswc-cart';

    /** El texto cuando el carrito está vacío (si no, el del componente). */
    @prop() accessor emptyText = '';

    /** Solo lectura: las líneas no se pueden cambiar. */
    @prop({ type: 'bool' }) accessor readOnly = false;

    /** El modelo en memoria (las líneas del carrito). */
    #modelo: LineaCarrito[] = [];

    /** Las líneas cuya nota está abierta. */
    #notasAbiertas = new Set<string>();

    /** Los identificadores que ya están en la base de datos (para saber qué hay que borrar). */
    #guardadas = new Set<string>();

    /** Si el modelo vino de la base de datos (entonces la base manda sobre la semilla). */
    #desdeBase = false;

    /** El contador de los identificadores nuevos. */
    #contador = 0;

    #motor: Motor | null = null;

    /** El controller de cliente de DER (modo conectado); sin él, el carrito es local. */
    #conector: ConectorCarrito | null = null;

    /** La baja de la suscripción de tiempo real. */
    #baja: (() => void) | null = null;

    /** Las líneas tal como las tiene el servidor (para saber qué insertar, cambiar o quitar). */
    #remotas = new Map<string, string>();

    /** Modo conectado: las líneas viven en el servidor (controller de cliente del carrito de DER) y llegan en tiempo real. */
    async conectar(conector: ConectorCarrito | null): Promise<void> {
      this.#baja?.();
      this.#baja = null;
      this.#conector = conector;
      this.#remotas.clear();
      if (!conector) return;
      this.#aplicarRemotas(await conector.listar(), 'carga');
      this.#baja = conector.suscribir?.((lineas) => this.#aplicarRemotas(lineas, 'remota')) ?? null;
    }

    /** `true` si el carrito está conectado a DER. */
    get conectado(): boolean {
      return this.#conector !== null;
    }

    #aplicarRemotas(lineas: LineaCarrito[], accion: AccionCarrito): void {
      this.#modelo = normalizarLineas(lineas);
      this.#desdeBase = true;
      this.#remotas = new Map(this.#modelo.map((l) => [l.id, JSON.stringify(l)]));
      this.solicitarRender();
      this.#emitir(accion);
    }

    async #sincronizarRemoto(conector: ConectorCarrito): Promise<void> {
      const ids = new Set(this.#modelo.map((l) => l.id));
      for (const linea of this.#modelo) {
        const firma = JSON.stringify(linea);
        const previa = this.#remotas.get(linea.id);
        if (previa === firma) continue;
        if (previa === undefined) await conector.insertar(linea);
        else await conector.actualizar(linea.id, linea);
        this.#remotas.set(linea.id, firma);
      }
      for (const id of [...this.#remotas.keys()]) {
        if (ids.has(id)) continue;
        await conector.eliminar(id);
        this.#remotas.delete(id);
      }
    }

    override onConnected(): void {
      void this.#arrancar();
    }

    override onDisconnected(): void {
      this.#baja?.();
      this.#baja = null;
      this.#motor = null;
    }

    override actualizado(): void {
      this.estado('empty', this.#modelo.length === 0);
    }

    /** Las líneas que llegan en la prop: si la base ya tiene líneas, mandan las de la base. */
    @watch('lineas') alCambiarLineas(): void {
      if (this.#desdeBase) return;
      this.#modelo = normalizarLineas(this.lineas);
      this.solicitarRender();
    }

    // ---- API pública ------------------------------------------------------

    /** Las líneas del carrito (una copia: el que la lee no toca el modelo). */
    get lineasDelCarrito(): LineaCarrito[] {
      return this.#modelo.map((linea) => ({ ...linea }));
    }

    /** Los totales del carrito (el subtotal, el descuento y el total). */
    get totales(): TotalesCarrito {
      return calcularTotales(this.#modelo);
    }

    /** `true` cuando el carrito no tiene líneas. */
    get vacio(): boolean {
      return this.#modelo.length === 0;
    }

    /**
     * Añade una línea. Si el producto ya está en el carrito, la cantidad se suma a la línea que ya había.
     * Devuelve la línea que quedó (o `null` si la línea no valía).
     */
    anadir(linea: Partial<LineaCarrito>): LineaCarrito | null {
      if (this.readOnly) return null;
      const conId = { ...linea, id: String(linea?.id ?? '').trim() || this.#nuevoId() };
      const nueva = normalizarLinea(conId, this.#modelo.length);
      if (!nueva) return null;
      this.#modelo = unirLinea(this.#modelo, nueva);
      this.solicitarRender();
      void this.#guardarLineas();
      this.#emitir('anadida');
      return this.#modelo.find((linea) => linea.id === nueva.id) ?? nueva;
    }

    /** Cambia la cantidad de una línea (a cero, la línea se quita). */
    async setCantidad(id: string, cantidad: number): Promise<void> {
      if (this.readOnly) return;
      const linea = this.#modelo.find((l) => l.id === id);
      if (!linea) return;
      const valor = Math.trunc(Number(cantidad));
      if (!Number.isFinite(valor) || valor < 1) {
        await this.quitar(id);
        return;
      }
      if (valor === linea.cantidad) return;
      this.#modelo = this.#modelo.map((l) => (l.id === id ? { ...l, cantidad: valor } : l));
      this.solicitarRender();
      // El aviso va con el cambio, no con el guardado: quien lo escucha ve la linea como queda.
      this.#emitir('cantidad');
      await this.#guardarLineas();
    }

    /** Pone la nota de una línea (la nota del ítem). */
    async setNota(id: string, nota: string): Promise<void> {
      if (this.readOnly) return;
      const linea = this.#modelo.find((l) => l.id === id);
      if (!linea) return;
      const texto = String(nota ?? '').trim();
      if (texto === (linea.nota ?? '')) return;
      this.#modelo = this.#modelo.map((l) => (l.id === id ? { ...l, nota: texto || undefined } : l));
      this.solicitarRender();
      // El aviso va con el cambio, no con el guardado: quien lo escucha ve la linea como queda.
      this.#emitir('nota');
      await this.#guardarLineas();
    }

    /** Quita una línea del carrito. */
    async quitar(id: string): Promise<void> {
      if (this.readOnly) return;
      if (!this.#modelo.some((l) => l.id === id)) return;
      this.#modelo = this.#modelo.filter((l) => l.id !== id);
      this.#notasAbiertas.delete(id);
      this.solicitarRender();
      // El aviso va con el cambio, no con el guardado: quien lo escucha ve la linea como queda.
      this.#emitir('eliminada');
      await this.#guardarLineas();
    }

    /** Vacía el carrito (todas las líneas fuera). */
    async limpiar(): Promise<void> {
      if (this.readOnly) return;
      if (!this.#modelo.length) return;
      this.#modelo = [];
      this.#notasAbiertas.clear();
      this.solicitarRender();
      // El aviso va con el cambio, no con el guardado: quien lo escucha ve el carrito como queda.
      this.#emitir('limpiado');
      await this.#guardarLineas();
    }

    // ---- vista ------------------------------------------------------------

    override render(): Resultado | null {
      const totales = this.totales;
      return html`
        <div class="base" part="base">
          <ul class="lista" part="lista" role="list" aria-label=${this.t('carrito')}>
            ${repetir(this.#modelo, (l: LineaCarrito) => l.id, (l: LineaCarrito) => this.#plantillaLinea(l))}
          </ul>
          <div class="vacio" part="vacio" ?hidden=${!this.vacio}>
            <slot name="empty">${this.emptyText || this.t('carritoVacio')}</slot>
          </div>
          <div class="totales" part="totales" role="status" aria-live="polite">
            <div class="total" part="subtotal">
              <span class="total-etiqueta">${this.t('subtotal')}</span>
              <span class="total-valor">${this.#importe(totales.subtotal)}</span>
            </div>
            <div class="total" part="descuento" ?hidden=${totales.descuento <= 0}>
              <span class="total-etiqueta">${this.t('descuento')}</span>
              <span class="total-valor">-${this.#importe(totales.descuento)}</span>
            </div>
            <div class="total total-final" part="total">
              <span class="total-etiqueta">${this.t('total')}</span>
              <span class="total-valor">${this.#importe(totales.total)}</span>
            </div>
            <p class="articulos" part="articulos">${this.t('articulos', totales.articulos)}</p>
          </div>
          <div class="acciones" part="acciones">
            <button
              class="vaciar"
              part="vaciar"
              type="button"
              ?hidden=${this.vacio}
              ?disabled=${this.readOnly}
              @click=${this.#vaciar}
            >${this.t('vaciarCarrito')}</button>
            <slot name="footer"></slot>
          </div>
        </div>`;
    }

    // ---- privados ---------------------------------------------------------

    /** La línea de un producto (con sus controles). */
    #plantillaLinea(linea: LineaCarrito): Resultado {
      const moneda = linea.moneda ?? this.currency;
      const notaAbierta = this.#notasAbiertas.has(linea.id);
      // La nota se ve si se ha abierto o si la línea ya trae texto (una nota guardada no se esconde).
      const notaVisible = notaAbierta || Boolean(linea.nota);
      return html`
        <li class="linea" part="linea" data-id=${linea.id}>
          <div class="linea-info">
            <span class="linea-nombre" part="linea-nombre" aria-label=${this.t('precioDe', linea.nombre)}>${linea.nombre}</span>
            <span class="linea-precio" part="linea-precio">${this.#importe(linea.precio, moneda)}</span>
          </div>
          <div class="cantidad" part="cantidad">
            <button
              class="boton boton-menos"
              part="boton-menos"
              type="button"
              ?disabled=${this.readOnly}
              aria-label=${this.t('menos', linea.nombre)}
              @click=${() => this.#cambiarCantidad(linea, -1)}
            ><iswc-icon icon="mdi:minus" aria-hidden="true"></iswc-icon></button>
            <input
              class="cantidad-campo"
              part="cantidad-campo"
              type="number"
              inputmode="numeric"
              min="1"
              step="1"
              .value=${String(linea.cantidad)}
              ?readonly=${this.readOnly}
              aria-label=${this.t('cantidadDe', linea.nombre)}
              @change=${(e: Event) => this.#ponerCantidad(linea, e)}
            >
            <button
              class="boton boton-mas"
              part="boton-mas"
              type="button"
              ?disabled=${this.readOnly}
              aria-label=${this.t('mas', linea.nombre)}
              @click=${() => this.#cambiarCantidad(linea, 1)}
            ><iswc-icon icon="mdi:plus" aria-hidden="true"></iswc-icon></button>
          </div>
          <span class="linea-importe" part="linea-importe">${this.#importe(importeDeLinea(linea), moneda)}</span>
          <button
            class="boton boton-nota"
            part="boton-nota"
            type="button"
            ?disabled=${this.readOnly}
            aria-expanded=${String(notaAbierta)}
            aria-label=${this.t('notaDe', linea.nombre)}
            @click=${() => this.#abrirNota(linea.id)}
          >${this.t('nota')}</button>
          <div class="nota" part="nota" ?hidden=${!notaVisible}>
            <input
              class="nota-campo"
              part="nota-campo"
              type="text"
              .value=${linea.nota ?? ''}
              ?readonly=${this.readOnly}
              aria-label=${this.t('notaDe', linea.nombre)}
              @change=${(e: Event) => this.#ponerNota(linea, e)}
            >
          </div>
          <button
            class="boton boton-quitar"
            part="boton-quitar"
            type="button"
            ?disabled=${this.readOnly}
            aria-label=${this.t('quitarLinea', linea.nombre)}
            @click=${() => this.quitar(linea.id)}
          ><iswc-icon icon="mdi:close" aria-hidden="true"></iswc-icon></button>
        </li>`;
    }

    /** El importe con su moneda. */
    #importe(valor: number, moneda?: string): string {
      return formatoMoneda(valor, moneda ?? this.currency, this.locale, this.decimals);
    }

    /** Un identificador nuevo para una línea. */
    #nuevoId(): string {
      this.#contador += 1;
      return `linea-${Date.now().toString(36)}-${this.#contador}`;
    }

    /** Suma o resta una unidad (si la cantidad llega a cero, la línea se quita). */
    #cambiarCantidad(linea: LineaCarrito, delta: number): void {
      void this.setCantidad(linea.id, linea.cantidad + delta);
    }

    /** La cantidad que se escribe en el campo de la línea. */
    #ponerCantidad(linea: LineaCarrito, e: Event): void {
      const campo = e.target as HTMLInputElement | null;
      const valor = Number(campo?.value ?? 0);
      void this.setCantidad(linea.id, Number.isFinite(valor) ? valor : 1);
    }

    /** La nota que se escribe en el campo de la línea. */
    #ponerNota(linea: LineaCarrito, e: Event): void {
      const campo = e.target as HTMLInputElement | null;
      void this.setNota(linea.id, campo?.value ?? '');
    }

    /** Abre (o cierra) la nota de una línea. */
    #abrirNota(id: string): void {
      if (this.readOnly) return;
      if (this.#notasAbiertas.has(id)) this.#notasAbiertas.delete(id);
      else this.#notasAbiertas.add(id);
      this.solicitarRender();
    }

    /** Vacía el carrito (el botón). */
    #vaciar = (): void => {
      void this.limpiar();
    };

    /** Avisa de que el carrito cambió. */
    #emitir(accion: AccionCarrito): void {
      this.emit('iswc-cart-change', {
        lineas: this.lineasDelCarrito,
        totales: this.totales,
        accion,
      });
    }

    // ---- los datos --------------------------------------------------------

    /** Arranca: lee las líneas de la base de datos y, si no hay, siembra las que llegan en la prop. */
    async #arrancar(): Promise<void> {
      if (this.#conector) return;
      const motor = await this.#abrirMotor();
      this.#motor = motor;
      if (!motor) {
        this.#modelo = normalizarLineas(this.lineas);
        this.solicitarRender();
        return;
      }
      const guardadas = await motor.listar(ENTIDAD_LINEAS.plural);
      if (guardadas.length) {
        this.#modelo = normalizarLineas(guardadas.map((fila) => this.#lineaDeFila(fila)));
        this.#desdeBase = true;
        for (const fila of guardadas) this.#guardadas.add(String(fila['id'] ?? ''));
        this.solicitarRender();
        this.#emitir('carga');
        return;
      }
      this.#modelo = normalizarLineas(this.lineas);
      await this.#guardarLineas();
      this.solicitarRender();
    }

    /** Abre el motor de DER (si la página no lo trae, el carrito sigue en memoria). */
    async #abrirMotor(): Promise<Motor | null> {
      if (!this.base) return null;
      try {
        const mod = (await import(ESPECIFICADOR_DER)) as { crearMotorNavegador?: (opciones: unknown) => Motor };
        if (typeof mod.crearMotorNavegador !== 'function') return null;
        const motor = mod.crearMotorNavegador({ base: this.base, entidades: [ENTIDAD_LINEAS] });
        await motor.abrir();
        return motor;
      } catch {
        return null;
      }
    }

    /** Una línea tal como está en la base de datos. */
    #lineaDeFila(fila: Record<string, unknown>): LineaCarrito {
      return {
        id: String(fila['id'] ?? ''),
        productoId: String(fila['productoId'] ?? '') || undefined,
        nombre: String(fila['nombre'] ?? ''),
        precio: Number(fila['precio'] ?? 0),
        cantidad: Number(fila['cantidad'] ?? 1),
        nota: String(fila['nota'] ?? '') || undefined,
        descuento: Number(fila['descuento'] ?? 0) || undefined,
      };
    }

    /** Guarda las líneas del modelo en la base de datos (y borra las que ya no están). */
    async #guardarLineas(): Promise<void> {
      if (this.#conector) {
        try {
          await this.#sincronizarRemoto(this.#conector);
        } catch {
          /* el servidor no respondió: el estado sigue en memoria y el siguiente cambio reintenta */
        }
        return;
      }
      const motor = this.#motor;
      if (!motor) return;
      for (const linea of this.#modelo) {
        const fila = {
          id: linea.id,
          productoId: linea.productoId ?? '',
          nombre: linea.nombre,
          precio: linea.precio,
          cantidad: linea.cantidad,
          nota: linea.nota ?? '',
          descuento: linea.descuento ?? 0,
        };
        try {
          const guardado = await motor.actualizar(ENTIDAD_LINEAS.plural, linea.id, fila);
          if (!guardado) await motor.insertar(ENTIDAD_LINEAS.plural, fila);
          this.#guardadas.add(linea.id);
        } catch {
          /* el motor puede estar cerrado: el estado sigue en memoria */
        }
      }
      for (const id of [...this.#guardadas]) {
        if (this.#modelo.some((linea) => linea.id === id)) continue;
        try {
          await motor.eliminar(ENTIDAD_LINEAS.plural, id);
        } catch {
          /* el motor puede estar cerrado: el estado sigue en memoria */
        }
        this.#guardadas.delete(id);
      }
    }
  }

  define(IswcCart);
})();
