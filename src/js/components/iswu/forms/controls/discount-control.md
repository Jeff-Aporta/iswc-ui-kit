---
tag: iswc-discount-control
tags:
  - iswc-discount-control
category: forms
status: public
source: ./discount-control.ts
style: ./discount-control.scss
preview: ./discount-control.json
---
# `<iswc-discount-control>`

## Propósito

Los descuentos y las promociones que aplican a un importe: los lista, deja aplicar uno y calcula el importe del descuento y el total que queda.

Es un Web Component vanilla con Shadow DOM. Los descuentos viven en la base de datos del navegador (motor de DER, por CDN con el SHA pinado): la lista se lee de ahí y el descuento aplicado se guarda en ella, para que siga puesto al recargar.

## Cuándo usarlo

- El paso de descuentos de una venta, un pedido o un cobro: lista, aplica y calcula.
- Cuando hay promociones por porcentaje, por monto fijo o con importe mínimo.
- Cuando el descuento aplicado tiene que sobrevivir a una recarga (la base de datos del navegador lo recuerda).

## Cuándo no usarlo

- Para escribir un importe: usa `<iswc-money-input>`.
- Para una tabla de descuentos con muchas columnas: usa `<iswc-data-grid>`.
- Para crear promociones (el alta y las reglas): esta pieza no crea descuentos, solo los aplica.

## Importación

```js
import './discount-control.js';
```

## Ejemplo mínimo

```html
<iswc-discount-control
  base="pedido-42"
  amount="125000"
  currency="COP"
  discounts='[{"id":"promo-casa","name":"Promo de la casa","type":"percent","value":10}]'></iswc-discount-control>
```

## API

### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `base` | string | Nombre de la base DER donde se guarda. Por defecto `iswc-discount-control`. |
| `amount` | number | El importe base al que se aplica el descuento. Por defecto `0`. |
| `currency` | string | Código de moneda ISO 4217. Por defecto `USD`. |
| `decimals` | number | Decimales del importe (0-6). Por defecto `2`. |
| `applied` | string | El id del descuento aplicado. Por defecto, ninguno. |
| `discounts` | json | Los descuentos (la semilla cuando la base está vacía). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `base` | lectura/escritura | El nombre de la base de datos del navegador. |
| `amount` | lectura/escritura | El importe base. |
| `currency` | lectura/escritura | La moneda. |
| `decimals` | lectura/escritura | Los decimales del importe. |
| `applied` | lectura/escritura | El id del descuento aplicado (el atributo lo refleja). |
| `discounts` | lectura/escritura | Los descuentos (la semilla). |
| `appliedId` | solo lectura | El id del descuento aplicado (o `''`). |
| `discountList` | solo lectura | Los descuentos que se ven en la lista. |
| `discountAmount` | solo lectura | Lo que descuenta el descuento aplicado (0 si no hay). |
| `total` | solo lectura | El total después del descuento. |

### Slots

