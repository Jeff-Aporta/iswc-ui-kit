---
tag: iswc-catalog-grid
tags:
  - iswc-catalog-grid
category: catalog
status: public
source: ./catalog-grid.ts
style: ./catalog-grid.scss
preview: ./catalog-grid.json
---
# `<iswc-catalog-grid>`

## Propósito

Grilla del catálogo: los productos agrupados por categoría, con su precio y su disponibilidad, el filtro por texto y la marca del agotado.

Es un Web Component vanilla con Shadow DOM, construido sobre `<iswc-input>` (de ahí viene el campo del filtro) y sobre la aritmética del dinero de `<iswc-money-input>` (de ahí viene el precio con su moneda).

## Cuándo usarlo

- La carta de un local, el catálogo de una tienda o el listado de productos de un punto de venta.
- Cuando hace falta filtrar por texto y saltar entre categorías.

## Cuándo no usarlo

- Para una tabla de datos con muchas columnas: usa `<iswc-data-grid>`.
- Para los totales de una venta: usa `<iswc-money-input>` o el componente de caja.
- Para elegir entre pocas opciones: usa `<iswc-select>` o `<iswc-combo-box>`.

## Importación

```js
import './catalog-grid.js';
```

## Ejemplo mínimo

```html
<iswc-catalog-grid id="carta" currency="COP" decimals="0"></iswc-catalog-grid>
<script>
  document.querySelector('#carta').productos = [
    { id: 'p1', nombre: 'Bandeja de mariscos', categoria: 'Entradas', precio: 32000, disponible: true },
    { id: 'p2', nombre: 'Lomo a la parrilla', categoria: 'Platos', precio: 28000, disponible: false },
  ];
</script>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `productos` | string (JSON) | Los productos, en JSON: `[{ "id": "p1", "nombre": "…", "categoria": "…", "precio": 0, "disponible": true }]`. |
| `search` | string | El texto del filtro. Se refleja. |
| `category` | string | La categoría activa (vacío = todas). Se refleja. |
| `currency` | string | La moneda de los precios. Por defecto `USD`. |
| `decimals` | number | Los decimales del precio. Por defecto `2`. |
| `empty-text` | string | El texto cuando el filtro deja la lista vacía. |
| `locale` | string | El locale del precio (el del documento, por defecto). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `productos` | lectura/escritura | Los productos que se pintan (`ProductoCatalogo[]`). También se pueden dejar en el atributo `productos` (JSON). |
| `categorias` | solo lectura | Las categorías de los productos, en el orden en que aparecen. |
| `visibles` | solo lectura | Los productos que pasan el filtro. |
| `total` | solo lectura | Cuántos productos se ven. |

Un producto es `{ id, nombre, categoria, precio, disponible, descripcion?, imagen?, moneda? }`: `id` es estable (la lista lo usa para no perder el DOM al filtrar), `disponible: false` marca el agotado y `moneda` sustituye a la del componente para ese producto.

#### Slots

| Slot | Uso |
| --- | --- |
| `empty` | Lo que se pinta cuando el filtro deja la lista vacía (si no, el texto del componente). |

#### Eventos

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-catalog-filter` | `{ search: string; category: string; count: number }` | no |
| `iswc-catalog-pick` | `{ id: string; producto: ProductoCatalogo }` | no |

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->
<!-- /eventos -->

#### CSS parts

| Part | Uso |
| --- | --- |
| `base` | El contenedor de todo. |
| `toolbar` | La barra de arriba (el filtro y las categorías). |
| `search` | El campo de búsqueda (`<iswc-input>`). |
| `categories` | La fila de las categorías. |
| `category` | Cada botón de categoría. |
| `grid` | La grilla de productos. |
| `item` | Cada tarjeta de producto. |
| `item-media` | La imagen del producto (si la tiene). |
| `item-name` | El nombre del producto. |
| `item-description` | La descripción del producto. |
| `item-price` | El precio con su moneda. |
| `item-badge` | La marca del agotado. |
| `item-action` | El botón de elegir el producto. |
| `empty` | El aviso de que el filtro no dejó nada. |

