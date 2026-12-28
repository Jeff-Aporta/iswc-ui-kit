---
tag: iswc-delivery-board
tags:
  - iswc-delivery-board
category: delivery
status: public
source: ./delivery-board.ts
style: ./delivery-board.scss
preview: ./delivery-board.json
---
# `<iswc-delivery-board>`

## Propósito

La bandeja de delivery: una columna por estado (recibido, en preparación, en camino y entregado), con el canal de cada pedido y la aceptación automática de los que llegan.

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`): estados, foco y eventos tipados.

## Cuándo usarlo

- La pantalla de despacho: los pedidos de delivery por estado, con su canal y su tiempo.
- Cuando los pedidos lleguen de varios canales (web, app, propio, teléfono) y haya que ver de dónde viene cada uno.
- Cuando la bandeja acepte sola los pedidos que llegan y avise de la aceptación.
- Cuando los pedidos se lean de la base de datos del navegador (motor de DER) y no de las propiedades.

## Cuándo no usarlo

- Para la comanda que ve el comensal o el mesero: usa `<iswc-ticket-preview>` (es el papel).
- Para el pedido en curso de la venta: usa `<iswc-cart>`.
- Para la cocina por estación: usa `<iswc-kds-board>` (son columnas por estación, no por estado de entrega).
- Para las zonas de despacho o los repartidores: eso son otras piezas (el mapa de zonas y la lista de repartidores).

## Importación

```js
import './delivery-board.js';
```

## Ejemplo mínimo

```html
<iswc-delivery-board base="iswc-demo-delivery" accept-mode="auto"></iswc-delivery-board>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `orders` | JSON | Los pedidos: `id`, `channel`, `client`, `address`, `zone`, `courier`, `state`, `note`, `total`, `deliveryCode`, `orderedAt`, `acceptedAt`, `dispatchedAt`, `deliveredAt`. |
| `items` | JSON | Los ítems de los pedidos: `id`, `orderId`, `name`, `quantity`, `note`. |
| `base` | string | La base de datos del navegador de la que se lee la bandeja. Vacío = solo las propiedades. Por defecto `iswc-delivery-board`. |
| `accept-mode` | string | Cómo se aceptan los pedidos: `auto` (solos, al llegar) o `manual` (con el botón). Por defecto `auto`. |
| `channel` | string | El canal que se ve (vacío = todos los canales). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `orders` | lectura/escritura | Los pedidos de la bandeja. |
| `items` | lectura/escritura | Los ítems de los pedidos. |
| `base` | lectura/escritura | La base de datos del navegador. |
| `acceptMode` | lectura/escritura | Cómo se aceptan los pedidos (`auto` o `manual`). |
| `channel` | lectura/escritura | El canal que se ve. |
| `ordersOfBoard` | solo lectura | Los pedidos que se ven. |
| `itemsOfBoard` | solo lectura | Los ítems que se ven. |
| `ordersOfState(state)` | método | Los pedidos de un estado (la columna). |
| `itemsOf(orderId)` | método | Los ítems de un pedido. |
| `empty` | solo lectura | Si no hay pedidos. |

### Slots

| Slot | Contenido |
| --- | --- |
| `empty` | Lo que se pinta cuando no hay pedidos. |
| `column` | Lo que se pinta bajo la cabecera de cada columna. |

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-delivery-load` | `{ orders }` | Se cargó la bandeja (de la base de datos o de las propiedades). |
| `iswc-delivery-accepted` | `{ order, channel, auto }` | Se aceptó un pedido (`auto` dice si lo aceptó la bandeja sola). |
| `iswc-delivery-moved` | `{ order, from, to }` | Un pedido cambió de estado. |
| `iswc-delivery-delivered` | `{ order, code }` | Un pedido quedó entregado. |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `acceptOrder(orderId, auto?)` | Acepta un pedido (lo pasa a «en preparación» y guarda el estado). |
| `dispatchOrder(orderId)` | Manda un pedido en camino (lo pasa a «en camino»). |
| `deliverOrder(orderId)` | Cierra un pedido como entregado. |
| `moveOrder(orderId)` | Mueve un pedido al estado que sigue en la bandeja. |

### CSS parts

| Part | Qué es |
| --- | --- |
| `base` | La bandeja (todo). |
| `aviso` | El aviso de la bandeja (la región `aria-live`). |
| `columns` | La fila de columnas. |
| `column` | Una columna (un estado). |
| `column-head` | La cabecera de la columna. |
| `column-title` | El nombre del estado. |
| `count` | El contador de pedidos de la columna. |
| `cards` | La lista de tarjetas de la columna. |
| `card` | Una tarjeta (un pedido). |
| `card-head` | La cabecera de la tarjeta (canal, cliente y cronómetro). |
| `channel` | El canal del pedido. |
| `client` | El cliente. |
| `timer` | El cronómetro (el tiempo desde el pedido). |
| `address` | La dirección de la entrega. |
| `meta` | La línea de datos (zona y repartidor). |
| `note` | La nota del pedido. |
| `items` | La lista de ítems de la tarjeta. |
| `item` | Un ítem. |
| `item-quantity` | La cantidad del ítem. |
| `item-name` | El nombre del plato. |
| `item-note` | La nota del ítem. |
| `actions` | La fila de acciones. |
| `accept` | El botón de «aceptar». |
| `dispatch` | El botón de «despachar». |
| `deliver` | El botón de «entregar». |
| `code` | El código de entrega. |
| `empty` | El aviso de bandeja vacía. |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `loading` | Se está leyendo la base de datos del navegador. |
| `empty` | No hay pedidos. |
| `auto` | La bandeja acepta sola los pedidos que llegan. |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-delivery-bg` | `--iswc-bg` | El fondo de las tarjetas. |
| `--iswc-delivery-surface` | `--iswc-bg-elev` | El fondo de las columnas. |
| `--iswc-delivery-text` | `--iswc-text` | El texto de la bandeja. |
| `--iswc-delivery-muted` | `--iswc-text-soft` | El texto secundario (la dirección, la zona, la nota). |
| `--iswc-delivery-border` | `--iswc-border` | El borde de las columnas y de las tarjetas. |
| `--iswc-delivery-radius` | `--iswc-radius-sm` | El radio de las columnas y de las tarjetas. |
| `--iswc-delivery-accent` | `--iswc-accent` | El borde de la tarjeta y el anillo de foco. |
| `--iswc-delivery-success` | `--iswc-color-success` | El borde del botón de «entregar». |

