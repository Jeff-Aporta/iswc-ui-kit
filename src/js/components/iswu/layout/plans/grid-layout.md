---
tag: iswc-grid-layout
tags:
  - iswc-grid-layout
category: layout
status: public
source: ./grid-layout.ts
style: ./grid-layout.scss
preview: ./grid-layout.json
---
# `<iswc-grid-layout>`

## Propósito

El contenedor de rejilla: una pieza por función (grupo 19 del plan del ecosistema).

Comparte con el flexible el motor de breakpoints (vive una vez, en `utils/breakpoint-host.ts`).

Este módulo registra `<iswc-grid-layout>`.

## Cuándo usarlo

Repartir el contenido en celdas de igual ancho o con una lista de tracks propia.

## Cuándo no usarlo

Una fila o columna de piezas: `iswc-flex-layout`. Una tarjeta: `iswc-card`.

## Importación

```js
import './grid-layout.js';
```

## Ejemplo mínimo

```html
<iswc-grid-layout cells="3" gap="0.5em">
  <span>Uno</span>
  <span>Dos</span>
  <span>Tres</span>
</iswc-grid-layout>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `cells` | string | Número de columnas o lista de tracks CSS. |
| `cells-fit` | boolean | `repeat(n, max-content)` en vez de `minmax(0, 1fr)`. |
| `direction` | string | `column` (default) o `row`. |
| `gap` | string | Cualquier valor CSS de gap. |
| `justify` | string | `start`, `center`, `end`, `between`, `around`, `evenly`, `stretch`, `normal`. |
| `items` | string | `align-items`. |
| `inline` | boolean | `display: inline-grid`. |
| `cscroll` | boolean | `overflow: auto` con memoria de scroll. |
| `label` | string | Etiqueta accesible del landmark. |
| `labelledby` | string | ID del elemento que etiqueta el landmark. |
| `remember-scroll`, `storage-key`, `scroll-ttl` | string | Memoria de scroll. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `cells` | lectura/escritura | Declarada por clase. |
| `cellsFit` | lectura/escritura | Declarada por clase. |
| `direction` | lectura/escritura | Declarada por clase. |
| `inline` | lectura/escritura | Declarada por clase. |
| `cscroll` | lectura/escritura | Declarada por clase. |
| `label` | lectura/escritura | Declarada por clase. |
| `labelledby` | lectura/escritura | Declarada por clase. |
| `sizew` | lectura | Breakpoint actual (`xs`…`xl`). |
| `boolszw` | lectura | Banderas acumulativas del breakpoint. |

### Slots

| Slot | Uso |
| --- | --- |
| (default) | Celdas del contenedor. |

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
| `content` | Celdas del contenedor. |

### Custom states

No expone.

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--gap` | Separación entre celdas. |
| `--cells` | Lista de tracks resuelta desde `cells` y `cells-fit`. |
| `--clientw` | Ancho medido del host. |
| `--clienth` | Alto medido del host. |
| `--lerpw` | Progreso del ancho entre las anclas `sm` y `xl`. |

## Comportamiento

Documentación de cabecera preservada desde fuente:

> <iswc-grid-layout> — el contenedor de rejilla: UNA pieza por funcion (grupo 19 del plan del ecosistema).
> Comparte con el flexible el motor de breakpoints (`utils/breakpoint-host.ts`): lo que se reparte es la
> lista de tracks (`cells`), no el motor.

## Dependencias y componentes relacionados

- [`./utils/breakpoint-host.ts`](./utils/breakpoint-host.ts) — el motor compartido (una sola implementacion).
- [`iswc-flex-layout`](./flex-layout.md) — el flexible.

Tags del módulo: `<iswc-grid-layout>`.

## Accesibilidad

Con `label` o `labelledby` el host es un landmark (`role="region"`) y refleja `aria-orientation` según `direction`.

## Ejemplo avanzado

```html
<iswc-grid-layout cells="200px 1fr auto" gap="0.5em" label="Resumen">
  <span>Etiqueta</span>
  <span>Valor</span>
  <span>Acción</span>
</iswc-grid-layout>
```

## Errores comunes

- Escribir la lista de tracks en `cells` con `cells-fit`: `cells-fit` solo aplica a un número.
- Usar `gap` esperando el escalonado por breakpoint: el escalón sale de `data-sizew`.

## Reglas para LLM

- Reusar componente y dependencias antes de implementación paralela.
- Mantener nombres exactos de tags y API.
- Booleano se activa por presencia; no usar `attr="false"`.

## Fuentes

- [JavaScript](./grid-layout.ts)
- [CSS](./grid-layout.scss)
- [Preview](./grid-layout.json)
