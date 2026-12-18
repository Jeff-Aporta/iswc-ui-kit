// @contexto INDICE.md · src/components/media/qrcode.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import css from 'iswc:css';
import { type QrcodeEstado, type QrcodeEventos, type QRInstance, type QRLib } from './schemas.ts';
import { guardarRevocacion, leerRegistro, type RegistroQr, type TablaQr } from './utils/qrcode-tables.js';

/**
 * <iswc-qrcode> — QR en SVG, con su enlace y su caducidad.
 *
 * Tres modos:
 *
 *   libre   el contenido es el atributo `value` (un enlace, un correo, un wifi…).
 *   mesa    el QR es el de una mesa: su enlace, su caducidad y su revocación.
 *   caja    lo mismo, pero el de una caja (la del pick up o la del delivery).
 *
 * En los modos `mesa` y `caja` los datos de la fila (enlace, caducidad y revocación) viven en la
 * base de datos del navegador (el motor de DER, por CDN con el SHA pinado): el atributo `codigo`
 * dice qué fila es y el atributo `base` en qué base de datos está. Si no hay fila, el componente
 * usa los atributos `url`, `caduca` y `revocado` (así la app puede pasarle los datos de su lado).
 *
 * El QR caduca solo (cuando pasa la fecha de caducidad) y caduca antes cuando se revoca: entonces
 * el componente deja de pintar el QR y avisa del estado.
 *
 * El generador de QR (Kazuhiko Arase, MIT) se pide por CDN con la versión fijada.
 *
 * Atributos
 *   value       texto a codificar (modo libre)
 *   level       L | M | Q | H   nivel de corrección   (default L)
 *   cell        tamaño en píxeles de cada módulo   (default 4)
 *   margin      módulos de zona de silencio   (default 2)
 *   fg, bg      color de módulos y fondo   (default currentColor / transparent)
 *   modo        libre | mesa | caja   (default libre)
 *   codigo      el código de la mesa o de la caja   (la fila de la base de datos)
 *   url         el enlace del QR (si no hay fila)
 *   caduca      la caducidad (ISO 8601 o epoch en milisegundos)
 *   revocado    el QR está revocado (caduca)
 *   base        la base de datos del navegador   (default iswc-qrcode)
 *   etiqueta    el nombre visible de la mesa o de la caja
 *
 * Eventos
 *   iswc-render          detail: { svg }
 *   iswc-qrcode-estado   detail: { estado, modo, codigo, contenido, caduca }
 *
 * API
 *   qr.svg           el nodo SVG (o null)
 *   qr.contenido     el texto codificado
 *   qr.estadoQr      'activo' | 'caducado' | 'revocado' | 'vacio'
 *   qr.registro      la fila de la base de datos (o null)
 *   qr.dataURL()     el dataURL del PNG
 *   qr.recargar()    relee la fila de la base de datos
 *   qr.revocar()     revoca el QR (lo deja sin validez)
 *   qr.restaurar()   lo devuelve a la vida
 */
