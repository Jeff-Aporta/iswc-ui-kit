---
tag: iswc-courier-list
tags:
  - iswc-courier-list
category: delivery
status: public
source: ./courier-list.ts
style: ./courier-list.scss
preview: ./courier-list.json
---
# `<iswc-courier-list>`

## Propósito

La lista de repartidores: cada uno con su estado (libre, ocupado, en descanso o fuera de línea), la carga que tiene asignada y el último punto al que llegó.

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`): estados, foco y eventos tipados.

## Cuándo usarlo

- La pantalla de reparto: quién está disponible, qué carga lleva y por dónde va.
- Cuando los repartidores se lean de la base de datos del navegador (motor de DER) y no de las propiedades.
- Cuando haya que filtrar la lista por estado (solo los libres, solo los ocupados…).
- Cuando al elegir un repartidor haya que avisar (el botón «Seleccionar»).

## Cuándo no usarlo

- Para la bandeja de pedidos por estado: usa `<iswc-delivery-board>` (son los pedidos, no las personas).
- Para las zonas de despacho con su tarifa: eso es el mapa de zonas (otra pieza).
- Para el plano del salón: usa `<iswc-floor-plan>`.
- Para una ficha completa de una persona: usa `<iswc-person>` (la foto y sus datos).

## Importación

```js
import './courier-list.js';
```

## Ejemplo mínimo

```html
<iswc-courier-list base="iswc-demo-courier"></iswc-courier-list>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `couriers` | JSON | Los repartidores: `id`, `name`, `state`, `phone`, `zone`, `load`, `lastPoint`, `lastPointAt`, `deliveries`, `note`. |
| `base` | string | La base de datos del navegador de la que se lee la lista. Vacío = solo la propiedad. Por defecto `iswc-courier-list`. |
| `filter` | string | El estado que se ve: `all` (todos), `available`, `busy`, `resting` u `offline`. Por defecto `all`. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `couriers` | lectura/escritura | Los repartidores de la lista (la semilla cuando la base está vacía). |
| `base` | lectura/escritura | La base de datos del navegador. |
| `filter` | lectura/escritura | El estado que se ve. |
| `couriersOfList` | solo lectura | Los repartidores que se ven (con el filtro y el orden). |
| `allCouriers` | solo lectura | Los repartidores antes del filtro. |
| `freeCount` | solo lectura | Cuántos repartidores están libres. |
| `empty` | solo lectura | Si no hay repartidores que ver. |

### Slots

| Slot | Contenido |
| --- | --- |
| `empty` | Lo que se pinta cuando no hay repartidores que ver. |

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-courier-load` | `{ couriers }` | Se cargó la lista (de la base de datos o de la propiedad). |
| `iswc-courier-select` | `{ courier, state }` | Se eligió un repartidor (el botón «Seleccionar» de la fila). |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `selectCourier(courierId)` | Elige un repartidor (suelta `iswc-courier-select`). |

### CSS parts

| Part | Qué es |
| --- | --- |
| `base` | La lista (todo). |
| `summary` | La cabecera (el título y los libres). |
| `summary-label` | El título de la lista. |
| `count` | El contador de repartidores. |
| `free` | Los repartidores que están libres. |
| `list` | La lista de filas. |
| `courier` | Una fila (un repartidor). |
| `head` | La cabecera de la fila (el nombre y el estado). |
| `name` | El nombre del repartidor. |
| `badge` | La pastilla del estado. |
| `phone` | El teléfono. |
| `zone` | La zona. |
| `data` | La fila de datos (carga, último punto y entregas). |
| `load` | El bloque de la carga asignada. |
| `load-value` | El valor de la carga asignada. |
| `last-point` | El bloque del último punto. |
| `last-point-value` | El valor del último punto. |
| `ago` | Los minutos que lleva ahí. |
| `deliveries` | El bloque de las entregas. |
| `pick` | El botón «Seleccionar». |
| `empty` | El aviso de lista vacía. |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `loading` | Se está leyendo la base de datos del navegador. |
| `empty` | No hay repartidores que ver. |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-courier-bg` | `--iswc-bg` | El fondo de las filas. |
| `--iswc-courier-surface` | `--iswc-bg-elev` | El fondo de la lista. |
| `--iswc-courier-text` | `--iswc-text` | El texto de la lista. |
| `--iswc-courier-muted` | `--iswc-text-soft` | El texto secundario (el teléfono, la zona, los minutos). |
| `--iswc-courier-border` | `--iswc-border` | El borde de las filas. |
| `--iswc-courier-radius` | `--iswc-radius-sm` | El radio de las filas. |
| `--iswc-courier-accent` | `--iswc-accent` | El anillo de foco del botón. |
| `--iswc-courier-available` | `--iswc-color-success` | El color del repartidor libre. |
| `--iswc-courier-busy` | `--iswc-color-warning` | El color del repartidor ocupado. |
| `--iswc-courier-resting` | `--iswc-color-info` | El color del repartidor en descanso. |
| `--iswc-courier-offline` | `--iswc-color-danger` | El color del repartidor fuera de línea. |

