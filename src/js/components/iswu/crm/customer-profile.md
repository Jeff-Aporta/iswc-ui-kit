---
tag: iswc-customer-profile
tags:
  - iswc-customer-profile
category: crm
status: public
source: ./customer-profile.ts
style: ./customer-profile.scss
preview: ./customer-profile.json
---
# `<iswc-customer-profile>`

## Propósito

La ficha del cliente: sus datos, el historial de compra, los canjes y el valor acumulado.

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`): estados, foco y eventos tipados.

## Cuándo usarlo

- La pantalla de ficha de un cliente (datos, compras, canjes y valor acumulado).
- Cuando el historial tiene que estar en la MISMA base de datos del resto de la app (motor de DER del navegador).
- Cuando el valor acumulado NO debe contar las compras anuladas o canceladas.

## Cuándo no usarlo

- Para buscar un cliente: usa `<iswc-btn-ref>` (el buscador con alta).
- Para elegir la audiencia de una promoción: usa `<iswc-segment-picker>`.
- Para el listado de cupones con su historial de canje: usa `<iswc-coupon-list>`.

## Importación

```js
import './customer-profile.js';
```

## Ejemplo mínimo

```html
<iswc-customer-profile customer="C-1" base="iswc-demo-crm"></iswc-customer-profile>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `base` | string | La base de datos del navegador de la que se lee la ficha. Vacío = solo las propiedades. Por defecto `iswc-customer-profile`. |
| `customer` | string | El id del cliente que se muestra (vacío = el primero de la base de datos). |
| `currency` | string | La moneda de los importes. Por defecto `USD`. |
| `decimals` | number | Los decimales de los importes. Por defecto `2`. |
| `customer-data` | json | El cliente (la semilla cuando la base de datos está vacía): `{"id":"C-1","name":"…","document":"…","phone":"…","email":"…","group":"…","since":"…"}`. |
| `orders` | json | Las compras del historial (la semilla cuando la base de datos está vacía): `[{"id":"O-1","customerId":"C-1","date":"…","total":100,"state":"pagada"}]`. |
| `redemptions` | json | Los canjes (la semilla cuando la base de datos está vacía): `[{"id":"R-1","customerId":"C-1","coupon":"…","date":"…","value":10,"state":"canjeado"}]`. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `customerData` | lectura/escritura | El cliente (la semilla). |
| `orders` | lectura/escritura | Las compras del historial (la semilla). |
| `redemptions` | lectura/escritura | Los canjes (la semilla). |
| `base` | lectura/escritura | La base de datos del navegador. |
| `customer` | lectura/escritura | El id del cliente que se muestra. |
| `currency` | lectura/escritura | La moneda de los importes. |
| `decimals` | lectura/escritura | Los decimales de los importes. |
| `profile` | solo lectura | El cliente que se muestra (`null` si no hay). |
| `history` | solo lectura | Las compras del historial (de la más nueva a la más antigua). |
| `redemptionsList` | solo lectura | Los canjes (del más nuevo al más antiguo). |
| `totalValue` | solo lectura | El valor acumulado (las compras anuladas no suman). |
| `redeemedTotal` | solo lectura | El valor de los canjes que cuentan. |
| `orderCount` | solo lectura | Cuántas compras hay. |
| `redemptionCount` | solo lectura | Cuántos canjes hay. |

### Slots

| Slot | Contenido |
| --- | --- |
| — | El componente no tiene slots (los datos los pone la base de datos o las propiedades). |

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-customer-load` | `{ customer, orders, redemptions, totalValue }` | Los datos se cargaron. |
| `iswc-customer-order` | `{ id, date, total, currency }` | Se eligió una compra del historial. |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `pickOrder(id)` | Elige una compra del historial (su botón lo hace). |

### CSS parts

| Part | Qué es |
| --- | --- |
| `base` | La caja de la ficha. |
| `header` | La cabecera (el nombre y el documento). |
| `name` | El nombre del cliente. |
| `document` | El documento del cliente. |
| `contact` | La lista de datos de contacto. |
| `fact` | Un dato de contacto. |
| `fact-label` | La etiqueta del dato. |
| `fact-value` | El valor del dato. |
| `totals` | La fila de los totales. |
| `total` | Un total. |
| `total-label` | La etiqueta del total. |
| `total-value` | El valor del total. |
| `history` | La sección del historial de compra. |
| `history-title` | El título del historial. |
| `purchase` | Una compra del historial. |
| `purchase-date` | La fecha de la compra. |
| `purchase-total` | El total de la compra. |
| `purchase-state` | El aviso de compra anulada. |
| `redemptions` | La sección de canjes. |
| `redemption-title` | El título de los canjes. |
| `redemption` | Un canje. |
| `redemption-coupon` | El cupón canjeado. |
| `redemption-value` | El valor del canje. |
| `empty` | El aviso de que no hay compras o no hay canjes. |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `loading` | Está leyendo la base de datos del navegador. |
| `empty` | No hay cliente que mostrar. |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-customer-bg` | `--iswc-bg` | El fondo de la ficha. |
| `--iswc-customer-surface` | `--iswc-bg-elev` | El fondo de los totales, de las compras y de los canjes. |
| `--iswc-customer-text` | `--iswc-text` | El texto. |
| `--iswc-customer-muted` | `--iswc-text-soft` | El texto de las etiquetas y de los avisos. |
| `--iswc-customer-border` | `--iswc-border` | El borde de la ficha y de las filas. |
| `--iswc-customer-radius` | `--iswc-radius-sm` | El radio de la ficha y de las filas. |
| `--iswc-customer-accent` | `--iswc-accent` | El color de acento (el foco y el borde al pasar por encima). |
| `--iswc-customer-ko` | `--iswc-color-danger` | El color del aviso de compra anulada. |

