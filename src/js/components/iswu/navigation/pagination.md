---
tag: iswc-pagination
tags:
  - iswc-pagination
category: navigation
status: public
source: ./pagination.ts
style: ./pagination.scss
preview: ./pagination.json
---
# `<iswc-pagination>`

## Propósito

LA pieza de la paginación, con tres modos (grupo 18 del plan del ecosistema):

- `mode="numbers"` (el de por defecto): pista de números desplazable (flechas, Shift+rueda, arrastre táctil) y selector de tamaño opcional.
- `mode="range"`: pie de tabla con «Filas por página», «1–30 de 106» y los botones de primera, anterior, siguiente y última.
- `mode="prev-next"`: anterior / siguiente con el título de cada una (el pie de una hoja de documentación, de un artículo o de un paso de un tutorial).

El tag viejo `<iswc-pager>` es su alias: la MISMA pieza con el modo `prev-next` ya fijado.

## Cuándo usarlo

- Pie de una lista o de una tabla propia (`numbers` y `range`).
- Pie de una hoja de documentación o de un paso de tutorial (`prev-next`).

## Cuándo no usarlo

- Grillas: `iswc-data-grid` trae su paginación.
- Asistentes con validación por paso: usa `iswc-stepper`.

## Importación

```js
import './pagination.js';
```

## Ejemplo mínimo

```html
<iswc-pagination page="3" pages="12"></iswc-pagination>
```

## API

### Atributos y propiedades

| Atributo | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `mode` | string | `numbers` | `numbers` (pista de números) · `range` (pie de tabla) · `prev-next` (anterior/siguiente con título). |
| `layout` | string | — | PUENTE (se retira el 12-dic-2027): `numbers` o `range` → `mode`. Si están los dos, manda `mode`. |
| `page` | number | `1` | Página actual (1-based). |
| `pages` | number | `1` | Total de páginas. |
| `page-size` | number | primera opción | Propiedad `pageSize`. |
| `elements-per-page` | lista | `15 30 50` | Opciones. Propiedad `elementsPerPage`. |
| `hide-page-size` | boolean | `false` | Oculta el selector. |
| `total` | number | — | Si es menor que la opción menor, no hay selector. |
| `disabled` | boolean | `false` | Bloquea todo. |
| `compact` | boolean | `false` | Versión baja. |
| `variant` | string | `filled` | Del número actual. |
| `color` | string | `brand` | Del número actual y las flechas. |
| `label` | string | `Paginación` | `aria-label`. |
| `prev` | string | `""` | (`prev-next`) Título de la página anterior. Vacío oculta ese lado. |
| `next` | string | `""` | (`prev-next`) Título de la página siguiente. Vacío oculta ese lado. |
| `prev-href` | string | `""` | (`prev-next`) Con valor, el lado es un enlace; sin valor, un botón. |
| `next-href` | string | `""` | (`prev-next`) Igual que `prev-href`. |
| `prev-label` | string | `← Anterior` | (`prev-next`) Rótulo pequeño del lado anterior. |
| `next-label` | string | `Siguiente →` | (`prev-next`) Rótulo pequeño del lado siguiente. |

### Slots

No tiene slots.

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-page-change` | `PaginationChangeDetail` | no |
| `iswc-page-size-change` | `PaginationSizeDetail` | no |
| `iswc-pager-navigate` | `PagerNavigateDetail` | sí |

<!-- /eventos -->

| Evento | Detalle | Cuándo |
| --- | --- | --- |
| `iswc-page-change` | `{ page }` | Al ir a otra página. |
| `iswc-page-size-change` | `{ pageSize }` | Al cambiar el tamaño. |
| `iswc-pager-navigate` | `{ direction: 'prev' \| 'next', href: string }` | (`prev-next`) Al activar un lado. Cancelable: con `href`, `preventDefault()` cancela la navegación del enlace. |

### Métodos y propiedades públicas

`textos` (propiedad): textos para lectores de pantalla, con `{n}` y `{total}`.

### CSS parts

| Part | Elemento |
| --- | --- |
| `base` | El `<nav>`. |
| `resumen` | Resumen para lectores de pantalla. |
| `carril` | Flechas y pista. |
| `pista` | Los números. |
| `tamano` | El select. |
| `prev`, `next` | (`prev-next`) Cada lado. |
| `label` | (`prev-next`) Rótulo pequeño de un lado. |
| `title` | (`prev-next`) Título de la otra página. |

### Custom states

No expone custom states.

### CSS custom properties

| Propiedad | Default | Uso |
| --- | --- | --- |
| `--iswc-pagination-gap` | `0.875em` | (`prev-next`) Separación entre lados (puente: `--iswc-pager-gap`). |
| `--iswc-pagination-radius` | `0.75em` | (`prev-next`) Radio de cada lado (puente: `--iswc-pager-radius`). |

### Integración con formularios

No participa en formularios.

## Anatomía

```html
<nav part="base">
  <span part="resumen">…</span>
  <div part="carril"><iswc-button></iswc-button><div part="pista">…</div><iswc-button></iswc-button></div>
  <iswc-select part="tamano"></iswc-select>
</nav>
```

En el modo `prev-next`:

```html
<nav part="base" aria-label="Paginación">
  <a part="prev"><small part="label">← Anterior</small><span part="title">…</span></a>
  <a part="next"><small part="label">Siguiente →</small><span part="title">…</span></a>
</nav>
```

## Comportamiento

- La página actual queda centrada en la pista.
- Las flechas solo aparecen si hay más números hacia ese lado.
- Un arrastre táctil no cuenta como clic.
- En el modo `prev-next`, el lado siguiente ocupa la columna derecha aunque no haya anterior; a 47.5em o menos los lados se apilan en una columna.
- En el modo `prev-next`, sin `href` el lado lleva `role="button"` y `tabindex="0"`; Enter y Espacio lo activan.

## Dependencias y componentes relacionados

Usa `iswc-button`, `iswc-select` e `iswc-icon`. Relacionado: `iswc-pager` (su alias), `iswc-stepper`.

## Accesibilidad

El resumen va en una región `aria-live`; la página actual lleva `aria-current="page"`.

## Ejemplo avanzado

```html
<iswc-pagination page="3" pages="12"></iswc-pagination>
<iswc-pagination mode="prev-next" prev="Introducción" next="Instalación"></iswc-pagination>
```

## Errores comunes

- Olvidar actualizar `pages` al cambiar el tamaño: lo hace quien oye el evento.

## Reglas para LLM

- El tag no pagina datos: emite el cambio y tú pides la página.
- La paginación es UNA pieza: elige el modo (`numbers`, `range`, `prev-next`), no busques otro paginador.
- `<iswc-pager>` es el alias viejo del modo `prev-next`: sigue funcionando, pero se retira el 12-dic-2027.

## Fuentes

- [pagination.ts](./pagination.ts) · [pagination.scss](./pagination.scss) · [pagination.json](./pagination.json)
