---
tag: iswc-cart
tags:
  - iswc-cart
category: cart
status: public
source: ./cart.ts
style: ./cart.scss
preview: ./cart.json
---
# `<iswc-cart>`

## Propósito

El carrito: las líneas del pedido con su cantidad y su nota por ítem, y los totales (el subtotal, el descuento y el total).

Es un Web Component vanilla con Shadow DOM, construido sobre la aritmética del dinero de `<iswc-money-input>` (de ahí viene el importe con su moneda).

## Cuándo usarlo

- El pedido en curso de un punto de venta, de una carta digital o de un kiosco.
- Cuando hay que tocar las cantidades, anotar un ítem y ver los totales al momento.

## Cuándo no usarlo

- Para el cobro (la forma de pago, la propina y el pago): usa `<iswc-checkout-sheet>`.
- Para elegir un producto: usa `<iswc-catalog-grid>` (el carrito es lo que viene después).
- Para una tabla de datos con muchas columnas: usa `<iswc-data-grid>`.

## Importación

```js
import './cart.js';
```

## Ejemplo mínimo

```html
<iswc-cart id="carrito" currency="COP" decimals="0"></iswc-cart>
<script>
  document.querySelector('#carrito').anadir({ productoId: 'p1', nombre: 'Bandeja de mariscos', precio: 32000 });
</script>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `lineas` | string (JSON) | Las líneas del carrito: `[{ "id": "l1", "productoId": "p1", "nombre": "…", "precio": 0, "cantidad": 1, "nota": "…", "descuento": 0 }]`. |
| `currency` | string | La moneda de los importes. Por defecto `USD`. |
| `decimals` | number | Los decimales del importe. Por defecto `2`. |
| `base` | string | La base de datos del navegador donde se guardan las líneas (vacío = no se guardan). Por defecto `iswc-cart`. |
| `empty-text` | string | El texto cuando el carrito está vacío. |
| `read-only` | boolean | Solo lectura: las líneas no se pueden cambiar. |
| `locale` | string | El locale del importe (el del documento, por defecto). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `lineasDelCarrito` | solo lectura | Las líneas del carrito (`LineaCarrito[]`). |
| `totales` | solo lectura | El subtotal, el descuento y el total (`TotalesCarrito`). |
| `vacio` | solo lectura | `true` cuando el carrito no tiene líneas. |

Una línea es `{ id, productoId?, nombre, precio, cantidad, nota?, descuento?, moneda? }`: `id` es estable (la lista lo usa para no perder el DOM), `precio` es el de una unidad, `cantidad` es siempre una o más, `descuento` es el importe que se resta de la línea (nunca mayor que el importe de la línea) y `moneda` sustituye a la del componente para esa línea.

#### Slots

| Slot | Uso |
| --- | --- |
| `empty` | Lo que se pinta cuando el carrito está vacío (si no, el texto del componente). |
| `footer` | Lo que se pinta debajo de los totales (el botón de cobrar, por ejemplo). |

#### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-cart-change` | `{ lineas: LineaCarrito[]; totales: TotalesCarrito; accion: AccionCarrito }` | no |

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->
<!-- /eventos -->

#### CSS parts

| Part | Uso |
| --- | --- |
| `base` | El contenedor de todo. |
| `lista` | La lista de líneas. |
| `linea` | Cada línea del carrito. |
| `linea-nombre` | El nombre del producto de la línea. |
| `linea-precio` | El precio de una unidad. |
| `linea-importe` | El importe de la línea (con su descuento). |
| `cantidad` | El grupo de los controles de la cantidad. |
| `boton-menos` | El botón que quita una unidad. |
| `cantidad-campo` | El campo donde se escribe la cantidad. |
| `boton-mas` | El botón que añade una unidad. |
| `boton-nota` | El botón que abre (o cierra) la nota del ítem. |
| `nota` | La fila de la nota. |
| `nota-campo` | El campo donde se escribe la nota del ítem. |
| `boton-quitar` | El botón que quita la línea. |
| `vacio` | El aviso de que el carrito está vacío. |
| `totales` | La caja de los totales. |
| `subtotal` | La fila del subtotal. |
| `descuento` | La fila del descuento (se esconde si no hay descuento). |
| `total` | La fila del total. |
| `articulos` | El aviso de cuántos artículos hay. |
| `acciones` | La fila de los botones de abajo. |
| `vaciar` | El botón que vacía el carrito. |

#### Custom states

| Estado | Uso |
| --- | --- |
| `empty` | El carrito no tiene líneas: `:state(empty)`. |

#### CSS custom properties

El componente no declara ninguno: usa los tokens del kit.

### Integración con formularios

No es un control de formulario: no aporta `name` ni `value` al `<form>`.

## Comportamiento

