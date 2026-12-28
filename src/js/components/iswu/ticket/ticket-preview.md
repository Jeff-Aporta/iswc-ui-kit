---
tag: iswc-ticket-preview
tags:
  - iswc-ticket-preview
category: ticket
status: public
source: ./ticket-preview.ts
style: ./ticket-preview.scss
preview: ./ticket-preview.json
---
# `<iswc-ticket-preview>`

## Propósito

La vista imprimible de la comanda o de la precuenta: los ítems, las notas y los totales, con la forma de un papel.

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`): estados, foco y eventos tipados.

## Cuándo usarlo

- La comanda que va a la cocina o a la barra (los ítems y sus notas).
- La precuenta que ve el cliente antes de pagar (los ítems, las notas y los totales).
- Cuando el ticket se lea de la base de datos del navegador (motor de DER) y no de las propiedades.

## Cuándo no usarlo

- Para cambiar los ítems del pedido: usa `<iswc-cart>` (es el estado de la venta).
- Para el cobro con el pago: la hoja de cobro (`<iswc-checkout-sheet>`) lo compose.
- Para un simple listado de precios: usa `<iswc-catalog-grid>`.

## Importación

```js
import './ticket-preview.js';
```

## Ejemplo mínimo

```html
<iswc-ticket-preview base="iswc-demo-ticket" currency="COP" decimals="0" variante="precuenta"></iswc-ticket-preview>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `ticket` | JSON | La cabecera de la comanda (la mesa, el comensal, la fecha, la nota, la propina). |
| `items` | JSON | Los ítems del ticket (`nombre`, `precio`, `cantidad`, `nota`, `descuento`, `comensal`). |
| `base` | string | La base de datos del navegador de la que se lee la comanda. Vacío = solo las propiedades. Por defecto `iswc-ticket-preview`. |
| `variante` | string | `comanda` (lo que va a la cocina) o `precuenta` (lo que va al cliente). Por defecto `precuenta`. |
| `negocio` | string | El nombre del negocio que va en la cabecera. |
| `currency` | string | Código de moneda ISO 4217. Por defecto `USD`. |
| `decimals` | number | Decimales del importe (0-6). Por defecto `2`. |
| `ticket-id` | string | El identificador de la comanda a leer de la base (vacío = la primera). |
| `imprimible` | boolean | Si se muestra el botón de imprimir. Por defecto, sí (el atributo, por presencia, solo lo enciende; para esconderlo se escribe la propiedad `imprimible = false`). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `ticket` | lectura/escritura | La cabecera de la comanda. |
| `items` | lectura/escritura | Los ítems del ticket. |
| `base` | lectura/escritura | La base de datos del navegador. |
| `variante` | lectura/escritura | La variante del ticket. |
| `negocio` | lectura/escritura | El nombre del negocio. |
| `currency` | lectura/escritura | La moneda. |
| `decimals` | lectura/escritura | Los decimales del importe. |
| `ticketId` | lectura/escritura | El identificador de la comanda leída. |
| `imprimible` | lectura/escritura | Si se muestra el botón de imprimir (no refleja al atributo). |
| `encabezadoDelTicket` | solo lectura | La cabecera que se ve (la de la base si la hay). |
| `itemsDelTicket` | solo lectura | Los ítems que se ven. |
| `totales` | solo lectura | El subtotal, el descuento, la propina y el total. |
| `vacio` | solo lectura | Si el ticket no tiene ítems. |
| `moneda` | solo lectura | La moneda del ticket (la de la cabecera si la tiene). |

### Slots

