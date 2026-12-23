// @contexto INDICE.md · src/js/components/iswu/cart/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswu/cart`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */


/**
 * cart.schemas.ts — tipos de `<iswc-cart>`.
 */

/** Una línea del carrito (un producto con su cantidad y su nota). */
export type LineaCarrito = { /** Identificador estable de la línea (la lista lo usa para no perder el DOM). */ id: string; /** El producto de la línea (opcional; si no, la línea es su propia identidad). */ productoId?: string; /** El nombre que se ve. */ nombre: string; /** El precio de una unidad. */ precio: number; /** Cuántas unidades hay (siempre una o más). */ cantidad: number; /** La nota del ítem (opcional). */ nota?: string; /** El descuento de la línea, en importe (opcional). */ descuento?: number; /** La moneda de la línea (opcional; si no, la del componente). */ moneda?: string; };

/** Los totales del carrito. */
export type TotalesCarrito = { /** La suma de las líneas, antes de los descuentos. */ subtotal: number; /** La suma de los descuentos de las líneas. */ descuento: number; /** Lo que hay que cobrar (el subtotal menos el descuento). */ total: number; /** Las unidades que hay en el carrito. */ articulos: number; /** Cuántas líneas tiene el carrito. */ lineas: number; };

/** Por qué cambió el carrito (lo dice el evento). */
export type AccionCarrito = | 'carga' | 'anadida' | 'cantidad' | 'nota' | 'descuento' | 'eliminada' | 'limpiado' | 'remota';

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type CartEventos = { /** El carrito cambió (una línea, su cantidad, su nota o los totales). */ 'iswc-cart-change': { lineas: LineaCarrito[]; totales: TotalesCarrito; accion: AccionCarrito }; };

/** El contrato mínimo del controller de cliente del carrito de DER (listar, insertar, actualizar, eliminar y, si hay tiempo real, suscribir). */
export type ConectorCarrito = {
  /** Las líneas que hay ahora en el servidor. */
  listar: () => Promise<LineaCarrito[]>;
  /** Crea una línea. */
  insertar: (linea: LineaCarrito) => Promise<unknown>;
  /** Cambia una línea. */
  actualizar: (id: string, linea: LineaCarrito) => Promise<unknown>;
  /** Quita una línea. */
  eliminar: (id: string) => Promise<unknown>;
  /** Tiempo real: avisa con las líneas completas cada vez que otro cliente cambia el carrito; devuelve la baja. */
  suscribir?: (alCambiar: (lineas: LineaCarrito[]) => void) => () => void;
};