### Integración con formularios

El componente NO es un control de formulario: la ficha se lee de la base de datos del navegador (motor de DER), no del `FormData` de la página.

## Comportamiento

1. **La ficha** muestra el nombre y el documento del cliente, y sus datos de contacto (teléfono, correo, grupo y desde cuándo es cliente).
2. **El historial de compra** son las compras de ESE cliente (las de los demás clientes no salen), de la más nueva a la más antigua.
3. **Los canjes** son los canjes de ESE cliente (también del más nuevo al más antiguo).
4. **El valor acumulado** es la suma de los totales de las compras que CUENTAN: una compra anulada, cancelada o reembolsada NO suma.
5. **La base de datos manda**: si la base tiene clientes, la ficha se pinta con ellos (y las propiedades ya no la cambian). Sin base de datos (o con `base` vacío), se pinta lo que llega en las propiedades.
6. **El cliente que se muestra**: con `customer` se elige uno por su id; sin `customer`, sale el primero de la base de datos.
7. **Las compras se pueden elegir**: cada compra es un botón que suelta `iswc-customer-order` (con su id, su fecha, su total y la moneda).
8. **Los estados**: la ficha avisa con `iswc-customer-load` cuando los datos están (con cuántas compras, cuántos canjes y el valor acumulado).

## Dependencias y componentes relacionados

- `<iswc-btn-ref>` — el buscador de clientes (para elegir a quién se abre la ficha).
- `<iswc-money-input>` — el campo de importe del catálogo (para los importes sueltos).
- `<iswc-person>` — la persona con su avatar (para el nombre y su detalle).
- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).

## Accesibilidad

- El shadow delega el foco (`delegatesFocus`): el foco entra en la primera compra del historial.
- La ficha es semántica: `<header>` con el nombre, `<dl>` con los datos de contacto y con los totales, `<section>` con `<h4>` para el historial y para los canjes, y `<ul>` con las filas.
- Cada compra es un `<button>` con su `aria-label` («Compra del 3 de ene por $120.000»), así que el lector de pantalla oye qué es y cuánto costó.
- Las compras anuladas se dicen con TEXTO («Anulada»), no solo con color.
- El estado «no hay cliente» se dice con texto, no con una caja vacía.

## Ejemplo avanzado

```html
<iswc-customer-profile id="ficha" customer="C-1" base="iswc-demo-crm" currency="COP" decimals="0"></iswc-customer-profile>
<script>
  document.getElementById('ficha').addEventListener('iswc-customer-load', (e) => {
    console.log('Valor acumulado', e.detail.totalValue);
  });
  document.getElementById('ficha').addEventListener('iswc-customer-order', (e) => {
    console.log('Compra elegida', e.detail.id, e.detail.total);
  });
</script>
```

## Errores comunes

- Poner en `orders` un JSON que no es un array: la pieza se queda sin compras (y lo dice).
- Contar una compra anulada en el valor acumulado: NO suma (es lo que hace la pieza a propósito).
- Esperar el historial de un cliente que no es el del atributo `customer`: la ficha se pinta con el que se pide; si no existe, sale el aviso de que no hay cliente.
- Dejar `base` con el nombre de otra base que use otras tablas: el motor de DER del navegador no admite dos conexiones con tablas distintas en la misma base.

## Reglas para LLM

- Los datos vienen de la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado) o de las propiedades `customerData`, `orders` y `redemptions`; la base manda.
- El valor acumulado NO cuenta las compras anuladas, canceladas ni reembolsadas.
- Los eventos son `iswc-customer-load` y `iswc-customer-order`.
- La pieza es de LECTURA: no escribe nada en la base de datos.

## Fuentes

- [JavaScript](./customer-profile.ts)
- [Reglas de la ficha](./utils/customer-profile.ts)
- [CSS](./customer-profile.scss)
- [Preview](./customer-profile.json)