| Slot | Contenido |
| --- | --- |
| `header` | Lo que se pinta bajo la cabecera (el logo, por ejemplo). |
| `footer` | Lo que se pinta bajo los totales (la firma, por ejemplo). |
| `empty` | Lo que se pinta cuando el ticket no tiene ítems. |

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-ticket-load` | `{ comanda, items, variante }` | Se cargó la comanda (de la base de datos o de las propiedades). |
| `iswc-ticket-print` | `{ variante, total }` | Se pidió imprimir el ticket. |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `imprimir()` | Avisa con `iswc-ticket-print` y llama al imprimir del navegador (el botón lo hace). |

### CSS parts

| Part | Qué es |
| --- | --- |
| `base` | El papel (el contenedor de todo el ticket). |
| `cabecera` | La cabecera del ticket. |
| `titulo` | El título (la comanda o la precuenta, con su número). |
| `negocio` | El nombre del negocio. |
| `datos` | La fila de datos (mesa, comensal, canal, fecha). |
| `dato` | Cada dato de la cabecera. |
| `items` | La tabla de los ítems. |
| `item` | Cada fila de un ítem. |
| `item-cantidad` | La cantidad. |
| `item-nombre` | El nombre del ítem. |
| `item-comensal` | El comensal del ítem. |
| `item-importe` | El importe de la línea. |
| `item-nota` | La nota del ítem. |
| `notas` | El bloque de notas de la comanda. |
| `nota` | La nota de la comanda. |
| `totales` | El bloque de los totales. |
| `subtotal` | La fila del subtotal. |
| `descuento` | La fila del descuento. |
| `propina` | La fila de la propina. |
| `total` | La fila del total. |
| `total-etiqueta` | La etiqueta de cada total. |
| `total-valor` | El importe de cada total. |
| `vacio` | El aviso de ticket vacío. |
| `acciones` | La fila de acciones. |
| `imprimir` | El botón de imprimir. |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `empty` | El ticket no tiene ítems. |
| `loading` | Se está leyendo la base de datos del navegador. |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-ticket-border` | `--iswc-border` | El borde del papel y de las filas. |
| `--iswc-ticket-bg` | `--iswc-bg` | El fondo del papel. |
| `--iswc-ticket-text` | `--iswc-text` | El texto del ticket. |
| `--iswc-ticket-muted` | `--iswc-text-soft` | El texto secundario (las etiquetas, las notas). |
| `--iswc-ticket-radius` | `--iswc-radius-sm` | El radio del papel. |
| `--iswc-ticket-accent` | `--iswc-accent` | El anillo de foco del botón. |
| `--iswc-ticket-print-bg` | `#ffffff` | El fondo del ticket al imprimir. |
| `--iswc-ticket-print-text` | `#000000` | El texto del ticket al imprimir. |

## Comportamiento

1. **La base de datos manda**: si la base del navegador tiene la comanda, sus datos y sus ítems mandan sobre las propiedades `ticket` e `items`; si no hay comanda, se usan las propiedades.
2. **Los ítems se limpian**: un ítem sin nombre no vale; la cantidad es de una o más unidades y el precio y el descuento no son negativos.
3. **Los totales**: el subtotal es la suma de los ítems, el descuento suma los descuentos de los ítems y el del ticket, la propina se suma y el total es `subtotal − descuento + propina`.
4. **Las notas** de cada ítem se imprimen bajo su fila; la nota general de la comanda va en su propio bloque.
5. **El botón de imprimir** avisa con `iswc-ticket-print` y llama al imprimir del navegador; al imprimir solo sale el papel (el fondo de la página y los botones se van).
6. La lectura de la base de datos es asíncrona: hasta que llega, el componente avisa con el estado `loading`.

## Dependencias y componentes relacionados

- `<iswc-cart>` — el estado de la venta (aquí vive la aritmética de las líneas y sus totales).
- `<iswc-money-input>` — el campo de importe suelto (aquí vive el formato de la moneda).
- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).

## Accesibilidad

- El ticket es un `article` con su `aria-label` (la comanda o la precuenta con su número).
- Los ítems van en una tabla con `caption`, `thead` y `scope="col"`: la pantalla lectora anuncia la columna de cada celda.
- La cabecera es una lista de definiciones (`dl`): cada dato con su etiqueta.
- Los totales son `role="status"` con `aria-live="polite"`: el cambio del total se anuncia.
- El botón de imprimir es un `button` nativo (focuseable y activable con `Enter` y `Space`); el shadow delega el foco (`delegatesFocus`).

## Ejemplo avanzado

```html
<iswc-ticket-preview
  id="ticket"
  base="iswc-demo-ticket"
  negocio="Restaurante La Barra"
  variante="precuenta"
  currency="COP"
  decimals="0"
></iswc-ticket-preview>
<script>
  document.getElementById('ticket').addEventListener('iswc-ticket-print', (e) => {
    console.log('A imprimir:', e.detail.variante, e.detail.total);
  });
</script>
```

## Errores comunes

- Poner el importe en `value`: aquí los importes van en `items[].precio` (y el de la propina, en `ticket.propina`).
- Olvidar `decimals="0"` con una moneda sin decimales: el importe sale con decimales de más.
- Esperar que el componente guarde: es una vista; la comanda se guarda en la base de datos del navegador (la escribe la app).

## Reglas para LLM

- No calcules los totales a mano en el consumidor: usa `totales` o el detalle de `iswc-ticket-print`.
- La base de datos manda sobre las propiedades: si quieres que manden las props, deja `base` vacío.
- La moneda es un código ISO 4217 en mayúsculas ('COP', 'USD', 'EUR').
- Los ítems necesitan `nombre`; sin nombre, el ítem no se pinta.

## Fuentes

- [JavaScript](./ticket-preview.ts)
- [Reglas del ticket](./utils/ticket.ts)
- [CSS](./ticket-preview.scss)
- [Preview](./ticket-preview.json)
