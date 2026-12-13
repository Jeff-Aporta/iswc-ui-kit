---
tag: iswc-checkout-sheet
tags:
  - iswc-checkout-sheet
category: checkout
status: public
source: ./checkout-sheet.ts
style: ./checkout-sheet.scss
preview: ./checkout-sheet.json
---
# `<iswc-checkout-sheet>`

## Propósito

La hoja de cobro: la forma de pago, el descuento, la propina y el resumen (el consumo, el descuento, la propina y el total).

Es un Web Component vanilla con Shadow DOM, construido sobre la aritmética del dinero de `<iswc-money-input>` (de ahí viene el importe con su moneda).

## Cuándo usarlo

- El cobro de un pedido (un punto de venta, una carta digital, un kiosco o un delivery).
- Cuando hay que elegir cómo se paga, aplicar un descuento, dejar la propina y ver lo que hay que cobrar.

## Cuándo no usarlo

- Para las líneas del pedido: usa `<iswc-cart>` (la hoja de cobro viene después).
- Para elegir un producto: usa `<iswc-catalog-grid>`.
- Para la lista de descuentos y promociones que se pueden aplicar: usa `<iswc-discount-control>` (esta hoja aplica un descuento, no lista el catálogo de descuentos).

## Importación

```js
import './checkout-sheet.js';
```

## Ejemplo mínimo

```html
<iswc-checkout-sheet id="cobro" consumo="125000" currency="COP" decimals="0"></iswc-checkout-sheet>
<script>
  document.querySelector('#cobro').addEventListener('iswc-checkout-pay', (e) => console.log('a cobrar', e.detail.total));
</script>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `consumo` | number | El consumo que se cobra (la base de todo). Por defecto `0`. |
| `currency` | string | La moneda de los importes. Por defecto `USD`. |
| `decimals` | number | Los decimales del importe. Por defecto `2`. |
| `metodos` | string (JSON) | Las formas de pago: `[{ "id": "efectivo", "nombre": "Efectivo", "nota": "…" }]`. Si no llegan, son efectivo, tarjeta y transferencia. |
| `metodo` | string | El identificador de la forma de pago elegida. |
| `descuento` | number | El descuento aplicado (un importe; nunca mayor que el consumo). Por defecto `0`. |
| `propina` | number | La propina por importe. Por defecto `0`. |
| `propina-porcentaje` | number | La propina por porcentaje (cero si la propina es un importe). Por defecto `0`. |
| `base` | string | La base de datos del navegador donde se guarda el estado (vacío = no se guarda). Por defecto `iswc-checkout-sheet`. |
| `read-only` | boolean | Solo lectura: no se puede cobrar ni cambiar nada. |
| `pay-label` | string | El texto del botón de cobrar (si no, el del componente). |
| `locale` | string | El locale del importe (el del documento, por defecto). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `resumen` | solo lectura | El consumo, el descuento, la propina y el total (`ResumenCobro`). |
| `total` | solo lectura | Lo que hay que cobrar. |
| `metodosDisponibles` | solo lectura | Las formas de pago de la lista (`MetodoPago[]`). |
| `metodoActual` | solo lectura | La forma de pago elegida (`MetodoPago` o `null`). |

Un método es `{ id, nombre, nota? }`: el `id` es estable (es lo que se guarda), el `nombre` es lo que se ve y la `nota` es una pista.

#### Slots

| Slot | Uso |
| --- | --- |
| `footer` | Lo que se pinta al lado del botón de cobrar (el botón de imprimir, por ejemplo). |

#### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-checkout-pay` | `{ consumo, descuento, propina, total, base, currency, metodo, metodoNombre }` | no |
| `iswc-checkout-change` | `{ accion, resumen, metodo }` | no |

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->
<!-- /eventos -->

#### Métodos y propiedades públicas

| Método | Qué hace |
| --- | --- |
| `setMetodo(id)` | Elige la forma de pago (la que no está en la lista no cambia nada). |
| `aplicarDescuento(monto)` | Aplica un descuento (un importe; nunca mayor que el consumo). |
| `quitarDescuento()` | Quita el descuento. |
| `setPropina(monto)` | Pone la propina por importe (la porcentaje se quita). |
| `setPropinaPorcentaje(porcentaje)` | Pone la propina por porcentaje (cero deja la propina por importe). |
| `pagar()` | Cobra: avisa con `iswc-checkout-pay` (devuelve `false` si no hay consumo o si es de solo lectura). |

#### CSS parts

| Part | Uso |
| --- | --- |
| `base` | El contenedor de todo. |
| `metodos` | El grupo de las formas de pago. |
| `metodo` | Cada forma de pago. |
| `metodo-radio` | El radio de cada forma de pago. |
| `metodo-nombre` | El nombre de la forma de pago. |
| `descuento` | La fila del descuento. |
| `descuento-campo` | El campo del descuento (`<iswc-money-input>`). |
| `quitar` | El botón que quita el descuento. |
| `propina` | La fila de la propina. |
| `propina-campo` | El campo de la propina (`<iswc-tips-input>`). |
| `resumen` | La caja del resumen. |
| `resumen-consumo` | La fila del consumo. |
| `resumen-descuento` | La fila del descuento (se esconde si no hay descuento). |
| `resumen-propina` | La fila de la propina (se esconde si no hay propina). |
| `resumen-total` | La fila del total. |
| `pagar` | El botón de cobrar. |
| `footer` | La fila de los botones de abajo. |

