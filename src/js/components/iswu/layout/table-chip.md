---
tag: iswc-table-chip
tags:
  - iswc-table-chip
category: layout
status: public
source: ./table-chip.ts
style: ./table-chip.scss
preview: ./table-chip.json
---
# `<iswc-table-chip>`

## Propósito

La pastilla de una mesa: su número, su capacidad, su sector y su estado, con la «R» de la mesa reservada. Es la
pieza de lectura que se pone en el mapa de mesas y en las listas de reservas: quien la usa oye de la mesa
elegida con el evento `iswc-table-chip-select`.

Los datos llegan por atributos y, si se le dice qué mesa es (`mesa`), los lee de la base de datos del navegador
(motor de DER, por CDN con el SHA pinado): la base manda sobre los atributos.

## Cuándo usarlo

- El mapa de mesas del salón: cada mesa como una pastilla con su número, su capacidad y su estado.
- La lista de reservas: la mesa reservada con su «R».
- Cualquier sitio donde haya que elegir una mesa y ver su estado de un vistazo.

## Cuándo no usarlo

- El plano del salón con las mesas arrastrables: esa es otra pieza (`<iswc-floor-plan>`).
- La ficha de una mesa con sus comensales y su cuenta: esa es otra pieza.

## Importación

```js
import './table-chip.js';
```

## Ejemplo mínimo

```html
<iswc-table-chip numero="3" capacidad="4" sector="terraza" estado="reservada"></iswc-table-chip>
```

## API

### Atributos y propiedades

| Atributo / prop | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `numero` | string | — | El número de la mesa (vacío = sin número). |
| `capacidad` | number | `0` | Cuántos comensales caben (0 = no se dice). |
| `comensales` | number | `0` | Cuántos comensales hay sentados (0 = no se dice). |
| `sector` | string | — | El sector de la mesa (vacío = no se dice). |
| `estado` | `libre` \| `ocupada` \| `reservada` | `libre` | El estado de la mesa. Fuera de la lista: el defecto. |
| `base` | string | `iswc-table-chip` | Nombre de la base DER donde se lee la mesa. |
| `mesa` | string | — | El id de la mesa que se lee de la base (vacío = solo los atributos). |
| `estadoMesa` | `libre` \| `ocupada` \| `reservada` (lectura/escritura) | `libre` | La propiedad del atributo `estado`. |
| `mesaActual` | `MesaChip` (lectura) | — | La mesa que se ve (la de la base si la hay). |

### Tipos

| Tipo | Campos |
| --- | --- |
| `MesaChip` | `id`, `numero`, `capacidad`, `comensales`, `sector`, `estado`. |
| `EstadoMesa` | `libre`, `ocupada`, `reservada`. |

### Custom states

| Estado | Uso |
| --- | --- |
| `libre` | La mesa está libre (`:state(libre)`). |
| `ocupada` | La mesa está ocupada (`:state(ocupada)`). |
| `reservada` | La mesa está reservada (`:state(reservada)`): la pastilla lleva la «R». |
| `vacia` | La mesa no tiene número (`:state(vacia)`). |

### Events

| Evento | Detail |
| --- | --- |
| `iswc-table-chip-select` | `{ id, numero, capacidad, comensales, sector, estado }` — se eligió la mesa (un clic o `Intro`). |

### Slots

No tiene slots: la mesa llega por atributos o por la base de datos.

### CSS Parts

| Part | Elemento |
| --- | --- |
| `chip` | La pastilla (el botón). |
| `numero` | El número de la mesa. |
| `reserva` | La «R» de la mesa reservada. |
| `capacidad` | La capacidad (los comensales sentados sobre los que caben). |
| `sector` | El sector de la mesa. |
| `estado` | El estado de la mesa (libre, ocupada, reservada). |

### CSS custom properties

| Propiedad | Default | Notas |
| --- | --- | --- |
| `--iswc-table-chip-*` | — | La pieza no declara propiedades propias: usa las del kit (`--iswc-control-bg`, `--iswc-color-warning`…). |

## Comportamiento

- La pastilla muestra el número de la mesa y, debajo, la capacidad, el sector y el estado.
- Si hay comensales sentados, la capacidad se ve como «sentados / caben» (por ejemplo `2/4`); si no, solo como el
  número de comensales que caben.
- La mesa reservada lleva la «R» a la vista (además del estado).
- Con el atributo `mesa` (el id de la mesa), la pastilla lee esa mesa de la base de datos del navegador y manda
  sobre los atributos; si no la encuentra, se queda con los atributos.
- Sin fila en la base de datos, la pastilla vive de los atributos: si cambian (el número, la capacidad, los
  comensales, el sector o el estado), se repinta con los nuevos.
- Un clic (o `Intro` con el foco en la pastilla) avisa de la mesa elegida con `iswc-table-chip-select`.

## Dependencias y componentes relacionados

- [`<iswc-floor-plan>`](./floor-plan.md) — el plano del salón (las mesas arrastrables, su estado y su sector).
- [`<iswc-status-pill>`](../feedback/status-pill.md) — la pastilla de un paso de un proceso.

## Accesibilidad

- La pastilla es un `<button>` con su `aria-label` (el número, la capacidad, el sector y el estado), así que se
  recorre con el `Tab` y se oye con el lector de pantalla.
- El `aria-label` del anfitrión manda sobre el que compone la pieza (para ponerle el nombre del negocio).
- La «R» es decorativa (`aria-hidden`): el estado «reservada» ya está en la etiqueta, así que no se repite.

## Ejemplo avanzado

```html
<iswc-table-chip base="salon" mesa="m3"></iswc-table-chip>
```

```js
chip.addEventListener('iswc-table-chip-select', (e) => abrirFicha(e.detail.id));
```

## Errores comunes

- Confundir `estado` (el atributo) con `estadoMesa` (la propiedad): el atributo es `estado`.
- Esperar que la pastilla guarde: es de lectura; quien guarda la mesa es la pieza que la maneja.
- Poner el número de la mesa en `id`: `id` es el identificador de la fila en la base, `numero` es lo que ve la
  persona.

## Reglas para LLM

- Los estados son `libre`, `ocupada` y `reservada`: nada más.
- La «R» aparece sola cuando la mesa está reservada.
- La base de datos manda sobre los atributos (igual que en el plano del salón).
- La pastilla no guarda nada: solo avisa de la mesa elegida.

## Fuentes

- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).