#### Custom states

| Estado | Uso |
| --- | --- |
| `empty` | No queda ningún producto que ver: `:state(empty)`. |
| `filtered` | Hay un filtro puesto (texto o categoría): `:state(filtered)`. |

#### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-catalog-grid-columns` | `13em` | La anchura mínima de una tarjeta. |

### Integración con formularios

No es un control de formulario: no aporta `name` ni `value` al `<form>`.

## Comportamiento

- Los productos se agrupan por su categoría, en el orden en que llegan.
- El filtro por texto busca en el nombre, en la descripción y en la categoría, sin distinguir mayúsculas ni tildes.
- El filtro por categoría y el filtro por texto se combinan (una categoría más un texto).
- El producto agotado se marca con la insignia «Agotado» y su botón de elegir queda deshabilitado.
- Con el filtro puesto, el componente avisa con `iswc-catalog-filter` (el texto, la categoría y cuántos quedan).
- Al elegir un producto, avisa con `iswc-catalog-pick`.

## Dependencias y componentes relacionados

- [`<iswc-input>`](../forms/input.md): el campo del filtro.
- [`<iswc-money-input>`](../forms/money-input.md): la aritmética del precio con su moneda.
- `<iswc-card>`: la tarjeta equivalente cuando el producto no viene en una grilla.

## Accesibilidad

- El shadow delega el foco (`delegatesFocus: true`): el primer control del componente (el campo del filtro) recibe el foco.
- El campo del filtro es un `<iswc-input type="search">` con su etiqueta.
- Las categorías son botones reales con `aria-pressed` (el estado del filtro se anuncia).
- La grilla es una lista (`role="list"`) y cada producto un elemento de lista (`role="listitem"`).
- El botón de cada producto lleva su `aria-label` con el nombre del producto («Elegir Bandeja de mariscos»); el agotado lo tiene deshabilitado.
- El aviso de lista vacía se anuncia con texto visible (se puede sustituir por el slot `empty`).

## Ejemplo avanzado

```html
<iswc-catalog-grid id="carta" currency="COP" decimals="0" empty-text="No hay platos hoy"></iswc-catalog-grid>
<script>
  const carta = document.querySelector('#carta');
  carta.productos = [
    { id: 'p1', nombre: 'Bandeja de mariscos', categoria: 'Entradas', precio: 32000, disponible: true },
    { id: 'p2', nombre: 'Lomo a la parrilla', categoria: 'Platos', precio: 28000, disponible: false },
  ];
  carta.addEventListener('iswc-catalog-pick', (e) => {
    console.log('elegido', e.detail.producto.nombre);
  });
  carta.addEventListener('iswc-catalog-filter', (e) => {
    console.log('quedan', e.detail.count);
  });
</script>
```

## Errores comunes

- Poner los productos en un atributo sin JSON: el atributo `productos` lleva una lista de objetos en JSON.
- Esperar el evento `iswc-input` del campo del filtro: es interno del componente (quien filtra es quien escucha `iswc-catalog-filter`).
- Crear el componente y escribir en `productos` antes de que esté conectado: la propiedad se guarda y se pinta al conectar.
- Confundir `category` (la categoría activa) con la categoría del producto (va en cada producto).

## Reglas para LLM

- Reusar este componente antes de inventar una grilla de productos.
- Los productos van por la propiedad `productos` (o por el atributo `productos`, en JSON).
- `id` de cada producto es obligatorio y estable: la lista lo usa para conservar el DOM al filtrar.
- El agotado se marca con `disponible: false` (nunca con una clase ni con el texto).
- Los textos del componente salen de `t()`; el que no se puede cambiar es el que está en el `.json`.
- Los precios se formatean con la moneda del componente (o la del producto, si la trae).

## Fuentes

- [JavaScript](./catalog-grid.ts)
- [Reglas del catálogo (sin DOM)](./utils/catalogo.ts)
- [CSS](./catalog-grid.scss)
- [Preview](./catalog-grid.json)