#### Custom states

| Estado | Uso |
| --- | --- |
| `discounted` | Hay descuento aplicado: `:state(discounted)`. |
| `tipped` | Hay propina: `:state(tipped)`. |
| `zero` | El consumo es cero (no hay nada que cobrar): `:state(zero)`. |

#### CSS custom properties

El componente no declara ninguno: usa los tokens del kit.

### Integración con formularios

No es un control de formulario: no aporta `name` ni `value` al `<form>`.

## Comportamiento

- Las formas de pago son las que llegan en `metodos`; si la lista está vacía, son efectivo, tarjeta y transferencia.
- El descuento se escribe en el campo de importe (`<iswc-money-input>`) y se aplica solo, mientras se escribe; nunca puede ser mayor que el consumo.
- La propina se elige en el campo de propina (`<iswc-tips-input>`): por porcentaje (con las sugerencias) o por importe.
- La propina por porcentaje se calcula sobre el consumo menos el descuento, y la propina nunca pasa de esa base (sin consumo no hay propina).
- Los dos campos son los del catálogo (`<iswc-money-input>` y `<iswc-tips-input>`): la hoja no reimplementa ninguno.
- El total es el consumo menos el descuento más la propina.
- Cada cambio avisa con `iswc-checkout-change` (qué pasó: `carga`, `metodo`, `descuento`, `propina` o `pago`).
- Al cobrar avisa con `iswc-checkout-pay` (el consumo, el descuento, la propina, el total y la forma de pago).
- El estado (la forma de pago, el descuento y la propina) se guarda en la base de datos del navegador (motor de DER, por CDN con el SHA pinado): al volver, la hoja está como estaba. Con `base=""` no se guarda nada.
- Si el anfitrión pone el atributo (`descuento`, `propina`, `propina-porcentaje` o `metodo`), manda sobre lo que hay en la base de datos.
- Con `read-only` los controles quedan deshabilitados y no se puede cobrar.

## Dependencias y componentes relacionados

- [`<iswc-cart>`](../cart/cart.md): las líneas del pedido que se cobran.
- [`<iswc-money-input>`](../forms/money-input.md): el campo del descuento (el importe con su moneda).
- [`<iswc-tips-input>`](../forms/tips-input.md): el campo de la propina (por porcentaje o por importe).
- [`<iswc-discount-control>`](../forms/discount-control.md): la lista de descuentos y promociones que se pueden aplicar (esta hoja aplica el descuento que ya está elegido).
- `<iswc-button>`: el botón del kit (el de cobrar puede ser el del kit si la hoja se usa sin este componente).

## Accesibilidad

- El shadow delega el foco (`delegatesFocus: true`): el primer control del componente recibe el foco.
- Las formas de pago son un grupo de radios dentro de un `fieldset` con su `legend`: se recorren con las flechas y se eligen con el espacio.
- El descuento y la propina son los campos del catálogo: traen su etiqueta, su ayuda y su foco.
- El campo de la propina trae sus modos (porcentaje o importe) y sus sugerencias, con el teclado de siempre.
- El resumen vive en una región `role="status"` (`aria-live="polite"`): el cambio del total se anuncia sin robarle el foco a quien está en un campo.
- El botón de cobrar queda deshabilitado cuando no hay consumo (no hay nada que cobrar).

## Ejemplo avanzado

```html
<iswc-checkout-sheet id="cobro" base="iswc-demo-checkout" consumo="125000" currency="COP" decimals="0"></iswc-checkout-sheet>
<script>
  const hoja = document.querySelector('#cobro');
  hoja.addEventListener('iswc-checkout-change', (e) => console.log('cambió', e.detail.accion, e.detail.resumen.total));
  hoja.addEventListener('iswc-checkout-pay', (e) => console.log('a cobrar', e.detail.total, 'por', e.detail.metodoNombre));
</script>
```

## Errores comunes

- Esperar que la hoja calcule el consumo: el consumo lo pone quien la usa (el carrito, la comanda o la orden).
- Confundir la propina por porcentaje con la de importe: si hay porcentaje, el importe se recalcula (y el campo queda en solo lectura).
- Poner un descuento mayor que el consumo: se acota al consumo.
- Guardar el estado en su propia base de datos: la pieza ya guarda en la del navegador (la propiedad `base`).

## Reglas para LLM

- Reusar este componente antes de inventar una hoja de cobro.
- El consumo, la moneda y los decimales los pone el anfitrión; la hoja solo calcula el descuento, la propina y el total.
- Los textos del componente salen de `t()`; el del botón de cobrar se puede cambiar con `pay-label`.
- Los importes son números: el formato lo pone la hoja (con su moneda y sus decimales).

## Fuentes

- [JavaScript](./checkout-sheet.ts)
- [Reglas del cobro (sin DOM)](./utils/checkout.ts)
- [CSS](./checkout-sheet.scss)
- [Preview](./checkout-sheet.json)
