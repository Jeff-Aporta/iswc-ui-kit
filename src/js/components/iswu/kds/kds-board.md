---
tag: iswc-kds-board
tags:
  - iswc-kds-board
category: kds
status: public
source: ./kds-board.ts
style: ./kds-board.scss
preview: ./kds-board.json
---
# `<iswc-kds-board>`

## Propósito

El tablero de la cocina: una columna por estación, con el cronómetro de cada comanda, la alerta de retraso, el timbre del pedido nuevo y el marcado de «listo».

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`): estados, foco y eventos tipados.

## Cuándo usarlo

- La pantalla de la cocina: las comandas por estación, con su tiempo y su aviso.
- Cuando el timbre deba sonar con cada pedido nuevo que llega a la base de datos.
- Cuando las comandas se lean de la base de datos del navegador (motor de DER) y no de las propiedades.

## Cuándo no usarlo

- Para la comanda que ve el comensal o el mesero: usa `<iswc-ticket-preview>` (es el papel).
- Para el pedido en curso de la venta: usa `<iswc-cart>`.
- Para una bandeja de pedidos por estado de entrega: eso es la cinta de delivery, no la cocina.

## Importación

```js
import './kds-board.js';
```

## Ejemplo mínimo

```html
<iswc-kds-board base="iswc-demo-kds" warning-minutes="8"></iswc-kds-board>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `stations` | JSON | Las estaciones (las columnas): `id`, `name`, `order`, `warningMinutes`. |
| `orders` | JSON | Las comandas: `id`, `table`, `channel`, `guest`, `note`, `state`, `priority`, `sentAt`. |
| `items` | JSON | Los ítems de las comandas: `id`, `orderId`, `name`, `stationId`, `quantity`, `note`, `state`. |
| `base` | string | La base de datos del navegador de la que se lee el tablero. Vacío = solo las propiedades. Por defecto `iswc-kds-board`. |
| `warning-minutes` | number | Los minutos después de los cuales una comanda se avisa como retrasada (por defecto 10; la estación puede poner los suyos). |
| `bell` | boolean | Si el timbre suena con cada pedido nuevo (por defecto, sí; el atributo, por presencia, solo lo enciende). |
| `sound` | boolean | Si el timbre se oye (por defecto, sí; el evento se emite igual). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `stations` | lectura/escritura | Las estaciones de las columnas. |
| `orders` | lectura/escritura | Las comandas. |
| `items` | lectura/escritura | Los ítems de las comandas. |
| `base` | lectura/escritura | La base de datos del navegador. |
| `warningMinutes` | lectura/escritura | Los minutos de la alerta de retraso. |
| `bell` | lectura/escritura | Si el timbre suena con un pedido nuevo (no refleja al atributo). |
| `sound` | lectura/escritura | Si el timbre se oye (no refleja al atributo). |
| `stationsOfBoard` | solo lectura | Las estaciones que se ven. |
| `ordersOfBoard` | solo lectura | Las comandas que se ven. |
| `itemsOfBoard` | solo lectura | Los ítems que se ven. |
| `tickets` | solo lectura | Los tickets del tablero (una comanda por estación). |
| `ticketsOf(stationId)` | método | Los tickets de una estación (la columna). |
| `empty` | solo lectura | Si no hay comandas. |
| `delayed` | solo lectura | Los tickets retrasados. |

### Slots

| Slot | Contenido |
| --- | --- |
| `empty` | Lo que se pinta cuando no hay comandas. |
| `station` | Lo que se pinta bajo la cabecera de cada columna. |

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-kds-load` | `{ orders, stations }` | Se cargó el tablero (de la base de datos o de las propiedades). |
| `iswc-kds-ready` | `{ order, station, items }` | Se marcó una comanda como lista. |
| `iswc-kds-bell` | `{ station, order }` | Sonó el timbre (un pedido nuevo o la llamada a la estación). |
| `iswc-kds-alert` | `{ order, station, minutes }` | Una comanda pasó el umbral de retraso de su estación. |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `markReady(orderId, stationId)` | Marca la comanda como lista (guarda el estado en la base de datos y avisa). |
| `callStation(stationId, orderId?)` | Suena el timbre de la estación (el botón de la columna lo hace). |
| `minutesOf(orderId)` | Los minutos que lleva la comanda. |

### CSS parts

| Part | Qué es |
| --- | --- |
| `base` | El tablero (todo). |
| `aviso` | El aviso del tablero (el retraso). |
| `columns` | La fila de columnas. |
| `column` | Una columna (una estación). |
| `column-head` | La cabecera de la columna. |
| `column-title` | El nombre de la estación. |
| `count` | El contador de comandas de la columna. |
| `bell` | El botón del timbre. |
| `tickets` | La lista de tickets de la columna. |
| `ticket` | Un ticket (una comanda en una estación). |
| `ticket-head` | La cabecera del ticket (mesa, canal, comensal y cronómetro). |
| `table` | La mesa. |
| `channel` | El canal. |
| `guest` | El comensal. |
| `stopwatch` | El cronómetro. |
| `high` | La marca de prioridad. |
| `alert` | La alerta de retraso. |
| `items` | La lista de ítems del ticket. |
| `item` | Un ítem. |
| `item-quantity` | La cantidad del ítem. |
| `item-name` | El nombre del plato. |
| `item-note` | La nota de cocción. |
| `actions` | La fila de acciones. |
| `ready` | El botón de «listo». |
| `empty` | El aviso de tablero vacío. |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `loading` | Se está leyendo la base de datos del navegador. |
| `empty` | No hay comandas. |
| `delayed` | Alguna comanda pasó el umbral de retraso de su estación. |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-kds-bg` | `--iswc-bg` | El fondo de los tickets. |
| `--iswc-kds-surface` | `--iswc-bg-elev` | El fondo de las columnas. |
| `--iswc-kds-text` | `--iswc-text` | El texto del tablero. |
| `--iswc-kds-muted` | `--iswc-text-soft` | El texto secundario (el canal, el comensal, la nota). |
| `--iswc-kds-border` | `--iswc-border` | El borde de las columnas y de los tickets. |
| `--iswc-kds-radius` | `--iswc-radius-sm` | El radio de las columnas y de los tickets. |
| `--iswc-kds-accent` | `--iswc-accent` | El borde del ticket y el anillo de foco. |
| `--iswc-kds-warning` | `--iswc-color-warning` | El color de la alerta de retraso. |
| `--iswc-kds-success` | `--iswc-color-success` | El borde del botón de «listo». |

