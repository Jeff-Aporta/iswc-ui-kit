---
tag: iswc-order-void
tags:
  - iswc-order-void
category: ventas
status: public
source: ./order-void.ts
style: ./order-void.scss
preview: ./order-void.json
---
# `<iswc-order-void>`

## Propósito

Anula una orden cerrada y reinicia sus pagos: pide un motivo **obligatorio**, avisa de lo que va a pasar
y deja la orden anulada con sus pagos de nuevo en `pendiente` (para volver a cobrarlos). Es un Web
Component vanilla con Shadow DOM, sobre el molde reactivo del kit (`IswcReactive`).

## Cuándo usarlo

En la ficha de una orden ya cobrada (la pantalla de la venta, la del ticket): la persona ve el aviso,
escribe por qué y anula. La orden anulada se puede volver a cobrar.

## Cuándo no usarlo

Para cancelar una orden que todavía no se cobró: eso es cerrar la orden (`iswc-checkout-sheet`). Para
anular una compra a un proveedor: eso es otra cosa (`iswc-purchase-order`, en la LIB de datos). Para
pedir una confirmación simple sin motivo: `iswc-confirm-modal`.

## Importación

```js
import './order-void.js';
```

## Ejemplo mínimo

```html
<iswc-order-void
  orden='{"id":"O-1","estado":"cerrada","total":42000}'
  pagos='[{"id":"p1","metodo":"tarjeta","monto":42000,"estado":"pagado"}]'
></iswc-order-void>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `orden` | JSON | La orden que se anula: `{"id","estado","total"}`. |
| `pagos` | JSON | Los pagos de la orden: `[{"id","metodo","monto","estado"}]`. |
| `motivo` | string | El motivo de la anulación (obligatorio). |
| `base` | string | La base de datos del navegador donde se guarda la anulación (vacío = no se guarda). |
| `currency` | string | La moneda de los importes (por defecto `USD`). |
| `decimals` | number | Los decimales de los importes (por defecto 2). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `orden` | lectura/escritura | La orden que se anula (el atributo `orden`). |
| `pagos` | lectura/escritura | Los pagos de la orden (el atributo `pagos`). |
| `motivo` | lectura/escritura | El motivo de la anulación. |
| `base` | lectura/escritura | La base de datos del navegador. |
| `currency` | lectura/escritura | La moneda de los importes. |
| `decimals` | lectura/escritura | Los decimales de los importes. |
| `ordenActual` | lectura | La orden que se ve ahora (la que puso la app). |
| `pagosActuales` | lectura | Los pagos que se ven ahora (los que se reinician al anular). |
| `estadoOrden` | lectura | El estado de la orden: `abierta`, `cerrada` o `anulada`. |
| `total` | lectura | El total de la orden. |
| `totalPagado` | lectura | Lo que ya se ha cobrado. |
| `puedeAnular` | lectura | Si la orden se puede anular ahora mismo. |
| `anulada` | lectura | Si la orden ya quedó anulada. |

### Slots

| Slot | Uso |
| --- | --- |
| `aviso` | El texto del aviso (lo que dice la app). |

### Eventos

| Evento | Descripción |
| --- | --- |
| `iswc-order-void` | La orden quedó anulada (`{ orden, motivo, pagos, fecha }`). |
| `iswc-order-void-load` | Se cargó el estado de la anulación (`{ orden, anulada, motivo, fecha }`). |
| `iswc-order-void-blocked` | La orden no se pudo anular (`{ orden, reason }`). |

<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswc-order-void');
el.addEventListener('iswc-order-void', (e) => {
  console.log('anulada', e.detail.orden, e.detail.motivo, e.detail.pagos);
});
```

</details>

### Métodos y propiedades públicas

| Método | Qué hace |
| --- | --- |
| `anular()` | Anula la orden (reinicia sus pagos y guarda el motivo). |

### CSS parts

