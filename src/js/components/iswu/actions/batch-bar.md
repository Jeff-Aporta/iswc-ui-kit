---
tag: iswc-batch-bar
tags:
  - iswc-batch-bar
category: actions
status: public
source: ./batch-bar.ts
style: ./batch-bar.scss
preview: ./batch-bar.json
---
# `<iswc-batch-bar>`

## Propósito

La barra de lo elegido en una lista: cuántos hay, las acciones sobre ellos y soltar. Web Component vanilla con Shadow DOM.

## Cuándo usarlo

En cualquier lista con selección múltiple (mensajes, filas, empresas, tarjetas), junto a la utilidad `seleccion` del kit.

## Cuándo no usarlo

Para la navegación o los accesos fijos de la app (`iswc-shortcut-bar`), ni como menú de un solo elemento (`iswc-context-menu`).

## Importación

```js
import './batch-bar.js';
```

## Ejemplo mínimo

```html
<iswc-batch-bar count="3" actions='[{"id":"borrar","titulo":"Borrar","icono":"mdi:delete"}]'></iswc-batch-bar>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `count` | número | Cuántos hay elegidos. Con 0 la barra no se ve. |
| `actions` | JSON | `[{ id, titulo, icono?, minimo?, maximo? }]`. Fuera de `minimo`/`maximo` el botón sale apagado; una acción mal formada no entra. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `count` | lectura y escritura | refleja el atributo |
| `actions` | lectura y escritura | no refleja |

### Slots

| Slot | Uso |
| --- | --- |
| `default` | controles propios del catálogo, después de las acciones |

### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-batch-action` | `{ id }` | no |
| `iswc-batch-release` | — | no |

### CSS parts

| Part | Uso |
| --- | --- |
| `base` | la barra |
| `count` | el rótulo de cuántos |
| `actions` | el grupo de acciones |
| `action` | cada botón de acción |
| `release` | el botón de soltar |

### Custom states

| Estado | Uso |
| --- | --- |
| `empty` | no hay nada elegido: `:host(:state(empty))` la oculta |

### CSS custom properties

| Propiedad | Uso |
| --- | --- |
| `--iswc-batch-bar-bg` | fondo |
| `--iswc-batch-bar-border` | borde |
| `--iswc-batch-bar-radius` | radio |

## Comportamiento

No guarda la selección ni la suelta por sí sola: avisa con `iswc-batch-release` y la lista decide. Si no caben, las acciones se reparten en varias filas sin empujar el botón de soltar. A 480 px o menos bajan
a una segunda línea. La entrada se anima solo sin `prefers-reduced-motion`.

## Dependencias y componentes relacionados

`<iswc-button>`, `<iswc-icon>` y la utilidad `seleccion` de `core/seleccion` (is-webcomponents).

## Accesibilidad

`role="toolbar"` con nombre; el rótulo de cuántos se anuncia (`aria-live`). Escape suelta; flechas, Inicio y Fin recorren los botones.

## Ejemplo avanzado

```js
const sel = seleccion(lista, { items: '.fila', idDe: (el) => el.dataset.id, alCambiar: (ids) => { barra.count = ids.length; } });
barra.addEventListener('iswc-batch-release', () => sel.soltar());
barra.addEventListener('iswc-batch-action', (e) => ejecutar(e.detail.id, sel.elegidos));
```

## Errores comunes

- Olvidar escuchar `iswc-batch-release`: el botón de soltar no hace nada solo.
- Poner la barra dentro del elemento que scrollea: se pierde al bajar.

## Reglas para LLM

- Toda barra de lote es esta: no se arma otra por catálogo.
- Las acciones van como datos en `actions`; el slot es solo para controles que no son un botón.
- `count` sale de la selección, no se calcula aparte.

## Fuentes

- [`./batch-bar.ts`](./batch-bar.ts) · [`./batch-bar.scss`](./batch-bar.scss)
