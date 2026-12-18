---
tag: iswc-split-bill
tags:
  - iswc-split-bill
category: checkout
status: public
source: ./split-bill.ts
style: ./split-bill.scss
preview: ./split-bill.json
---
# `<iswc-split-bill>`

## Propósito

La división de la cuenta: en partes iguales o por monto, y el reparto del total entre las personas.

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`): los importes de cada persona se escriben en un `<iswc-money-input>` (el campo del catálogo).

## Cuándo usarlo

- La cuenta de una mesa que se divide entre los comensales.
- Cuando el reparto es en partes iguales o cada persona escribe lo que paga.

## Cuándo no usarlo

- Para el total del cobro y la forma de pago: usa `<iswc-checkout-sheet>` (que compone las piezas del cobro).
- Para el descuento: usa `<iswc-discount-control>`.
- Para las líneas del pedido: usa `<iswc-cart>`.

## Importación

```js
import './split-bill.js';
```

## Ejemplo mínimo

```html
<iswc-split-bill total="85000" currency="COP" decimals="0" people="4"></iswc-split-bill>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `total` | number | El total que se reparte. Por defecto `0`. |
| `mode` | string | `equal` (por defecto) o `amount` (por monto). |
| `people` | number | El número de personas (1-20). Por defecto `2`. |
| `names` | string | Los nombres de las personas, separados por comas. |
| `montos` | string | Los importes escritos (en modo monto), separados por comas. |
| `currency` | string | Código de moneda ISO 4217. Por defecto `USD`. |
| `decimals` | number | Decimales del importe (0-6). Por defecto `2`. |
| `base` | string | La base de datos del navegador donde se guarda el estado (vacío = no se guarda). Por defecto `iswc-split-bill`. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `total` | lectura/escritura | El total que se reparte. |
| `mode` | lectura/escritura | El modo (`equal` o `amount`). |
| `people` | lectura/escritura | El número de personas. |
| `names` | lectura/escritura | Los nombres de las personas. |
| `montos` | lectura/escritura | Los importes escritos (separados por comas). |
| `currency` | lectura/escritura | La moneda. |
| `decimals` | lectura/escritura | Los decimales del importe. |

| `reparto` | solo lectura | La parte de cada persona (`{ nombre, monto }[]`). |
| `asignado` | solo lectura | Lo que ya está asignado. |
| `pendiente` | solo lectura | Lo que falta por asignar. |
| `resumen` | solo lectura | El reparto completo (lo que viaja en el aviso). |

### Slots

El componente no tiene slots.

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-split-bill-change` | `{ mode, total, personas, reparto, asignado, pendiente, currency, decimals }` | Cambió el reparto (el modo, las personas, el total o lo que se escribió). |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `setAmount(indice, monto)` | Pone el importe de una persona (solo en modo monto). |
| `completar()` | Reparte lo que falta en partes iguales entre los que no han puesto nada. |

### CSS parts

| Part | Qué es |
| --- | --- |
| `base` | El contenedor del componente. |
| `cabecera` | La fila del total, los modos y las personas. |
| `total` | El bloque del total. |
| `total-valor` | El total con su moneda. |
| `modos` | El grupo de los dos modos. |
| `modo` | Cada botón de modo. |
| `personas` | La etiqueta del número de personas. |
| `personas-campo` | El campo del número de personas. |
| `reparto` | La lista de las personas. |
| `parte` | Cada persona de la lista. |
| `parte-nombre` | El nombre de la persona. |
| `parte-campo` | El campo de importe de la persona. |
| `parte-monto` | El importe que le toca (en modo igual). |
| `resumen` | La línea con lo asignado y lo que falta. |
| `resumen-asignado` | Lo que ya está asignado. |
| `resumen-pendiente` | Lo que falta por asignar. |
| `completar` | El botón de completar el reparto. |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `equal` | El reparto es en partes iguales. |
| `amount` | El reparto es por monto. |
| `pending` | Falta importe por asignar. |
| `zero` | El total es cero. |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-space-m` | el del kit | El espacio entre las filas. |
| `--iswc-radius` | el del kit | El radio de la caja. |
| `--iswc-radius-sm` | el del kit | El radio de las filas y de los botones. |
| `--iswc-accent` | el del kit | El color del modo elegido y del botón de completar. |
| `--iswc-color-warning` | el del kit | El color de lo que falta por asignar. |

