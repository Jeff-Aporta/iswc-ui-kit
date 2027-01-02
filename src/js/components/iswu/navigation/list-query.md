---
tag: iswc-list-query
tags:
  - iswc-list-query
category: navigation
status: public
source: ./list-query.ts
style: ./list-query.scss
preview: ./list-query.json
---
# `<iswc-list-query>`

## Propósito

Buscar, filtrar, ordenar y paginar en la consulta, no en lo que ya llegó. No sabe de qué es la lista.

## Cuándo usarlo

En toda lista paginada que salga de un API.

## Cuándo no usarlo

- En una tabla `<iswc-data-grid>`: ya trae los suyos.
- Solo para pasar páginas: [`<iswc-pagination>`](pagination.md).

## Importación

```js
import './list-query.js';
```

## Ejemplo mínimo

```html
<iswc-list-query label="Buscar un producto" page-size="30">
  <ul id="products"></ul>
</iswc-list-query>
```

```js
const query = document.querySelector('iswc-list-query');
query.fields = [{ id: 'price', label: 'Precio', kind: 'range' }];
query.sorts = [{ id: 'price', label: 'Precio', up: 'de menor a mayor', down: 'de mayor a menor' }];
query.addEventListener('iswc-list-query-change', async (e) => {
  const page = await ask(e.detail);
  query.total = page.total;
  paint(page.items);
});
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `fields` | json | Los filtros: `{ id, label, kind, options? }`. `kind` es `select`, `range` o `text`. |
| `sorts` | json | Los órdenes: `{ id, label, up, down }`; `up` y `down` dicen cada sentido con palabras. |
| `value` | json | Lo elegido: `{ q, filters: { <id>: { active, value, to } }, sort, page }`. Ponerlo no emite. |
| `total` | number | Cuántos resultados hay. Con más de una página sale la paginación. |
| `page-size` | number | Resultados por página (30). |
| `no-search` | bool | Sin buscador. |
| `label` | string | El rótulo del buscador. |

#### Propiedades públicas

Las mismas: `fields`, `sorts`, `value`, `total`, `pageSize`, `noSearch` y `label`.

### Slots

| Slot | Qué va |
| --- | --- |
| (por defecto) | La lista. |
| `actions` | Botones al final de la barra, como «Agregar». |

### Eventos

| Evento | Detalle | Cuándo |
| --- | --- | --- |
| `iswc-list-query-change` | el `value` nuevo | Al buscar, filtrar, apagar un filtro, ordenar, quitarlo todo o pasar de página. |

### Métodos

No expone.

### CSS

Parts: `bar`, `search`, `trigger`, `panel`, `pagination`.

## Comportamiento

- Elegir un valor enciende su filtro y vaciarlo lo apaga. Apagarlo con el interruptor conserva el valor.
- `sort` lleva `-` delante cuando va al revés; vacío es el orden de siempre.
- Buscar, filtrar u ordenar vuelve a la página 1.
- «Quitar filtros y orden» conserva lo buscado.
- Sin `fields` ni `sorts` no sale el botón de filtrar.

## Accesibilidad

Cada control lleva su nombre, los órdenes son botones con `aria-pressed` y el panel se cierra con Escape.