(() => {
  registrarTerminos('es', {
    qrCargando: 'Cargando el generador de QR…',
    qrErrorGenerador: 'No se pudo cargar el generador de QR',
    qrSinContenido: 'El QR no tiene contenido',
    qrCaducado: 'QR caducado',
    qrRevocado: 'QR revocado',
    qrActivo: 'QR activo',
    qrCaducaEl: 'Caduca el',
    qrSinCaducidad: 'Sin caducidad',
    qrVenceEn: 'vence en',
    qrEnlace: 'Enlace',
  });

  const NIVELES = ['L', 'M', 'Q', 'H'] as const;
  const MODOS = ['libre', 'mesa', 'caja'] as const;

  /** El generador de QR (por CDN, con la versión fijada): el primero que responde gana. */
  const CDN_GENERADOR = [
    'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/+esm',
    'https://esm.sh/qrcode-generator@1.4.4',
  ];

  const NS_SVG = 'http://www.w3.org/2000/svg';

  const PLANTILLA = document.createElement('template');
  PLANTILLA.innerHTML = /* html */ `
    <div part="root" class="root">
      <p part="etiqueta" class="etiqueta" hidden></p>
      <div part="canvas" class="canvas"></div>
      <p part="aviso" class="aviso" role="status"></p>
      <p part="caducidad" class="caducidad" hidden></p>
      <p part="enlace" class="enlace" hidden><a part="enlace-texto" class="enlace-texto" target="_blank" rel="noopener"></a></p>
      <output part="status" class="status"></output>
    </div>
  `;

  class IswcQrCode extends IswcReactive {
    static override tag = 'iswc-qrcode';
    static override css = css;
    static override shadowInit: ShadowRootInit | null = { mode: 'open', delegatesFocus: true };
    declare static events: QrcodeEventos;

    /** El texto a codificar (modo libre). */
    @prop() accessor value = '';

    /** El nivel de corrección de errores. */
    @prop({ enum: NIVELES }) accessor level: 'L' | 'M' | 'Q' | 'H' = 'L';

    /** El tamaño del módulo del SVG (en píxeles del SVG). */
    @prop({ type: 'num' }) accessor cell = 4;

    /** La zona de silencio (en módulos). */
    @prop({ type: 'num' }) accessor margin = 2;

    /** El color de los módulos (vacío = el color del texto). */
    @prop() accessor fg = '';

    /** El color del fondo (vacío = transparente). */
    @prop() accessor bg = '';

    /** `libre` (solo contenido), `mesa` o `caja` (con su enlace y su caducidad). */
    @prop({ enum: MODOS }) accessor modo: 'libre' | 'mesa' | 'caja' = 'libre';

    /** El código de la mesa o de la caja (la fila de la base de datos del navegador). */
    @prop() accessor codigo = '';

    /** El enlace del QR (cuando no hay fila en la base de datos). */
    @prop() accessor url = '';

    /** La caducidad (ISO 8601 o epoch en milisegundos; vacío = sin caducidad). */
    @prop() accessor caduca = '';

    /** El QR está revocado (caduca a propósito). */
    @prop({ type: 'bool' }) accessor revocado = false;

    /** La base de datos del navegador (el motor de DER). */
    @prop() accessor base = 'iswc-qrcode';

    /** El nombre visible de la mesa o de la caja. */
    @prop() accessor etiqueta = '';

    /** El generador de QR (se pide una vez). */
    #lib: QRLib | null = null;

    /** La fila de la mesa o de la caja en la base de datos del navegador. */
    #registro: RegistroQr | null = null;

    /** El estado actual del QR. */
    #estado: QrcodeEstado = 'vacio';

    /** El reloj de la caducidad (un segundo). */
    #reloj: number | null = null;

    /** El pintado en curso (no se enciman dos). */
    #pintando = false;

    /** Queda otro pintado pendiente (se hace al terminar el que está en curso). */
    #pendiente = false;

    #lienzo!: HTMLElement;
    #aviso!: HTMLElement;
    #caducidad!: HTMLElement;
    #enlace!: HTMLElement;
    #enlaceTexto!: HTMLAnchorElement;
    #etiqueta!: HTMLElement;
    #estadoTexto!: HTMLElement;

    constructor() {
      super();
      const sombra = this.shadowRoot!;
      sombra.appendChild(PLANTILLA.content.cloneNode(true));
      this.#lienzo = sombra.querySelector('.canvas')!;
      this.#aviso = sombra.querySelector('.aviso')!;
      this.#caducidad = sombra.querySelector('.caducidad')!;
      this.#enlace = sombra.querySelector('.enlace')!;
      this.#enlaceTexto = sombra.querySelector('.enlace-texto')!;
      this.#etiqueta = sombra.querySelector('.etiqueta')!;
      this.#estadoTexto = sombra.querySelector('.status')!;
    }

    override onConnected(): void {
      // El reloj revisa la caducidad cada segundo (el QR caduca solo, sin que nadie lo pida).
      this.#reloj = setInterval(() => this.#tic(), 1000);
      void this.#cargarRegistro();
      void this.#pintar();
    }

    override onDisconnected(): void {
      if (this.#reloj !== null) clearInterval(this.#reloj);
      this.#reloj = null;
    }

    override actualizado(cambios: Map<string, unknown>): void {
      // La fila de la mesa o de la caja se relee cuando cambian su código, su base o su modo.
      if (cambios.has('codigo') || cambios.has('base') || cambios.has('modo')) {
        void this.#cargarRegistro().then(() => this.#pintar());
        return;
      }
      void this.#pintar();
    }

    /** El texto que codifica el QR: el de la fila de la base de datos o el que le pasan. */
    get contenido(): string {
      if (this.modo === 'libre') return this.value;
      return this.#registro?.url || this.url || this.value;
    }

    /** El estado del QR: `activo`, `caducado`, `revocado` o `vacio`. */
    get estadoQr(): QrcodeEstado {
      return this.#estado;
    }

    /** La fila de la mesa o de la caja (la de la base de datos del navegador). */
    get registro(): RegistroQr | null {
      return this.#registro;
    }

    /** El nodo SVG del QR (o `null` si no hay QR pintado). */
    get svg(): SVGSVGElement | null {
      return this.#lienzo.querySelector('svg');
    }

    /** El dataURL del QR rasterizado (`null` si todavía no hay QR). */
    dataURL(type: string = 'image/png'): Promise<string> | null {
      const svg = this.svg;
      if (!svg) return null;
      return new Promise((resolve) => {
        const xml = new XMLSerializer().serializeToString(svg);
        const img = new Image();
        img.onload = () => {
          const cv = document.createElement('canvas');
          cv.width = img.width;
          cv.height = img.height;
          const ctx = cv.getContext('2d');
          if (!ctx) return;
          ctx.drawImage(img, 0, 0);
          resolve(cv.toDataURL(type));
        };
        img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(xml);
      });
    }

    /** Relee la fila de la mesa o de la caja y repinta. */
    async recargar(): Promise<void> {
      await this.#cargarRegistro();
      await this.#pintar();
    }

    /** Revoca el QR: deja de ser válido (la fila queda revocada en la base de datos). */
    async revocar(): Promise<void> {
      await this.#guardarRevocacion(true);
    }

    /** Devuelve el QR a la vida (la fila deja de estar revocada). */
    async restaurar(): Promise<void> {
      await this.#guardarRevocacion(false);
    }

    // ---- private ----

    async #cargarRegistro(): Promise<void> {
      if (this.modo === 'libre' || !this.codigo) {
        this.#registro = null;
        return;
      }
      try {
        this.#registro = await leerRegistro(this.base, this.#tabla(), this.codigo);
      } catch {
        // Sin motor (o sin la fila): el componente sigue con los atributos.
        this.#registro = null;
      }
    }

    async #guardarRevocacion(revocado: boolean): Promise<void> {
      if (this.modo === 'libre' || !this.codigo) {
        this.revocado = revocado;
        return;
      }
      try {
        await guardarRevocacion(this.base, this.#tabla(), this.codigo, revocado, {
          etiqueta: this.etiqueta,
          url: this.url,
          caduca: this.#caducaMs() ?? 0,
        });
      } catch {
        // Sin base de datos: la revocación vive en el atributo.
        this.revocado = revocado;
      }
      await this.#cargarRegistro();
      await this.#pintar();
    }

    #tabla(): TablaQr {
      return this.modo === 'caja' ? 'cajas' : 'mesas';
    }

    async #pintar(): Promise<void> {
      this.#pendiente = true;
      if (this.#pintando) return;
      this.#pintando = true;
      try {
        while (this.#pendiente) {
          this.#pendiente = false;
          await this.#pintarUna();
        }
      } finally {
        this.#pintando = false;
      }
    }

    async #pintarUna(): Promise<void> {
      const contenido = this.contenido;
      const estado = this.#calcularEstado(contenido);
      const cambio = estado !== this.#estado;
      this.#estado = estado;
      this.estado('activo', estado === 'activo');
      this.estado('caducado', estado === 'caducado');
      this.estado('revocado', estado === 'revocado');
      this.estado('vacio', estado === 'vacio');
      const etiqueta = this.#registro?.etiqueta || this.etiqueta;
      this.#etiqueta.hidden = !etiqueta;
      this.#etiqueta.textContent = etiqueta;

      if (estado === 'activo') {
        this.#aviso.textContent = '';
        await this.#dibujar(contenido);
        this.#enlace.hidden = false;
        this.#enlaceTexto.textContent = contenido;
        this.#enlaceTexto.setAttribute('href', contenido);
      } else {
        this.#lienzo.replaceChildren();
        this.#enlace.hidden = true;
        this.#aviso.textContent = estado === 'revocado' ? this.t('qrRevocado') : estado === 'caducado' ? this.t('qrCaducado') : this.t('qrSinContenido');
      }
      this.#pintarCaducidad();
      if (cambio) {
        this.emit('iswc-qrcode-estado', {
          estado,
          modo: this.modo,
          codigo: this.codigo,
          contenido,
          caduca: this.#caducaMs(),
        });
      }
    }

    async #dibujar(contenido: string): Promise<void> {
      const lib = await this.#generador();
      if (!lib) return;
      const nivel = this.level;
      const celda = this.cell > 0 ? this.cell : 4;
      const margen = this.margin >= 0 ? this.margin : 0;
      const tinta = this.fg || 'currentColor';
      const fondo = this.bg || 'transparent';
      let qr: QRInstance;
      try {
        qr = lib(0, nivel);
        qr.addData(contenido);
        qr.make();
      } catch (error) {
        this.#estadoTexto.textContent = String((error as Error)?.message || error);
        return;
      }
      const modulos = qr.getModuleCount();
      const lado = (modulos + margen * 2) * celda;
      const svg = document.createElementNS(NS_SVG, 'svg');
      svg.setAttribute('xmlns', NS_SVG);
      svg.setAttribute('viewBox', `0 0 ${lado} ${lado}`);
      svg.setAttribute('width', String(lado));
      svg.setAttribute('height', String(lado));
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', this.#nombreSvg());
      if (fondo !== 'transparent') {
        const rect = document.createElementNS(NS_SVG, 'rect');
        rect.setAttribute('x', '0');
        rect.setAttribute('y', '0');
        rect.setAttribute('width', String(lado));
        rect.setAttribute('height', String(lado));
        rect.setAttribute('fill', fondo);
        svg.appendChild(rect);
      }
      const camino = document.createElementNS(NS_SVG, 'path');
      let d = '';
      for (let fila = 0; fila < modulos; fila++) {
        for (let columna = 0; columna < modulos; columna++) {
          if (!qr.isDark(fila, columna)) continue;
          d += `M${(columna + margen) * celda},${(fila + margen) * celda}h${celda}v${celda}h-${celda}z`;
        }
      }
      camino.setAttribute('d', d);
      camino.setAttribute('fill', tinta);
      svg.appendChild(camino);
      this.#lienzo.replaceChildren(svg);
      this.emit('iswc-render', { svg });
    }

    async #generador(): Promise<QRLib | null> {
      if (this.#lib) return this.#lib;
      this.#estadoTexto.textContent = this.t('qrCargando');
      for (const url of CDN_GENERADOR) {
        try {
          const mod = (await import(/* @vite-ignore */ url)) as { default?: QRLib } & QRLib;
          const lib = mod.default ?? mod;
          if (typeof lib !== 'function') continue;
          this.#lib = lib;
          this.#estadoTexto.textContent = '';
          return lib;
        } catch {
          // Este CDN no respondió: se prueba el siguiente.
        }
      }
      this.#estadoTexto.textContent = this.t('qrErrorGenerador');
      return null;
    }

    #calcularEstado(contenido: string): QrcodeEstado {
      if (this.revocado || this.#registro?.revocado) return 'revocado';
      const caduca = this.#caducaMs();
      if (caduca !== null && Date.now() >= caduca) return 'caducado';
      if (!contenido) return 'vacio';
      return 'activo';
    }

    #caducaMs(): number | null {
      const bruto = this.#registro?.caduca ?? this.caduca;
      if (bruto === '' || bruto === undefined || bruto === null) return null;
      if (typeof bruto === 'number') return Number.isFinite(bruto) && bruto > 0 ? bruto : null;
      const texto = String(bruto).trim();
      if (!texto) return null;
      if (/^\d+$/.test(texto)) {
        const numero = Number(texto);
        return numero > 0 ? numero : null;
      }
      const fecha = Date.parse(texto);
      return Number.isNaN(fecha) ? null : fecha;
    }

    #tic(): void {
      const estado = this.#calcularEstado(this.contenido);
      if (estado !== this.#estado) {
        void this.#pintar();
        return;
      }
      this.#pintarCaducidad();
    }

    #pintarCaducidad(): void {
      const caduca = this.#caducaMs();
      if (caduca === null) {
        this.#caducidad.hidden = true;
        return;
      }
      this.#caducidad.hidden = false;
      const fecha = this.#formatearFecha(caduca);
      const resto = caduca - Date.now();
      const texto = resto > 0 ? `${this.t('qrCaducaEl')} ${fecha} (${this.t('qrVenceEn')} ${this.#formatearResto(resto)})` : `${this.t('qrCaducaEl')} ${fecha}`;
      this.#caducidad.textContent = texto;
    }

    #formatearFecha(ms: number): string {
      try {
        return new Intl.DateTimeFormat(this.locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(ms));
      } catch {
        return new Date(ms).toISOString();
      }
    }

    #formatearResto(ms: number): string {
      const segundos = Math.max(0, Math.floor(ms / 1000));
      const horas = Math.floor(segundos / 3600);
      const minutos = Math.floor((segundos % 3600) / 60);
      const resto = segundos % 60;
      if (horas > 0) return `${horas} h ${minutos} min`;
      if (minutos > 0) return `${minutos} min`;
      return `${resto} s`;
    }

    #nombreSvg(): string {
      const etiqueta = this.#registro?.etiqueta || this.etiqueta;
      return etiqueta ? `${etiqueta} — ${this.t('qrActivo')}` : this.t('qrActivo');
    }
  }

  define(IswcQrCode);
})();