| Part | Uso |
| --- | --- |
| `base` | La caja de la anulación. |
| `header` | La cabecera con la orden, su estado y su total. |
| `order-id` | El identificador de la orden. |
| `order-state` | El estado de la orden. |
| `total` | El total de la orden. |
| `payments` | La lista de pagos. |
| `payment` | La fila de un pago. |
| `payment-method` | La forma de pago. |
| `payment-amount` | El importe del pago. |
| `payment-state` | El estado del pago. |
| `notice` | El aviso (lo que va a pasar, o lo que pasó). |
| `reason` | El campo del motivo. |
| `void-button` | El botón de anular. |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `anulada` | La orden ya quedó anulada. |
| `bloqueada` | La orden no está cerrada (no se puede anular). |
| `sin-motivo` | Se intentó anular sin un motivo válido. |
| `guardando` | Se está guardando la anulación. |

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--iswc-bg-elev` | Fondo de la caja. |
| `--iswc-border` | Borde de la caja y de las filas de pago. |
| `--iswc-text` | Texto de la pieza. |
| `--iswc-text-soft` | Texto secundario (el estado del pago). |
| `--iswc-accent` | Color del botón de anular. |
| `--iswc-color-warning` | Color del aviso previo. |
| `--iswc-color-danger` | Color del aviso de orden bloqueada. |
| `--iswc-color-success` | Color del aviso de orden anulada. |
| `--iswc-warning-soft` | Fondo del aviso previo. |
| `--iswc-danger-soft` | Fondo del aviso de orden bloqueada. |
| `--iswc-success-soft` | Fondo del aviso de orden anulada. |
| `--iswc-radius-sm` | Radio de las esquinas. |

### Integración con formularios

No declara integración form-associated propia: el motivo es un campo del shadow (`iswc-input`), no un
valor de `FormData`.

## Comportamiento

Solo se anula una orden **cerrada**: si la orden está abierta o ya fue anulada, el botón no está y la
pieza avisa de que no se puede anular (y emite `iswc-order-void-blocked`).

El motivo es **obligatorio**: sin él (o con menos de cinco caracteres) la anulación no sale, el campo
pinta su error (`aria-invalid`) y el foco vuelve al campo. Con motivo, la orden queda `anulada`, sus
pagos vuelven a `pendiente` (se pueden cobrar otra vez) y la pieza emite `iswc-order-void` con el
motivo, los pagos reiniciados y la fecha.

El aviso es lo que dice la persona antes de anular: avisa de que los pagos se reinician y de que no se
puede deshacer. Cuando la orden ya quedó anulada, el aviso pasa a decir que se anuló, con la fecha y el
motivo.

La anulación se guarda en la base de datos del navegador (el motor de DER, por CDN con el SHA pinado):
una fila por orden con el motivo, la fecha y los pagos que quedaron reiniciados. Al cargar, si la orden
ya estaba anulada, la pieza lo muestra así (y avisa con `iswc-order-void-load`).

## Dependencias y componentes relacionados

- [`../forms/utils/money.ts`](../forms/utils/money.ts) — el formato de los importes.
- [Base de datos del navegador](../../../base/der-navegador.ts) — el motor de DER del navegador.
- [`../checkout/checkout-sheet.md`](../checkout/checkout-sheet.md) — la hoja de cobro (la que hace los pagos).
- [`../feedback/confirm-modal.md`](../feedback/confirm-modal.md) — la confirmación sin motivo.

Tags del módulo: `<iswc-order-void>`.

## Accesibilidad

El aviso es un `role="status"` con `aria-live="polite"`: la anulación se anuncia sin interrumpir. El
motivo es un `iswc-input` con etiqueta, `required` y su texto de error (`aria-invalid` cuando falta). El
boton de anular es un `<button>` de verdad: se opera con el teclado (Tab y Enter o Espacio) y cuando la
orden no se puede anular queda deshabilitado (`aria-disabled` lo pone la pieza al reflejar el estado).
Cuando falta el motivo, el foco vuelve al campo del motivo.

## Ejemplo avanzado

```html
<iswc-order-void
  base="iswc-app"
  orden='{"id":"O-42","estado":"cerrada","total":98500}'
  pagos='[{"id":"p1","metodo":"tarjeta","monto":98500,"estado":"pagado"}]'
>
  <span slot="aviso">La orden se anula y vuelve a la cola de cobro.</span>
</iswc-order-void>
```

## Errores comunes

- Usar el tag sin importar el módulo primero.
- Anular sin motivo: la pieza no lo deja (el motivo es obligatorio).
- Anular una orden que no está cerrada: la pieza no lo deja.
- Crear una entidad DER nueva para la anulación: la entidad vive UNA sola vez en `utils/order-void-der.ts`.
- Pintar los pagos reiniciados a mano en la app: la pieza ya los reinicia y los dice en el evento.

## Reglas para LLM

- Reusar componente y dependencias antes de implementación paralela.
- Mantener nombres exactos de tags y API.
- Booleano se activa por presencia; no usar `attr="false"` salvo contrato explícito.
- Leer callers/shared antes de cambiar; corregir raíz común.
- No modificar API basándose solo en preview.
- El motivo es obligatorio: nunca lo pongas por defecto ni lo adines.
- Los datos se leen y se guardan por el motor de DER del navegador (por CDN con el SHA pinado).

## Fuentes

- [JavaScript](./order-void.ts)
- [CSS](./order-void.scss)
- [Preview](./order-void.json)