- Las líneas se pintan en el orden en que llegan; cada una con su nombre, su precio de unidad y su importe.
- La cantidad se cambia con los botones (`-` y `+`) o escribiéndola en el campo: a cero, la línea se quita.
- La nota del ítem se escribe en el campo que abre el botón «Nota»; la nota se guarda al salir del campo.
- La fila de la nota no se ve hasta que se abre con el botón «Nota» (o si la línea ya trae texto: una nota guardada no se esconde).
- Los importes salen con el formateador de moneda del kit (`Intl`): los miles siempre van separados (`8.000 COP`, `32.000 COP`).
- El descuento en cero no se muestra (la fila entera se oculta).
- El subtotal es la suma de las líneas antes de los descuentos; el descuento es la suma de los descuentos de las líneas; el total es el subtotal menos el descuento.
- El descuento de una línea nunca puede ser mayor que el importe de esa línea.
- Cada cambio avisa con `iswc-cart-change` (las líneas, los totales y qué pasó: `anadida`, `cantidad`, `nota`, `eliminada`, `limpiado`, `remota` o `carga`).
- `anadir()` suma la cantidad a la línea que ya tenía el producto, si la había.
- Las líneas se guardan en la base de datos del navegador (motor de DER, por CDN con el SHA pinado): al volver, el carrito está como estaba. Con `base=""` no se guarda nada.
- Modo conectado a DER: `await carrito.conectar(conector)` con el controller de cliente del plugin de carrito (`listar`, `insertar`, `actualizar`, `eliminar` y, para el tiempo real, `suscribir(alCambiar) => baja`). Las líneas pasan a ser las del servidor, cada cambio local se escribe por el conector y cada aviso de tiempo real reemplaza las líneas y emite `iswc-cart-change` con `accion: 'remota'`. Con `conectar(null)` vuelve al modo local. La baja se hace al salir del DOM. `conectado` dice en qué modo está.
- Con `read-only` los controles quedan deshabilitados y el carrito solo se lee.

## Dependencias y componentes relacionados

- [`<iswc-money-input>`](../forms/money-input.md): la aritmética del importe con su moneda.
- [`<iswc-catalog-grid>`](../catalog/catalog-grid.md): de dónde salen los productos que se añaden.
- [`<iswc-discount-control>`](../forms/discount-control.md): la lista de descuentos y promociones que se pueden aplicar (el del carrito es el que ya lleva la línea).
- `<iswc-input>`: el campo de texto del kit (el que se puede usar en el pie del carrito).
- `<iswc-icon>`: los íconos de los botones de cantidad (`mdi:minus`, `mdi:plus`) y el de quitar la línea (`mdi:close`).

## Accesibilidad

- El shadow delega el foco (`delegatesFocus: true`): el primer control del componente recibe el foco.
- Las líneas son una lista (`role="list"`) y cada línea un elemento de lista (`role="listitem"`).
- Los botones de la cantidad y de la nota llevan su `aria-label` con el nombre del producto («Añadir una unidad de Lomo a la parrilla»).
- El campo de la cantidad es un `<input type="number">` con su etiqueta (y `readonly` cuando el carrito es de solo lectura).
- El botón de la nota lleva `aria-expanded`, y el campo de la nota se abre y se cierra con él.
- Los totales viven en una región `role="status"` (`aria-live="polite"`): el cambio del total se anuncia sin robarle el foco a quien está en el campo de la cantidad.
- El aviso del carrito vacío es texto visible (se puede sustituir por el slot `empty`).

## Ejemplo avanzado

```html
<iswc-cart id="carrito" base="iswc-demo-cart" currency="COP" decimals="0"></iswc-cart>
<script>
  const carrito = document.querySelector('#carrito');
  carrito.addEventListener('iswc-cart-change', (e) => {
    console.log('total', e.detail.totales.total, 'por', e.detail.accion);
  });
</script>
```

## Errores comunes

- Confundir el precio de la línea con su importe: `precio` es el de una unidad; el importe lo calcula el componente.
- Poner la cantidad en cero y esperar que la línea se quede: a cero, la línea se quita.
- Esperar un evento por cada pulsación: el aviso sale cuando el cambio está guardado (la cantidad, la nota y el alta de la línea).
- Guardar el carrito en su propia base de datos: la pieza ya guarda en la del navegador (la propiedad `base`).

## Reglas para LLM

- Reusar este componente antes de inventar una lista de líneas de pedido.
- Las líneas van por la propiedad `lineas` (o por el atributo `lineas`, en JSON) y se cambian con `anadir`, `setCantidad`, `setNota`, `quitar` y `limpiar`.
- `id` de cada línea es obligatorio y estable: la lista lo usa para conservar el DOM.
- El descuento de una línea es un importe (no un porcentaje) y nunca pasa del importe de la línea.
- El descuento global y la propina son de `<iswc-checkout-sheet>`: el carrito solo calcula los de sus líneas.
- Los textos del componente salen de `t()`; el que no se puede cambiar es el que está en el `.json`.

## Fuentes

- [JavaScript](./cart.ts)
- [Reglas del carrito (sin DOM)](./utils/carrito.ts)
- [CSS](./cart.scss)
- [Preview](./cart.json)
