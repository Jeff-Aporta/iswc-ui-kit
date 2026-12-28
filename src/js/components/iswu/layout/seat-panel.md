---
tag: iswc-seat-panel
tags:
  - iswc-seat-panel
category: layout
status: public
source: ./seat-panel.ts
style: ./seat-panel.scss
preview: ./seat-panel.json
---
# `<iswc-seat-panel>`

## Propósito

El panel de una mesa: la abre y la cierra, le asigna el garzón y lista los comensales con su cuenta. Es la pieza
que va en la ficha de una mesa abierta (el maestro de mesas y el detalle de la mesa elegida).

La mesa, sus comensales, sus cuentas y los garzones viven en la base de datos del navegador (motor de DER, por CDN
con el SHA pinado): la base manda sobre los atributos.

## Cuándo usarlo

- La ficha de una mesa abierta: su estado, su garzón, sus comensales y lo que tiene cada uno.
- El maestro de mesas: al elegir una mesa, el panel de esa mesa.
- Cuando hay que abrir o cerrar una mesa desde la propia pieza (sin pasar por otro formulario).

## Cuándo no usarlo

- La pastilla de una mesa para elegirla: esa es otra pieza (`<iswc-table-chip>`).
- El plano del salón con las mesas arrastrables: esa es otra pieza (`<iswc-floor-plan>`).
- La hoja de cobro (la forma de pago, la propina y el descuento): esa es otra pieza (`<iswc-checkout-sheet>`).

## Importación

```js
import './seat-panel.js';
```

## Ejemplo mínimo

```html
<iswc-seat-panel base="salon" mesa="m2"></iswc-seat-panel>
```

## API

### Atributos y propiedades

| Atributo / prop | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `base` | string | `iswc-seat-panel` | Nombre de la base DER donde se lee y se guarda. |
| `mesa` | string | — | El id de la mesa del panel (vacío = la mesa sin id). |
| `numero` | string | — | El número de la mesa (vacío = no se dice; la base manda). |
| `sector` | string | — | El sector de la mesa (vacío = no se dice; la base manda). |
| `garzones` | `Garzon[]` (JSON) | `[]` | Los garzones que se pueden asignar (la base manda). |
| `comensales` | `ComensalPanel[]` (JSON) | `[]` | Los comensales de la mesa (la base manda). |
| `cuentas` | `LineaCuenta[]` (JSON) | `[]` | Las líneas de la cuenta de cada comensal (la base manda). |
| `currency` | string | `USD` | La moneda de las cuentas. |
| `decimals` | number | `2` | Los decimales de las cuentas. |
| `mesaActual` | `MesaPanel` (lectura) | — | La mesa que se ve. |
| `comensalesDelPanel` | `ComensalPanel[]` (lectura) | — | Los comensales que se ven. |
| `cuentasDelPanel` | `CuentaComensal[]` (lectura) | — | La cuenta de cada comensal (con lo que suman sus líneas). |
| `garzonesDelPanel` | `Garzon[]` (lectura) | — | Los garzones que se ven. |
| `totalMesa` | number (lectura) | — | Lo que hay que cobrar en la mesa (todas las cuentas juntas). |

### Tipos

| Tipo | Campos |
| --- | --- |
| `MesaPanel` | `id`, `numero`, `capacidad`, `sector`, `estado`, `garzonId`. |
| `ComensalPanel` | `id`, `nombre`. |
| `LineaCuenta` | `id`, `comensalId`, `nombre`, `precio`, `cantidad`, `descuento`. |
| `Garzon` | `id`, `nombre`. |
| `CuentaComensal` | `id`, `nombre`, `lineas`, `importe`. |
| `EstadoMesaPanel` | `libre`, `ocupada`. |

### Custom states

| Estado | Uso |
| --- | --- |
| `abierta` | La mesa está abierta (`:state(abierta)`). |
| `cerrada` | La mesa está cerrada (`:state(cerrada)`). |
| `vacia` | La mesa no tiene comensales (`:state(vacia)`). |

### Events