## Comportamiento

1. **La base de datos manda**: si la base del navegador tiene pedidos, sus datos mandan sobre las propiedades `orders` e `items`; si no hay nada, se usan las propiedades.
2. **Una columna por estado**: el orden de las columnas es recibido → en preparación → en camino → entregado, y dentro de cada una el pedido más antiguo va primero.
3. **El canal**: cada tarjeta muestra su canal (una pastilla en la cabecera) y la propiedad `channel` filtra la bandeja por canal.
4. **La aceptación automática**: con `accept-mode="auto"` (el defecto), cada pedido que llega a «recibido» se acepta solo: pasa a «en preparación», se guarda el estado en la base de datos y sale `iswc-delivery-accepted` con `auto: true`. Los pedidos que ya estaban cuando se abrió la bandeja NO se aceptan solos (se ven y se aceptan a mano).
5. **La aceptación a mano**: el botón «Aceptar» de la columna «Recibido» pasa el pedido a «en preparación» (con `auto: false`).
6. **El avance**: «Despachar» pasa el pedido a «en camino» y «Entregar» lo deja en «entregado» (con su código de entrega). Cada cambio guarda el estado en la base de datos y emite `iswc-delivery-moved`.
7. **La lectura**: cada cinco segundos la bandeja vuelve a leer la base de datos (por eso un pedido nuevo aparece solo).
8. La lectura de la base de datos es asíncrona: hasta que llega, el componente avisa con el estado `loading`.

## Dependencias y componentes relacionados

- `<iswc-kds-board>` — el tablero de la cocina (columnas por estación, no por estado de entrega).
- `<iswc-ticket-preview>` — el papel de la comanda.
- `<iswc-tag>` — la etiqueta del canal (la pastilla del canal es la misma idea).
- `<iswc-empty-state>` — el aviso de bandeja vacía.
- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).

## Accesibilidad

- Cada columna es una `section` con su `aria-label` (el nombre del estado) y su contador con su propia etiqueta.
- Las tarjetas son una lista (`ul`/`li`) y cada tarjeta es un `article` con su `aria-label` (el número del pedido).
- El aviso de la bandeja es `role="status"` con `aria-live="polite"`: la aceptación se anuncia sin sacar el foco.
- Los botones (aceptar, despachar y entregar) son `button` nativos: se activan con `Enter` y `Space`; el shadow delega el foco (`delegatesFocus`).
- El canal y el cronómetro llevan su `aria-label` (lo que se ve no basta para el lector de pantalla).

- Las columnas son una región desplazable: llevan `tabindex="0"` y su `aria-label` para que se pueda enfocar y recorrer con teclado.

## Ejemplo avanzado

```html
<iswc-delivery-board
  id="despacho"
  base="iswc-demo-delivery"
  accept-mode="auto"
  channel="web"
></iswc-delivery-board>
<script>
  document.getElementById('despacho').addEventListener('iswc-delivery-accepted', (e) => {
    console.log('Aceptado', e.detail.order, 'por', e.detail.channel, e.detail.auto ? '(solo)' : '(a mano)');
  });
</script>
```

## Errores comunes

- Poner el pedido en `orders` sin `orderedAt`: la tarjeta sale, pero sin cronómetro.
- Dejar `base` con el nombre de otra app: la bandeja lee otra base de datos del navegador.
- Esperar que los pedidos ya sembrados se acepten solos: con la aceptación automática solo se aceptan los que llegan DESPUÉS de abrir la bandeja.
- Poner el estado en español (`en preparación`, `entregado`): el componente lo entiende, pero el que se guarda en la base es el nombre del estado (`preparacion`, `entregado`).

## Reglas para LLM

- Los datos vienen de la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado); la base manda sobre las propiedades.
- Los estados son `received`, `preparing`, `onway` y `delivered` (el componente también entiende los nombres en español).
- La aceptación automática es la regla del defecto (`accept-mode="auto"`): el que llega a «recibido» se acepta solo y avisa con `iswc-delivery-accepted`.
- La bandeja NO manda los vídeos ni los avisos de la cadena: solo pinta y avisa con sus eventos.
- Cada cambio de estado se guarda en la base de datos: el anfitrión no tiene que guardarlo otra vez.

## Fuentes

- [JavaScript](./delivery-board.ts)
- [Reglas de la bandeja](./utils/delivery.ts)
- [CSS](./delivery-board.scss)
- [Preview](./delivery-board.json)