### Integración con formularios

El componente no es un control de formulario: entrega el reparto en el evento `iswc-split-bill-change` (y en la propiedad `resumen`).

## Comportamiento

1. **En modo partes iguales** el total se reparte en partes que suman EXACTAMENTE el total: el resto (la unidad decimal que no se divide) se reparte entre las primeras personas. Con `total="85000"` y `people="3"`, las partes son 28334, 28333 y 28333.
2. **En modo por monto** cada persona escribe lo que paga (en un `<iswc-money-input>`) y el resumen dice lo que falta (`pendiente`). Si lo que se escribió se pasa del total, el pendiente es negativo.
3. **El botón de completar** reparte lo que falta en partes iguales entre los que NO han puesto nada (si todos han puesto algo, se reparte entre todos).
4. **El número de personas** es un entero entre 1 y 20: al cambiarlo, el reparto se rehace (y en modo monto, los importes se ajustan a las personas que hay).
5. **Los nombres** son una lista separada por comas (`names="Ana,Luis"`); los que faltan se nombran «Persona 1», «Persona 2»…
6. **El estado se guarda**: el modo, las personas y los importes se escriben en la base de datos del navegador (motor de DER, por CDN con el SHA pinado) y se recuperan al volver. Lo que el anfitrión puso en los atributos manda sobre lo guardado.

## Dependencias y componentes relacionados

- `<iswc-money-input>` — el campo de importe (aquí vive la aritmética del dinero).
- `<iswc-checkout-sheet>` — la hoja de cobro (compone el cobro entero).
- `<iswc-cart>` — las líneas del pedido que se van a repartir.

## Accesibilidad

- Los dos modos son un `radiogroup` con `role="radio"` y `aria-checked`.
- El número de personas es un `input type="number"` con su `<label>`.
- Cada importe tiene su campo con etiqueta (el nombre de la persona).
- El resumen es `role="status"` con `aria-live="polite"`: lo que falta se anuncia al cambiar.
- La lista es una `<ul>` con un `<li>` por persona (el reparto se lee en orden).

## Ejemplo avanzado

```html
<iswc-split-bill
  id="division"
  total="85000"
  currency="COP"
  decimals="0"
  people="3"
  names="Ana,Luis,Marta"
  mode="amount"
></iswc-split-bill>
<script>
  document.getElementById('division').addEventListener('iswc-split-bill-change', (e) => {
    console.log(e.detail.reparto, e.detail.pendiente);
  });
</script>
```

## Errores comunes

- Esperar que las partes sean decimales exactos: el reparto es de céntimos (lo que no se divide se reparte entre los primeros).
- Escribir los importes con una coma decimal: la lista de `montos` y de `names` usa la coma como separador (los importes van con punto).
- Confundir `total` (lo que se reparte) con `pendiente` (lo que falta por asignar).
- Poner el estado en un atributo `base` distinto por cada persona: la base es la de la cuenta.

## Reglas para LLM

- El componente ya reparte el total: no calcules la parte de cada persona en el consumidor.
- `iswc-split-bill-change` trae `reparto` (la parte de cada persona), `asignado` y `pendiente`.
- El reparto igual suma EXACTAMENTE el total (con céntimos): si necesitas más decimales, cambia `decimals`.
- Los importes se escriben en un `<iswc-money-input>`: el componente los pide al loader (no lo importes a mano).
- El estado se guarda solo si `base` no está vacío.

## Fuentes

- [JavaScript](./split-bill.ts)
- [Aritmética del reparto](./utils/split-bill.ts)
- [CSS](./split-bill.scss)
- [Preview](./split-bill.json)