Este componente no tiene slots: todo lo que ofrece son sus atributos, sus propiedades y sus eventos.

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-discount-apply` | `{ id: string; name: string; type: 'percent' \| 'amount'; value: number; amount: number; discount: number; total: number; currency: string }` | no |
| `iswc-discount-remove` | `{ amount: number; discount: number; total: number; currency: string }` | no |

<!-- /eventos -->

- `iswc-discount-apply`: se aplicó un descuento (`discount` es lo que descuenta, `total` lo que queda).
- `iswc-discount-remove`: se quitó el descuento aplicado (`discount` vale 0).

### Métodos y propiedades públicas

| Método | Uso |
| --- | --- |
| `apply(id)` | Aplica un descuento (si es aplicable) y avisa. |
| `removeDiscount()` | Quita el descuento aplicado y avisa. |

### CSS parts

| Part | Uso |
| --- | --- |
| `base` | La caja del componente. |
| `list` | La lista de descuentos (`role="radiogroup"`). |
| `discount` | Cada descuento (el botón). |
| `name` | El nombre del descuento. |
| `value` | El valor del descuento (el porcentaje o el monto). |
| `reason` | El motivo por el que un descuento no se puede aplicar. |
| `summary` | El resumen (importe, descuento y total). |
| `remove` | El botón de quitar el descuento. |
| `status` | La línea que anuncia el descuento aplicado (`role="status"`). |
| `empty` | El estado sin descuentos. |

### Custom states

| Estado | Uso |
| --- | --- |
| `aplicado` | `:state(aplicado)` — hay un descuento aplicado. |
| `vacio` | `:state(vacio)` — no hay descuentos en la lista. |

### CSS custom properties

Este componente no define tokens propios: usa los tokens `--iswc-*` del kit (el texto, el fondo, el borde, el acento y el foco).

## Comportamiento

- **Lista los descuentos**: los lee de la base de datos del navegador; si la base está vacía, se siembran con los que llegan en `discounts` (el atributo o la propiedad).
- **Calcula los aplicables**: un descuento con `minAmount` solo es aplicable si el importe base llega al mínimo; uno con `active: false` no es aplicable nunca. Los que no se pueden aplicar se ven en la lista, desactivados, y dicen por qué.
- **Aplica uno**: al elegir un descuento se calcula lo que descuenta (`percent` = un porcentaje del importe; `amount` = un monto fijo) y el total que queda. El descuento nunca deja el total por debajo de cero.
- **Guarda el aplicado**: la base de datos del navegador recuerda qué descuento está puesto, así que al recargar la página sigue puesto (y el `applied` lo refleja).
- **Quita el descuento**: el botón «Quitar el descuento» lo deja sin aplicar y avisa con `iswc-discount-remove`.
- **Teclado**: los descuentos son botones (focuseables con `Tab`, se activan con `Intro` o el espacio); los que no se pueden aplicar están desactivados y no se enfocan.

## Dependencias y componentes relacionados

- [`<iswc-money-input>`](./money-input.md) — el campo de importe (el `amount` de este componente).
- [`<iswc-card>`](../layout/card.md) — para envolver el resumen en una tarjeta.
- [`<iswc-tag>`](../feedback/tag.md) — para marcar el tipo de descuento.

## Accesibilidad

- La lista es un `role="radiogroup"` y cada descuento un `role="radio"` con su `aria-checked`: el lector de pantalla dice cuál está puesto.
- Cada descuento tiene su `aria-label` con el nombre, el valor y (si no se puede aplicar) el motivo.
- La línea del resumen es `role="status"` con `aria-live="polite"`: al aplicar o quitar un descuento se anuncia el nombre del descuento puesto.
- El botón de quitar está desactivado cuando no hay descuento aplicado, así que no ofrece una acción que no hace.
- Los importes se formatean con su moneda y con cifras tabulares (las columnas de dinero cuadran).

## Ejemplo avanzado

```html
<iswc-discount-control
  id="descuentos"
  base="pedido-42"
  amount="125000"
  currency="COP"></iswc-discount-control>
<script type="module">
  document.querySelector('#descuentos').addEventListener('iswc-discount-apply', (e) => {
    console.log(e.detail.name, e.detail.discount, e.detail.total);
  });
</script>
```

## Errores comunes

- Esperar que `amount` sea el total: `amount` es el importe BASE; el total sale de `total` (o del `detail.total` del evento).
- Poner el símbolo de la moneda en `value`: el valor es un número y la moneda va en `currency`.
- Cambiar `discounts` esperando que la lista cambie: si la base de datos del navegador ya tiene descuentos, manda la base (la prop es la semilla).
- Aplicar un descuento que no es aplicable: el componente lo ignora (no avisa y no cambia nada).

## Reglas para LLM

- El descuento aplicado se lee de `appliedId` (o del atributo `applied`); el importe del descuento, de `discountAmount`; el total, de `total`.
- Los eventos ya traen el resumen (`amount`, `discount`, `total`, `currency`): no vuelvas a formatearlo.
- La moneda es un código ISO 4217 en mayúsculas (`COP`, `USD`, `EUR`).
- Un descuento es `{ id, name, type: 'percent' | 'amount', value, minAmount?, description?, active? }`.
- El descuento nunca puede ser mayor que el importe: el total no baja de cero.

## Fuentes

- [JavaScript](./discount-control.ts)
- [Aritmética del descuento](./utils/discount.ts)
- [CSS](./discount-control.scss)
- [Preview](./discount-control.json)
