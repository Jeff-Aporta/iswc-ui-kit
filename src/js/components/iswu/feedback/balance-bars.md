---
tag: iswc-balance-bars
tags:
  - iswc-balance-bars
category: feedback
status: public
source: ./balance-bars.ts
style: ./balance-bars.scss
preview: ./balance-bars.json
---
# `<iswc-balance-bars>`

## Propósito

Saldos a los dos lados del cero: a la izquierda lo negativo y a la derecha lo positivo. Web Component con Shadow DOM que recibe `items`.

## Cuándo usarlo

Para ver de un vistazo quién debe y a quién le deben, o qué sube y qué baja.

## Cuándo no usarlo

- Para un avance: [`<iswc-progress-ring>`](progress-ring.md).
- Para series en el tiempo: las gráficas de `iswc-data-kit`.

## Importación

```js
import './balance-bars.js';
```

## Ejemplo mínimo

```html
<iswc-balance-bars negative-label="Recibió de más" positive-label="Le deben" current="a"
  items='[{"key":"a","label":"Norte","value":99700},{"key":"b","label":"Costa","value":-99700}]'></iswc-balance-bars>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `items` | json | Las filas `{ key, label, value }[]`, en el orden en que se pintan. Lo inválido o repetido no entra. |
| `current` | string | La clave de la fila que se destaca (`aria-current`). |
| `negative-label` | string | Qué significa estar a la izquierda. |
| `positive-label` | string | Qué significa estar a la derecha. |
| `label` | string | El nombre de la lista para el lector de pantalla. |

### Slots

No expone.

### Eventos

No emite.

### CSS

Parts: `base`, `head`, `row`, `name`, `track`, `bar`, `value`. Variable: `--iswc-balance-name` (7em), el ancho del nombre.

## Accesibilidad

Es una lista. Cada fila dice su nombre, su valor con signo y el sentido de su lado; la barra es adorno. El color nunca va solo: el lado y el signo dicen lo mismo.
