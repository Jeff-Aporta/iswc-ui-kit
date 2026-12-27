---
tag: iswc-tree-view
tags:
  - iswc-tree-view
category: navigation
status: public
source: ./tree-view.ts
style: ./tree-view.scss
preview: ./tree-view.json
---
# `<iswc-tree-view>`

## Propósito

La jerarquía con arrastre entre ramas y estado por nodo: la mesa (o la ficha) se mueve de sector
arrastrándola y conserva su estado. La jerarquía, el arrastre, la expansión y el teclado son los de
`<iswc-tree>` (UNA sola implementación); esta pieza añade el ESTADO por nodo (la pastilla que viaja
con el nodo) y guarda la jerarquía (qué sector tiene cada mesa) en la base de datos del navegador
(motor de DER, por CDN con el SHA pinado).

La guía del panel (la línea de la jerarquía) lleva la marca de la paleta: la vista cambia
con ella y con el modo de la página.

## Cuándo usarlo

- Un árbol de dos niveles (sector → mesa) donde las mesas se recolocan arrastrándolas.
- Cualquier jerarquía cuyos nodos tienen estado (libre, ocupada, reservada) que debe sobrevivir al movimiento.

## Cuándo no usarlo

- Un árbol de solo lectura: `<iswc-tree>` basta.
- Un reordenamiento de hermanos sin cambio de rama ni estado: `<iswc-tree>` con `reorderable` basta.

## Importación

```js
import './tree-view.js';
```

## Ejemplo mínimo

```html
<iswc-tree-view base="salon">
<iswc-tree-item id="terraza" data-tipo="sector">Terraza
<iswc-tree-item id="m1" data-tipo="mesa" data-estado="ocupada">Mesa 1</iswc-tree-item>
</iswc-tree-item>
</iswc-tree-view>
```

Los nodos se declaran como hijos (`<iswc-tree-item>`) y la pieza los pinta dentro de su `<iswc-tree>`
(`reorderable` y `allow-nesting`: el arrastre es el del árbol).

## API

### Atributos y propiedades

| Atributo / prop | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `base` | string | `iswc-tree-view` | Nombre de la base DER donde se guardan los nodos. |
| `selection` | `none` \| `single` \| `leaf` \| `multiple` | `single` | Modo de selección del árbol. |
| `nodos` | `Nodo[]` (lectura) | — | Los nodos del modelo en memoria. |
| `estadoDe(id)` | método | — | El estado de un nodo (`null` si no tiene). |
| `setEstado(id, estado)` | método | — | Cambia el estado de un nodo y lo guarda. |
| `whenSaved()` | método | — | Promesa que se cumple cuando la jerarquía y los estados ya están escritos en la base. |

### Atributos de los nodos (`<iswc-tree-item>`)

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `id` | string | Identificador del nodo (la clave en la base de datos). |
| `data-tipo` | string | Tipo del nodo (`sector`, `mesa`…). |
| `data-estado` | string | Estado del nodo (la mesa ocupada, reservada, libre). Viaja con el nodo. |

### Slots

No tiene slots: los nodos se declaran como hijos (`<iswc-tree-item>`) y la pieza los pinta.

### Events

| Evento | Detail |
| --- | --- |
| `iswc-tree-view-move` | `{ id, etiqueta, from, to, estado }` — el nodo cambió de rama. |
| `iswc-tree-view-state` | `{ id, etiqueta, estado, anterior }` — cambió el estado del nodo. |

### Teclado

El teclado es el del árbol (`<iswc-tree>` con `reorderable`): `Alt` + flechas reordenan, `Alt` + flecha
derecha anida y `Alt` + flecha izquierda saca. El árbol navegable sigue igual (`↑` `↓` `←` `→` `Inicio` `Fin` `Intro` `Espacio`).

### CSS Parts

| Part | Elemento |
| --- | --- |
| `base` | El contenedor del árbol. |
| `tree` | El `<iswc-tree>` de dentro. |

## Datos

La base de datos es el motor de navegador de DER (IndexedDB, con `localStorage` como respaldo), importado por CDN
con el SHA pinado y resuelto por el import map de la página (`@der/navegador`). La entidad es `nodos`:
`id`, `etiqueta`, `tipo`, `padre`, `orden` y `estado`. Sin import map (o sin IndexedDB) la pieza
funciona en memoria: el arrastre y el estado siguen siendo correctos, pero no se guardan.

## Ver también

- [`<iswc-tree>`](./tree.md) — la jerarquía (expansión, selección, arrastre y teclado).
