---
tag: iswc-floor-plan
tags:
  - iswc-floor-plan
category: layout
status: public
source: ./floor-plan.ts
style: ./floor-plan.scss
preview: ./floor-plan.json
---
# `<iswc-floor-plan>`

## Propósito

El plano del salón: las mesas se arrastran, cada una tiene su estado (libre, ocupada, reservada) y su sector,
y el plano filtra por sector. Es la pieza de lectura y de movimiento: quien la usa guarda la posición y el
estado de cada mesa al oír los eventos. La posición y el estado se guardan además en la base de datos del
navegador (motor de DER, por CDN con el SHA pinado), para que el salón vuelva como estaba.

## Cuándo usarlo

- La pantalla de uso diario del camarero: el salón con sus mesas, su estado y su sector.
- Un plano de mesas que se recoloca arrastrando y que filtra por zona.

## Cuándo no usarlo

- Una lista de mesas para leer: una tabla del kit basta.
- La ficha de una mesa con sus comensales: esa es otra pieza.

## Importación

```js
import './floor-plan.js';
```

## Ejemplo mínimo

```html
<iswc-floor-plan id="plano" base="salon"></iswc-floor-plan>
```

Las mesas y los sectores llegan por propiedades (`mesas` y `sectores`); si la base de datos del navegador está
vacía, se siembran con ellas.

```js
const plano = document.querySelector('#plano');
plano.mesas = [
  { id: 'm1', numero: '1', sector: 'terraza', estado: 'ocupada', x: 20, y: 30 },
  { id: 'm2', numero: '2', sector: 'terraza', estado: 'libre', x: 60, y: 30 },
];
plano.sectores = [{ id: 'terraza', nombre: 'Terraza' }];
plano.addEventListener('iswc-floor-plan-move', (e) => console.log(e.detail));
```

## API

### Atributos y propiedades

| Atributo / prop | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `base` | string | `iswc-floor-plan` | Nombre de la base DER donde se guarda la posición y el estado. |
| `filtro-sector` | string | — | El sector del filtro (vacío = todos). Se escribe al filtrar. |
| `paso` | number | `2` | El paso del movimiento con el teclado (en % del plano). |
| `arrastrable` | boolean | sí | Si las mesas se pueden arrastrar. |
| `mesas` | `Mesa[]` | `[]` | Las mesas del plano (la semilla cuando la base está vacía). Sin atributo: es una propiedad. |
| `sectores` | `Sector[]` | `[]` | Los sectores del salón (los del filtro). Sin atributo: es una propiedad. |
| `mesasDelPlano` | `Mesa[]` (lectura) | — | Las mesas del modelo en memoria. |
| `sectoresDelPlano` | `Sector[]` (lectura) | — | Los sectores del filtro (los declarados o los que usan las mesas). |
| `estadoDe(id)` | método | — | El estado de una mesa (`null` si no está). |
| `setEstado(id, estado)` | método | — | Cambia el estado de una mesa y lo guarda. |
| `setSector(id, sector)` | método | — | Cambia el sector de una mesa y lo guarda. |

### Tipos

| Tipo | Campos |
| --- | --- |
| `Mesa` | `id`, `numero`, `sector`, `estado`, `x`, `y` (en % del plano), `capacidad` (opcional). |
| `Sector` | `id`, `nombre`. |

### Custom states

| Estado | Uso |
| --- | --- |
| `filtrado` | El plano tiene un sector filtrado (`:state(filtrado)`). |
| `arrastrando` | Una mesa se está arrastrando (`:state(arrastrando)`). |
| `vacio` | No hay mesas (`:state(vacio)`). |

### Events

| Evento | Detail |
| --- | --- |
| `iswc-floor-plan-move` | `{ id, x, y, sector }` — la mesa se movió (por arrastre o con el teclado). |
| `iswc-floor-plan-state` | `{ id, estado, anterior }` — cambió el estado de la mesa. |
| `iswc-floor-plan-filter` | `{ sector }` — cambió el filtro por sector (vacío = todos). |

### Slots

No tiene slots: las mesas y los sectores llegan por propiedades.

### CSS Parts

