---
tag: iswc-modifier-picker
tags:
  - iswc-modifier-picker
category: forms
status: public
source: ./modifier-picker.ts
style: ./modifier-picker.scss
preview: ./modifier-picker.json
---
# `<iswc-modifier-picker>`

## Propósito

Los extras (los modificadores) de un producto: los lista con su precio, deja elegir entre un mínimo y un máximo, admite una nota por ítem y suma el precio de los extras al del producto.

Es un Web Component vanilla con Shadow DOM. Los extras y la selección viven en la base de datos del navegador (motor de DER, por CDN con el SHA pinado): el catálogo se lee de ahí y lo elegido (con su nota) se guarda en ella, para que siga puesto al recargar.

## Cuándo usarlo

- El paso de extras de un pedido: la carta, el POS, el QR y el kiosco.
- Cuando el producto tiene extras con precio (queso, bacon, extra salsa) y hay que elegir entre un mínimo y un máximo.
- Cuando cada extra elegido lleva su nota («sin cebolla», «poco picante»).
- Cuando lo elegido tiene que sobrevivir a una recarga (la base de datos del navegador lo recuerda).

## Cuándo no usarlo

- Para la lista de productos con su precio: usa `<iswc-catalog-grid>`.
- Para las líneas del pedido con sus cantidades: usa `<iswc-cart>`.
- Para escribir un importe suelto: usa `<iswc-money-input>`.
- Para crear el catálogo de extras (el alta y sus reglas): esta pieza no crea extras, solo los elige.

## Importación

```js
import './modifier-picker.js';
```

## Ejemplo mínimo

```html
<iswc-modifier-picker
  base="pedido-42"
  product="bisty"
  product-price="25000"
  min="1"
  max="2"
  currency="COP"
  extras='[{"id":"queso","name":"Queso extra","price":3000},{"id":"bacon","name":"Bacon","price":4500}]'></iswc-modifier-picker>
```

## API

### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `base` | string | Nombre de la base DER donde se guarda. Por defecto `iswc-modifier-picker`. |
| `product` | string | La clave del producto (la línea de la que son los extras). Por defecto `default`. |
| `product-price` | number | El precio del producto (lo que suman los extras). Por defecto `0`. |
| `currency` | string | Código de moneda ISO 4217. Por defecto `USD`. |
| `decimals` | number | Decimales del importe (0-6). Por defecto `2`. |
| `min` | number | El mínimo de extras a elegir. Por defecto `0`. |
| `max` | number | El máximo de extras a elegir (`0` = sin máximo). Por defecto `0`. |
| `extras` | json | Los extras (la semilla cuando la base está vacía). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `base` | lectura/escritura | El nombre de la base de datos del navegador. |
| `product` | lectura/escritura | La clave del producto. |
| `productPrice` | lectura/escritura | El precio del producto. |
| `currency` | lectura/escritura | La moneda. |
| `decimals` | lectura/escritura | Los decimales del importe. |
| `min` | lectura/escritura | El mínimo de extras a elegir. |
| `max` | lectura/escritura | El máximo de extras a elegir. |
| `extras` | lectura/escritura | Los extras (la semilla). |
| `extraList` | solo lectura | Los extras que se ven en la lista. |
| `selectedExtras` | solo lectura | Los extras elegidos (con su nota). |
| `extraTotal` | solo lectura | Lo que suman los extras elegidos. |
| `total` | solo lectura | El precio del producto con los extras sumados. |
| `selectionValid` | solo lectura | `true` cuando la selección cumple el mínimo. |

### Slots