## Comportamiento

1. **La base de datos manda**: si la base del navegador tiene repartidores, sus datos mandan sobre la propiedad `couriers`; si no hay nada, se usa la propiedad.
2. **El estado**: cada repartidor tiene uno (`available`, `busy`, `resting` u `offline`; el componente también entiende los nombres en español: «libre», «ocupado», «en descanso», «fuera de línea»). Lo que no se conoce es «libre».
3. **La carga asignada**: el número de pedidos que tiene asignados (`load`), con su etiqueta («3 pedidos»).
4. **El último punto**: el punto al que llegó (`lastPoint`) y los minutos que lleva ahí (`lastPointAt`).
5. **El filtro**: la propiedad `filter` deja solo un estado (vacío o `all` = todos). Sin repartidores del estado, la lista avisa («No hay repartidores en este estado»).
6. **El orden**: primero los libres, luego los ocupados, los que descansan y los que están fuera de línea; dentro del mismo estado, el que tiene más carga va primero, y después el nombre.
7. **La lectura**: cada treinta segundos la lista vuelve a leer la base de datos (por eso el último punto se mueve solo).
8. La lectura de la base de datos es asíncrona: hasta que llega, el componente avisa con el estado `loading`.
9. **Es de lectura**: la lista no escribe nada en la base de datos (el reparto lo guarda quien despacha).

## Dependencias y componentes relacionados

- `<iswc-delivery-board>` — la bandeja de pedidos por estado (los pedidos que se reparten).
- `<iswc-person>` — la ficha de una persona (la foto y sus datos).
- `<iswc-status-pill>` — la pastilla de estado (la del reparto es la misma idea).
- `<iswc-empty-state>` — el aviso de lista vacía.
- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).

## Accesibilidad

- La lista es una `ul` y cada repartidor es un `li` (el shadow delega el foco: `delegatesFocus`).
- Cada fila dice su estado en una pastilla con su `aria-label` («Estado»): el color no es el único que cuenta.
- La carga, el último punto y las entregas van en una `dl` (cada bloque con su `dt`): el lector de pantalla oye qué es cada dato.
- El teléfono y la zona llevan su `aria-label`.
- El botón «Seleccionar» es un `button` nativo (se activa con `Enter` y `Space`) y lleva el nombre del repartidor en su `aria-label`.
- El contador de la cabecera tiene su propia etiqueta.

## Ejemplo avanzado

```html
<iswc-courier-list
  id="reparto"
  base="iswc-demo-courier"
  filter="available"
></iswc-courier-list>
<script>
  document.getElementById('reparto').addEventListener('iswc-courier-select', (e) => {
    console.log('Elegido', e.detail.courier, '·', e.detail.state);
  });
</script>
```

## Errores comunes

- Poner el repartidor en `couriers` sin `id`: la fila no sale (el `id` es la clave).
- Poner el estado en `ocupado` o `libre`: el componente lo entiende, pero lo que se guarda en la base es el nombre del estado (`ocupado`, `libre`).
- Dejar `base` con el nombre de otra app: la lista lee otra base de datos del navegador.
- Esperar que la lista escriba el reparto: es de lectura (el que despacha es quien guarda).

## Reglas para LLM

- Los datos vienen de la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado); la base manda sobre la propiedad `couriers`.
- Los estados son `available`, `busy`, `resting` y `offline` (el componente también entiende los nombres en español).
- Es un componente de LECTURA: no escribe nada en la base de datos.
- Cada repartidor necesita `id` y `name`; `load` es la carga asignada y `lastPoint`/`lastPointAt` son el último punto.
- La lista NO manda los vídeos ni los avisos de la cadena: solo pinta y avisa con sus eventos.

## Fuentes

- [JavaScript](./courier-list.ts)
- [Reglas de la lista](./utils/courier.ts)
- [CSS](./courier-list.scss)
- [Preview](./courier-list.json)