| Part | Elemento |
| --- | --- |
| `base` | El contenedor del plano. |
| `filtro` | La fila del filtro por sector. |
| `filtro-chip` | Cada pastilla del filtro (la de «Todos» y la de cada sector). |
| `resumen` | La línea que dice cuántas mesas quedan con el filtro puesto. |
| `plano` | El lienzo donde están las mesas. |
| `mesa` | Cada mesa del plano. |
| `numero` | El número de la mesa. |
| `estado` | El estado de la mesa (libre, ocupada, reservada). |

### CSS custom properties

| Propiedad | Default | Notas |
| --- | --- | --- |
| `--iswc-floor-plan-*` | — | La pieza no declara propiedades propias: usa las del kit (`--iswc-control-bg`, `--iswc-accent`…). |

## Comportamiento

- Las mesas se colocan por porcentaje del lienzo (`x`, `y`), así el plano se adapta a su tamaño.
- El lienzo ocupa todo el ancho de su contenedor (`inline-size: 100%`) y su alto sale de la proporción (con un
  mínimo de `22em`): las mesas nunca se cortan por el borde, porque el lienzo tiene un margen de dentro.
- Con el puntero: al arrastrar una mesa, esta sigue al puntero; al soltar, se guarda la posición y se avisa con
  `iswc-floor-plan-move`.
- Con el teclado: las flechas mueven la mesa enfocada el paso de `paso` (`Shift` multiplica el paso por cinco) y
  avisan con `iswc-floor-plan-move`.
- Un clic en la mesa (o `Intro` con el foco en ella) pasa su estado al siguiente del ciclo: libre → ocupada →
  reservada → libre, y avisa con `iswc-floor-plan-state`.
- El filtro por sector deja ver solo las mesas de ese sector (la pastilla de «Todos» las deja todas).
- La posición y el estado de cada mesa se guardan en la base de datos del navegador: al recargar, el salón vuelve
  como estaba (si la base tiene mesas, mandan sobre las que llegan por propiedad).

## Dependencias y componentes relacionados

- [`<iswc-tree-view>`](../navigation/tree-view.md) — la jerarquía con arrastre entre ramas (la mesa y su sector).
- [`<iswc-tag>`](../feedback/tag.md) — la pastilla de estado.

## Accesibilidad

- Cada mesa es un `<button>` con su `aria-label` (el número, el estado y el sector), así que se recorre con el
  `Tab` y se oye con el lector de pantalla.
- La fila del filtro es un `group` con botones `aria-pressed`: se sabe de un vistazo qué sector está puesto.
- La línea del resumen es `role="status"` con `aria-live="polite"`: al filtrar se anuncia cuántas mesas quedan.
- El arrastre tiene equivalente de teclado (las flechas mueven la mesa), así que el plano se usa sin puntero.
- El estado de la mesa se ve en la propia mesa (y se anuncia en su etiqueta).

## Ejemplo avanzado

```html
<iswc-floor-plan id="plano" base="salon" filtro-sector="barra"></iswc-floor-plan>
```

```js
plano.mesas = [
  { id: 'm1', numero: '1', sector: 'barra', estado: 'reservada', x: 15, y: 25 },
  { id: 'm2', numero: '2', sector: 'terraza', estado: 'libre', x: 70, y: 60 },
];
plano.sectores = [{ id: 'barra', nombre: 'Barra' }, { id: 'terraza', nombre: 'Terraza' }];
plano.addEventListener('iswc-floor-plan-state', (e) => guardar(e.detail));
```

## Errores comunes

- Poner las mesas en el light DOM: esta pieza no tiene slots; van por la propiedad `mesas`.
- Confundir `x` e `y` con píxeles: son porcentajes del lienzo (de 0 a 100).
- Esperar que el filtro guarde: el filtro solo filtra; el estado de cada mesa es lo que se guarda.

## Reglas para LLM

- Las mesas se dan por la propiedad `mesas` (no por atributo): es un `json`.
- `x` e `y` son porcentajes del lienzo, de 0 a 100.
- Los estados del ciclo son `libre`, `ocupada` y `reservada`.
- Un clic cambia el estado: no lo confundas con «seleccionar».
- La base de datos manda sobre la semilla: si la base tiene mesas, la prop `mesas` no las pisa.
- Los eventos avisan de lo que pasó: `move`, `state` y `filter`.

## Fuentes

- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).
