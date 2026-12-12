---
tag: iswc-flex-layout
tags:
  - iswc-flex-layout
category: layout
status: public
source: ./flex-layout.ts
style: ./flex-layout.scss
preview: ./flex-layout.json
---
# `<iswc-flex-layout>`

## Propósito

El contenedor flexible: una pieza por función (grupo 19 del plan del ecosistema).

El layout en bloque no es otro contenedor: es su modo bloque (`display="block"`).

Este módulo registra `<iswc-flex-layout>`.

Mide su propio tamaño y publica el breakpoint (`data-sizew`, `data-szw-*`).

## Cuándo usarlo

Alinear piezas en fila o columna, repartir el espacio o grow.

## Cuándo no usarlo

Una rejilla de celdas: `iswc-grid-layout`. Una tarjeta: `iswc-card`.

## Importación

```js
import './flex-layout.js';
```

## Ejemplo mínimo

```html
<iswc-flex-layout gap="0.5em">
  <span>Uno</span>
  <span>Dos</span>
</iswc-flex-layout>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `display` | string | `flex` (default) o `block` (el modo bloque). |
| `gap` | string | Cualquier valor CSS de gap. |
| `direction` | string | `row` (default) o `column`. |
| `wrap` | boolean | `flex-wrap: wrap`. |
| `justify` | string | `start`, `center`, `end`, `between`, `around`, `evenly`, `left`, `right`. |
| `align` | string | `start`, `center`, `end`, `stretch`, `baseline`. |
| `items` | string | Alias de `align`; gana `align`. |
| `grow` | boolean | `flex: 1 1 auto`. |
| `inline` | boolean | `display: inline-flex`. |
| `cscroll` | boolean | `overflow: auto` con memoria de scroll. |
| `label` | string | Etiqueta accesible del landmark. |
| `labelledby` | string | ID del elemento que etiqueta el landmark. |
| `width`, `height`, `min-width`, `min-height`, `max-width`, `max-height` | string | Medidas CSS. |
| `remember-scroll`, `storage-key`, `scroll-ttl` | string | Memoria de scroll. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `display` | lectura/escritura | `flex` o `block`. |
| `gap` | lectura/escritura | Declarada por clase. |
| `direction` | lectura/escritura | Declarada por clase. |
| `wrap` | lectura/escritura | Declarada por clase. |
| `grow` | lectura/escritura | Declarada por clase. |
| `inline` | lectura/escritura | Declarada por clase. |
| `cscroll` | lectura/escritura | Declarada por clase. |
| `label` | lectura/escritura | Declarada por clase. |
| `labelledby` | lectura/escritura | Declarada por clase. |
| `sizew` | lectura | Breakpoint actual (`xs`…`xl`). |
| `boolszw` | lectura | Banderas acumulativas del breakpoint. |
| `clientWidthMeasured` | lectura | Ancho medido en px. |
| `clientHeightMeasured` | lectura | Alto medido en px. |

### Slots

| Slot | Uso |
| --- | --- |
| (default) | Contenido del contenedor. |

### Eventos

| Evento | Descripción |
| --- | --- |
| `iswc-breakpoint` | El tamaño propio cambió: `width`, `height`, `sizew`, `boolszw`, `lerpw`. |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `getWidth()` | Ancho medido del host. |
| `getHeight()` | Alto medido del host. |
| `rect()` | Rectángulo del host en el viewport. |
| `getRect()` | Alias de `rect()`. |
| `lerpw(b0, b1)` | Progreso del ancho entre dos anclas. |
| `measureSize()` | Mide y publica el breakpoint. |

### CSS parts

| Part | Uso |
| --- | --- |
| `content` | Contenido del contenedor. |

### Custom states

No expone.

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--gap` | Separación entre hijos (la escribe el JS desde el atributo `gap`). |
| `--width` | Ancho del contenedor. |
| `--height` | Alto del contenedor. |
| `--min-width` | Ancho mínimo. |
| `--min-height` | Alto mínimo. |
| `--max-width` | Ancho máximo. |
| `--max-height` | Alto máximo. |
| `--clientw` | Ancho medido del host. |
| `--clienth` | Alto medido del host. |
| `--lerpw` | Progreso del ancho entre las anclas `sm` y `xl`. |

## Comportamiento

Documentación de cabecera preservada desde fuente:

> <iswc-flex-layout> — el contenedor flexible: UNA pieza por funcion (grupo 19 del plan del ecosistema).
> El layout en bloque NO es otro contenedor: es el MODO BLOQUE de este (`display="block"`), asi que el
> motor (los breakpoints, la memoria de scroll y la geometria) vive una vez en `utils/breakpoint-host.ts`.

## Dependencias y componentes relacionados

- [`./utils/breakpoint-host.ts`](./utils/breakpoint-host.ts) — el motor compartido (una sola implementacion).
- [`iswc-grid-layout`](./grid-layout.md) — la rejilla.

Tags del módulo: `<iswc-flex-layout>`, `<iswc-block-layout>` (puente).

## Accesibilidad

Con `label` o `labelledby` el host es un landmark (`role="region"`) y refleja `aria-orientation` según `direction`.

## Ejemplo avanzado

```html
<iswc-flex-layout display="block" gap="0.75em">
  <strong>Bloque</strong>
  <span>El layout en bloque es este mismo contenedor.</span>
</iswc-flex-layout>
```

## Errores comunes

- Pedir un segundo contenedor de bloque: el modo es `display="block"`.
- Usar el tag viejo `<iswc-block-layout>`: es el puente del mismo flexible.

## Reglas para LLM

- Reusar componente y dependencias antes de implementación paralela.
- Mantener nombres exactos de tags y API.
- Booleano se activa por presencia; no usar `attr="false"`.

## Fuentes

- [JavaScript](./flex-layout.ts)
- [CSS](./flex-layout.scss)
- [Preview](./flex-layout.json)