Este componente no tiene slots: todo lo que ofrece son sus atributos, sus propiedades y sus eventos.

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-modifier-change` | `{ selected: { id, name, price, note }[]; count: number; min: number; max: number; extraTotal: number; total: number; productPrice: number; currency: string; valid: boolean }` | no |
| `iswc-modifier-apply` | `{ selected: { id, name, price, note }[]; count: number; min: number; max: number; extraTotal: number; total: number; productPrice: number; currency: string; valid: boolean }` | no |

<!-- /eventos -->

- `iswc-modifier-change`: cambió la selección (se eligió o se quitó un extra, o se escribió su nota).
- `iswc-modifier-apply`: se pulsó «Confirmar los extras» (solo si la selección cumple el mínimo).

### Métodos y propiedades públicas

| Método | Uso |
| --- | --- |
| `toggle(id)` | Elige un extra (o lo quita si ya estaba) y avisa. |
| `setExtraNote(id, note)` | Pone la nota de un extra elegido y avisa. |
| `apply()` | Confirma los extras (si la selección es válida) y avisa. |

### CSS parts

| Part | Uso |
| --- | --- |
| `base` | La caja del componente. |
| `list` | La lista de extras. |
| `extra` | Cada extra (la fila). |
| `pick` | La etiqueta con la casilla, el nombre y el precio. |
| `check` | La casilla de cada extra. |
| `name` | El nombre del extra. |
| `price` | El precio del extra (con su moneda). |
| `unavailable` | La marca de un extra que no está disponible. |
| `note` | El campo de la nota del ítem. |
| `summary` | El resumen (producto, extras y total). |
| `total` | La fila del total. |
| `status` | La línea que anuncia el mínimo, el máximo y los extras elegidos (`role="status"`). |
| `apply` | El botón de confirmar los extras. |
| `empty` | El estado sin extras. |

### Custom states

| Estado | Uso |
| --- | --- |
| `vacio` | `:state(vacio)` — no hay extras en la lista. |
| `completo` | `:state(completo)` — la selección cumple el mínimo. |
| `maximo` | `:state(maximo)` — se llegó al máximo de extras. |

### CSS custom properties

Este componente no define tokens propios: usa los tokens `--iswc-*` del kit (el texto, el fondo, el borde, el acento y el foco).

## Comportamiento

- **Lista los extras**: los lee de la base de datos del navegador; si la base está vacía, se siembran con los que llegan en `extras` (el atributo o la propiedad).
- **Elige entre un mínimo y un máximo**: no se puede elegir más de `max` extras (si `max` es `0`, no hay máximo) y la selección no es válida mientras falten extras para llegar a `min`.
- **Anota el ítem**: cada extra elegido tiene su campo de nota (lo que la persona escribe para ese extra).
- **Suma el precio**: lo que suman los extras elegidos se suma al precio del producto (`total` = `productPrice` + `extraTotal`).
- **Guarda lo elegido**: la base de datos del navegador recuerda qué extras están elegidos y sus notas, así que al recargar la página sigue igual (y es por producto: la línea `product`).
- **Teclado**: las casillas y las notas son controles nativos (focuseables con `Tab`, se marcan con el espacio); los extras que no están disponibles están desactivados y no se enfocan.

## Dependencias y componentes relacionados

- [`<iswc-money-input>`](./money-input.md) — el campo de importe (el precio del producto).
- [`<iswc-checkbox>`](./checkbox.md) — la casilla de cada extra (esta pieza usa la casilla nativa del navegador).
- [`<iswc-catalog-grid>`](../catalog/catalog-grid.md) — la carta por la que se elige el producto.

## Accesibilidad

- Cada extra es una casilla nativa dentro de su etiqueta: el lector de pantalla dice el nombre y el precio del extra, y la marca de «No disponible» cuando no está.
- La nota de cada extra elegido tiene su `aria-label` («Nota para …»), así que se sabe de qué extra es.
- La línea del resumen es `role="status"` con `aria-live="polite"`: al elegir o quitar un extra se anuncia cuántos hay, y si falta alguno para el mínimo o si se llegó al máximo.
- El botón de confirmar está desactivado mientras la selección no llegue al mínimo, así que no ofrece una acción que no hace.
- Los importes se formatean con su moneda y con cifras tabulares (las columnas de dinero cuadran).

## Ejemplo avanzado

```html
<iswc-modifier-picker
  id="extras"
  base="pedido-42"
  product="bisty"
  product-price="25000"
  min="1"
  max="3"
  currency="COP"></iswc-modifier-picker>
<script type="module">
  document.querySelector('#extras').addEventListener('iswc-modifier-apply', (e) => {
    console.log(e.detail.selected.map((x) => `${x.name}: ${x.note}`), e.detail.total);
  });
</script>
```

## Errores comunes

- Esperar que `product-price` sea el total: `product-price` es el precio del producto SOLO; el total sale de `total` (o del `detail.total` del evento).
- Poner `max="0"` pensando que no se puede elegir nada: `max` en `0` significa SIN máximo (para dejar elegir ninguno, `min` en `0` y `max` en `0` no acota nada).
- Cambiar `extras` esperando que la lista cambie: si la base de datos del navegador ya tiene extras, manda la base (la prop es la semilla).
- Esperar que la nota se guarde al elegir el extra: la nota se guarda cuando se escribe (evento `iswc-modifier-change`), no al confirmar.

## Reglas para LLM

- La selección se lee de `selectedExtras`; lo que suman los extras, de `extraTotal`; el total, de `total`; si la selección es válida, de `selectionValid`.
- Los eventos ya traen el resumen (`selected`, `count`, `extraTotal`, `total`, `currency`, `valid`): no vuelvas a formatearlo.
- La moneda es un código ISO 4217 en mayúsculas (`COP`, `USD`, `EUR`).
- Un extra es `{ id, name, price, available? }`; `available: false` lo deja sin poder elegir.
- La selección es por producto: la clave `product` decide qué línea es la que se recuerda.

## Fuentes

- [JavaScript](./modifier-picker.ts)
- [Reglas de los extras](./utils/modifier.ts)
- [CSS](./modifier-picker.scss)
- [Preview](./modifier-picker.json)