## Comportamiento

1. **La base de datos manda**: si la base del navegador tiene estaciones, comandas o ítems, sus datos mandan sobre las propiedades `stations`, `orders` e `items`; si no hay nada, se usan las propiedades.
2. **Una columna por estación**: las estaciones se ordenan por `order`; en cada columna sale la comanda que tiene ítems pendientes de esa estación.
3. **El cronómetro**: los minutos y los segundos que pasan desde `sentAt` (una fecha ISO o los milisegundos); el reloj se repinta cada segundo.
4. **La alerta de retraso**: una comanda se avisa cuando pasa los minutos de `warningMinutes` (o los de su estación, si la tiene); el aviso sale una sola vez por comanda y estación, con `iswc-kds-alert`.
5. **El timbre**: cada cinco segundos el tablero mira la base de datos; los pedidos que aparecen por primera vez suenan el timbre (con `iswc-kds-bell`), salvo que `bell` esté apagado. El botón del timbre de la columna llama a la estación a mano.
6. **El «listo»**: el botón marca los ítems de esa comanda en esa estación como listos (se guarda en la base de datos); si no queda ningún ítem pendiente, la comanda entera pasa a `listo` y sale de la columna.
7. La lectura de la base de datos es asíncrona: hasta que llega, el componente avisa con el estado `loading`.

## Dependencias y componentes relacionados

- `<iswc-ticket-preview>` — el papel de la comanda (lo que ve el comensal).
- `<iswc-tag>` — la etiqueta del canal de la comanda.
- `<iswc-empty-state>` — el aviso de cocina sin comandas.
- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).

## Accesibilidad

- Cada columna es una `section` con su `aria-label` (el nombre de la estación) y su contador con su propia etiqueta.
- Los tickets son una lista (`ul`/`li`) y cada ticket es un `article` con su `aria-label` (el número de la comanda).
- El aviso del tablero es `role="status"` con `aria-live="polite"`: el retraso se anuncia sin sacar el foco.
- Los botones (el timbre y el «listo») son `button` nativos: se activan con `Enter` y `Space`; el shadow delega el foco (`delegatesFocus`).
- El cronómetro no se anuncia en cada tick (sería ruido): lo anuncia el aviso cuando hay retraso.

## Ejemplo avanzado

```html
<iswc-kds-board
  id="cocina"
  base="iswc-demo-kds"
  warning-minutes="8"
  bell
  sound
></iswc-kds-board>
<script>
  document.getElementById('cocina').addEventListener('iswc-kds-bell', (e) => {
    console.log('Timbre en', e.detail.station, 'por', e.detail.order);
  });
</script>
```

## Errores comunes

- Poner la comanda en `orders` sin su ítem: la comanda no sale en ninguna columna (una columna muestra los ítems de su estación).
- Olvidar `sentAt`: sin él no hay cronómetro ni aviso de retraso.
- Dejar `base` con el nombre de otra app: el tablero lee otra base de datos del navegador.

## Reglas para LLM

- Los datos vienen de la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado); la base manda sobre las propiedades.
- El «listo» se marca por comanda y estación (`markReady(orderId, stationId)`), no por comanda sola.
- Los minutos de la alerta son `warningMinutes` del tablero, salvo que la estación traiga los suyos.
- El timbre se emite aunque no suene (si `sound` está apagado): escucha `iswc-kds-bell`, no el sonido.

## Fuentes

- [JavaScript](./kds-board.ts)
- [Reglas del tablero](./utils/kds.ts)
- [CSS](./kds-board.scss)
- [Preview](./kds-board.json)
