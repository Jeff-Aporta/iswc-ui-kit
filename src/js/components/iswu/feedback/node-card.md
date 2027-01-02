---
tag: iswc-node-card
tags:
  - iswc-node-card
category: feedback
status: public
source: ./node-card.ts
style: ./node-card.scss
preview: ./node-card.json
---
# `<iswc-node-card>`

## Propósito

El estado de un equipo desde un JSON `iswc-node-state/v1`: quién es, qué hace ahora, sus cifras, CPU, RAM, disco y notas.

## Cuándo usarlo

Para ver varios equipos lado a lado, o uno plegado en una línea.

## Cuándo no usarlo

- Para una sola cifra: `iswc-stat` de `iswc-data-kit`.
- Para un paso de un proceso: [`<iswc-status-pill>`](status-pill.md).

## Importación

```js
import './node-card.js';
```

## Ejemplo mínimo

```html
<iswc-node-card node='{"v":1,"id":"norte","name":"Taller norte","role":"Cola de tareas","status":"up","counters":[],"notes":[]}'></iswc-node-card>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `node` | json | El equipo. También es la propiedad `node`. |
| `mode` | `normal` \| `compact` | `compact` lo pliega en una línea. |
| `cpu-limit` | número | Uso de CPU desde el que la barra toma color (95). |
| `ram-limit` | número | Lo mismo para la RAM (90). |
| `disk-limit` | número | Lo mismo para el disco usado (90). |

### El JSON

```ts
NodeState = { v: 1, id, name, icon?, role?, status: 'up'|'stale'|'down'|'paused', at?, error?,
  active?: { value, limit?, label },
  counters?: [{ id, label, value, of?, hint? }],
  machine?: { cores?, cpu?, ram?: { used, total }, disk?: { free, total } },
  notes?: [{ text, tone: 'info'|'warn'|'bad', hint? }] }
```

- Sin `v: 1`, `id`, `name` o un `status` conocido no se pinta nada (`:state(empty)`).
- Lo que no viene, o no es un número, no se pinta. Nunca sale un cero inventado.
- `at`: milisegundos, segundos o fecha ISO. `cpu`: ocupación de 0 a 100. `ram` y `disk`: bytes.
- `icon`: nombre de ícono (`mdi:server`).

### Slots

No expone.

### Eventos

No emite.

### CSS

Parts: `base`, `header`, `name`, `role`, `active`, `status`, `reason`, `counters`, `meters`, `meter`, `notes`.
Custom states: `:state(off)` (dato viejo o caído), `:state(empty)` (nada que pintar).

## Comportamiento

- La edad del dato avanza sola.
- En `stale` y `down` la tarjeta se apaga y dice por qué: `error`, o un texto por defecto.
- En `compact` se esconden el papel, las cifras de cada barra y las notas informativas. El lector las sigue oyendo, salvo el papel.

## Accesibilidad

Es un artículo con el nombre del equipo. El estado va en palabras, no solo en color. `4/4` se lee «4 de 4». Cada barra dice su nombre, su cifra, su porcentaje y si pasó el límite.
