---
tag: iswc-prep-checklist
tags:
  - iswc-prep-checklist
category: kds
status: public
source: ./prep-checklist.ts
style: ./prep-checklist.scss
preview: ./prep-checklist.json
---
# `<iswc-prep-checklist>`

## Propósito

El checklist de preparación de un plato: los puntos de su receta, con los que ya están hechos marcados.

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`): los puntos de la receta se leen de la base de datos del navegador y se marcan con una casilla de verdad.

## Cuándo usarlo

- En la cocina, junto a la comanda, para saber qué falta del plato.
- Cuando la receta del plato tiene sus puntos de preparación (salsa, corte, cocción, emplatado).

## Cuándo no usarlo

- Para la comanda entera con su cronómetro: usa `<iswc-kds-board>`.
- Para escribir la receta (el escandallo): usa la pieza de recetas de la app.

## Importación

```js
import './prep-checklist.js';
```

## Ejemplo mínimo

```html
<iswc-prep-checklist recipe="hamburguesa"></iswc-prep-checklist>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `base` | string | La base de datos del navegador donde se lee la receta (vacío = solo la propiedad). Por defecto `iswc-prep-checklist`. |
| `recipe` | string | El id de la receta (el plato) que se lee de la base de datos. |
| `points` | json | Los puntos de la receta (la semilla cuando no hay base de datos). |
| `dish` | string | El nombre del plato (si no viene de la base de datos). |
| `readonly` | boolean | Si los puntos se pueden marcar. Por defecto, sí (se apaga con la propiedad `readOnly`). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `base` | lectura/escritura | La base de datos del navegador. |
| `recipe` | lectura/escritura | El id de la receta que se lee. |
| `points` | lectura/escritura | Los puntos de la receta (en JSON). |
| `dish` | lectura/escritura | El nombre del plato. |
| `readOnly` | lectura/escritura | Si los puntos se pueden marcar. |

| `checklist` | solo lectura | Los puntos de la receta (`{ id, text, done, order, note }[]`). |
| `plate` | solo lectura | El nombre del plato que se está pintando. |
| `recipeId` | solo lectura | El id de la receta que se está pintando. |
| `progress` | solo lectura | El avance (`{ done, total }`). |
| `complete` | solo lectura | Si la receta está completa. |

### Slots

El componente no tiene slots.

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-prep-checklist-load` | `{ recipe, dish, points }` | Se cargó la receta (de la base de datos o de la propiedad). |
| `iswc-prep-checklist-change` | `{ recipe, dish, point, done, doneCount, total }` | Se marcó (o se desmarco) un punto de la receta. |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `toggle(pointId, done?)` | Marca un punto (o lo desmarca, si no se dice lo contrario). |
| `markAll()` | Marca todos los puntos de la receta. |
| `reset()` | Desmarca todos los puntos de la receta. |

### CSS parts

| Part | Qué es |
| --- | --- |
| `base` | El contenedor del componente. |
| `cabecera` | La fila del plato y del avance. |
| `plato` | El nombre del plato. |
| `progreso` | El avance (cuántos puntos están hechos). |
| `puntos` | La lista de los puntos de la receta. |
| `punto` | Cada punto de la receta. |
| `punto-etiqueta` | La etiqueta del punto (la casilla y su texto). |
| `punto-caja` | La casilla de marcado. |
| `punto-texto` | El texto del punto. |
| `punto-nota` | La nota del punto (el modo de cocción, la cantidad…). |
| `vacio` | Lo que se pinta cuando la receta no tiene puntos. |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `loading` | Está leyendo la base de datos del navegador. |
| `empty` | La receta no tiene puntos de preparación. |
| `complete` | Todos los puntos de la receta están hechos. |
| `readonly` | Los puntos no se pueden marcar. |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-space-m` | el del kit | El espacio alrededor de la caja. |
| `--iswc-space-s` | el del kit | El espacio entre la cabecera y la lista. |
| `--iswc-radius` | el del kit | El radio de la caja. |
| `--iswc-accent` | el del kit | El color de la casilla marcada. |
| `--iswc-text-dim` | el del kit | El color del texto de un punto hecho. |

### Integración con formularios

El componente no es un control de formulario: entrega el avance en el evento `iswc-prep-checklist-change` (y en las propiedades `progress` y `complete`).

## Comportamiento

1. **La receta manda**: los puntos salen de la base de datos del navegador (motor de DER, por CDN con el SHA pinado) de las tablas `recetas` (el plato) y `receta_puntos` (los puntos, con su `orden`, su `texto`, su `nota` y su `hecho`). El atributo `recipe` dice qué receta se lee; si no hay ninguna, se lee la primera.
2. **Sin base de datos** (el atributo `base` vacío) los puntos llegan por la propiedad `points` (en JSON: `[{ id, text, done, order, note }]`).
3. **Marcar un punto** lo guarda en la base de datos (la columna `hecho` de la fila del punto) y avisa con `iswc-prep-checklist-change`.
4. **El avance** (`progress`) dice cuántos puntos están hechos de cuántos hay, y `complete` dice si la receta está completa.
5. **Solo lectura**: con `readonly` (o `readOnly = true` desde el código) las casillas no se pueden marcar y no se guarda nada.
6. **El orden** de los puntos es el de la receta (la columna `orden`); a igualdad, el texto.

## Dependencias y componentes relacionados

- `<iswc-kds-board>` — el tablero de la cocina (la comanda con su cronómetro).
- `<iswc-ticket-preview>` — la comanda impresa (el plato y su nota).

## Accesibilidad

- Cada punto es una casilla de verdad (`<input type="checkbox">`) dentro de su `<label>`: se marca con el teclado (Espacio) y se anuncia su estado.
- La lista es una `<ul>` con un `<li>` por punto (los puntos se leen en orden).
- El avance es `role="status"` con `aria-live="polite"`: lo que falta se anuncia al marcar.
- El foco es visible (el anillo del kit) y la lista es navegable con el tabulador.

## Ejemplo avanzado

```html
<iswc-prep-checklist id="lista" recipe="hamburguesa"></iswc-prep-checklist>
<script>
  document.getElementById('lista').addEventListener('iswc-prep-checklist-change', (e) => {
    console.log(e.detail.point, e.detail.done, e.detail.doneCount, e.detail.total);
  });
</script>
```

## Errores comunes

- Esperar que el componente escriba la receta: solo la lee y marca sus puntos.
- Poner `points` y esperar que gane a la base de datos: si hay receta en la base, la base manda (para probar con la propiedad, deja `base` vacío).
- Confundir `recipe` (el id de la receta) con `dish` (el nombre del plato).
- Cambiar el atributo `readonly`: por presencia lo ENCIENDE; para apagarlo se escribe la propiedad `readOnly = false`.

## Reglas para LLM

- El componente ya pinta los puntos de la receta y guarda el marcado: no los dupliques en el consumidor.
- `iswc-prep-checklist-change` trae `point`, `done`, `doneCount` y `total`.
- Los puntos se leen de la base de datos del navegador (`recetas` y `receta_puntos`); la tabla `receta_puntos` es la que guarda el `hecho`.
- `readonly` se apaga con la propiedad `readOnly`, no con el atributo.

## Fuentes

- [JavaScript](./prep-checklist.ts)
- [Reglas del checklist](./utils/prep-checklist.ts)
- [CSS](./prep-checklist.scss)
- [Preview](./prep-checklist.json)
