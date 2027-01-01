---
tag: iswc-price
tags:
  - iswc-price
category: feedback
status: public
source: ./price.ts
style: ./price.scss
preview: ./price.json
---
# `<iswc-price>`

## Propósito

Un precio en su moneda y, pequeño, lo que equivale en otra. Web Component con Shadow DOM.

## Cuándo usarlo

Planes, productos y totales que se cobran en una moneda y se enseñan también en la local.

## Cuándo no usarlo

- Para escribir un importe: [`<iswc-money-input>`](../forms/money-input.md).
- Para convertir monedas: no convierte, el equivalente llega calculado.

## Importación

```js
import './price.js';
```

## Ejemplo mínimo

```html
<iswc-price amount="30" currency="USD" suffix="al mes" alt-amount="119700" alt-currency="COP" alt-suffix="hoy"></iswc-price>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `amount` | string | El precio. Vacío o no numérico: no se escribe nada. |
| `currency` | string | El código de su moneda. Vale uno que Intl no conoce (USDT). |
| `suffix` | string | Lo que sigue al precio: «al mes». |
| `alt-amount` | string | El equivalente, ya calculado. Sin él no sale la segunda línea. |
| `alt-currency` | string | El código de la moneda del equivalente. |
| `alt-suffix` | string | Lo que sigue al equivalente: «hoy». |
| `zero-label` | string | Lo que se escribe si el precio es 0: «Gratis». |

### Slots

No expone.

### Eventos

No emite.

### CSS

Parts: `base`, `amount`, `currency`, `suffix`, `alt`. Variable: `--iswc-price-size` (2.25em).

## Accesibilidad

Es texto corrido: el lector de pantalla lee el precio, su moneda y el equivalente, en ese orden.