| Evento | Detail |
| --- | --- |
| `iswc-seat-panel-open` | `{ mesa, garzon }` — se abrió la mesa. |
| `iswc-seat-panel-close` | `{ mesa, total }` — se cerró la mesa (con lo que había que cobrar). |
| `iswc-seat-panel-garzon` | `{ mesa, garzon }` — se asignó el garzón. |
| `iswc-seat-panel-change` | `{ mesa, estado, garzon, comensales, total }` — cambió el panel. |

### Slots

No tiene slots: la mesa, sus comensales, sus cuentas y los garzones llegan de la base de datos.

### CSS Parts

| Part | Elemento |
| --- | --- |
| `base` | La caja del panel. |
| `cabecera` | La cabecera (la pastilla de la mesa y las acciones). |
| `mesa` | La pastilla de la mesa (`<iswc-table-chip>`). |
| `acciones` | La fila de acciones (abrir y cerrar). |
| `abrir` | El botón de abrir la mesa. |
| `cerrar` | El botón de cerrar la mesa. |
| `garzones` | La fila de los garzones. |
| `garzon` | El botón de un garzón. |
| `comensales` | La lista de comensales. |
| `comensal` | La fila de un comensal. |
| `nombre` | El nombre del comensal. |
| `cuenta` | La cuenta del comensal (el importe). |
| `total` | El total de la mesa. |

### CSS custom properties

| Propiedad | Default | Notas |
| --- | --- | --- |
| `--iswc-seat-panel-*` | — | La pieza no declara propiedades propias: usa las del kit (`--iswc-control-height`, `--iswc-radius-sm`, `--iswc-color-brand`…). |

## Comportamiento

- La cabecera muestra la mesa con la pastilla (`<iswc-table-chip>`): su número, su sector y su estado.
- Con la mesa cerrada se ve el botón de abrir; con la mesa abierta, el de cerrar.
- Los garzones son botones: el que atiende la mesa va marcado (`aria-pressed="true"`); al elegirlo se guarda y se
  avisa con `iswc-seat-panel-garzon`.
- Los comensales se listan con la cuenta de cada uno (la suma de sus líneas, con las reglas del carrito) y debajo
  va el total de la mesa.
- Abrir y cerrar guardan el estado de la mesa en la base de datos del navegador.
- Con el atributo `mesa` (el id de la mesa), el panel lee esa mesa, sus comensales, sus cuentas y los garzones de la
  base de datos del navegador; si no la encuentra, se queda con las semillas de los atributos.

## Dependencias y componentes relacionados

- [`<iswc-table-chip>`](./table-chip.md) — la pastilla de la mesa (la que lleva la cabecera de este panel).
- [`<iswc-floor-plan>`](./floor-plan.md) — el plano del salón (las mesas arrastrables, su estado y su sector).
- [`<iswc-cart>`](../cart/cart.md) — el carrito (de aquí salen las reglas de la cuenta: `importeDeLinea` y
  `calcularTotales`).

## Accesibilidad

- El panel es una sección con su nombre (la mesa) y las partes con su `role` (`group` para los garzones, `list` para
  los comensales).
- Abrir, cerrar y elegir garzón son botones: se recorren con el `Tab` y se activan con `Intro` o `Espacio`.
- El garzón que atiende la mesa se marca con `aria-pressed`, no solo con el color.
- La cuenta de cada comensal lleva su `aria-label` (el nombre de quien es la cuenta); el total se anuncia con
  `role="status"` y `aria-live="polite"`.

## Ejemplo avanzado

```html
<iswc-seat-panel base="salon" mesa="m2"></iswc-seat-panel>
```

```js
panel.addEventListener('iswc-seat-panel-close', (e) => cobrar(e.detail.total));
```

## Errores comunes

- Confundir `mesa` (el id de la fila) con `numero` (lo que ve la persona): `numero` es el número de la mesa.
- Esperar que las semillas (los atributos JSON) ganen a la base: la base manda (igual que en el plano del salón).
- Poner la cuenta de un comensal como un texto: la cuenta se suma con las reglas del carrito (`importeDeLinea`).

## Reglas para LLM

- Los estados de la mesa son `libre` y `ocupada`: nada más.
- La cuenta de cada comensal se calcula con las reglas del carrito; no se reimplementa la suma.
- El panel guarda el estado y el garzón de la mesa; no guarda los comensales ni las cuentas.
- Los botones de abrir y cerrar se alternan según el estado de la mesa.

## Fuentes

- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).
