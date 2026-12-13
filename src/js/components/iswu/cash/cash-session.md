---
tag: iswc-cash-session
tags:
  - iswc-cash-session
category: cash
status: public
source: ./cash-session.ts
style: ./cash-session.scss
preview: ./cash-session.json
---
# `<iswc-cash-session>`

## Propósito

El turno y la caja: abre el turno dejando el efectivo inicial, muestra los movimientos del turno y lo cierra con el cierre X y el cierre Z.

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`): estados, foco y eventos tipados.

## Cuándo usarlo

- La pantalla de apertura de turno: cuánto efectivo hay en caja al empezar.
- El cierre del turno: el cierre X (la caja) y el cierre Z (el turno con la lectura de todas las cajas).
- Cuando los movimientos del turno se lean de la base de datos del navegador (motor de DER) y no de las propiedades.

## Cuándo no usarlo

- Para contar el efectivo por denominación: usa `<iswc-cash-count>` (el conteo es otra pieza).
- Para cobrar una cuenta: usa `<iswc-checkout-sheet>` (el cobro no es el turno).
- Para los precios por franja horaria: usa `<iswc-shift-prices>`.

## Importación

```js
import './cash-session.js';
```

## Ejemplo mínimo

```html
<iswc-cash-session base="iswc-demo-cash" shift="T-1" register="C-1"></iswc-cash-session>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `base` | string | La base de datos del navegador donde se lee y se guarda la sesión (vacío = solo memoria). Por defecto `iswc-cash-session`. |
| `shift` | string | El id del turno. |
| `register` | string | El id de la caja que se está cerrando. |
| `opening` | number | El efectivo inicial (el dinero con el que se abre el turno). |
| `counted` | number | El efectivo contado (el dinero que hay en caja después del conteo). |
| `movements` | JSON | Los movimientos del turno (la semilla cuando la base de datos está vacía). |
| `currency` | string | La moneda de los importes. Por defecto `USD`. |
| `decimals` | number | Los decimales de los importes. Por defecto `2`. |
| `read-only` | boolean | Solo lectura: el turno no se puede abrir ni cerrar. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `base` | lectura/escritura | La base de datos del navegador. |
| `shift` | lectura/escritura | El id del turno. |
| `register` | lectura/escritura | El id de la caja. |
| `opening` | lectura/escritura | El efectivo inicial. |
| `counted` | lectura/escritura | El efectivo contado. |
| `movements` | lectura/escritura | Los movimientos del turno. |
| `currency` | lectura/escritura | La moneda de los importes. |
| `decimals` | lectura/escritura | Los decimales de los importes. |
| `readOnly` | lectura/escritura | Si el turno es de solo lectura. |
| `status` | lectura/escritura | Cómo está el turno: `closed` (sin abrir), `open`, `counting`, `closedX` o `closedZ`. |

| `turnMovements` | solo lectura | Los movimientos del turno (limpios). |
| `summary` | solo lectura | Los totales del turno (el inicial, las ventas, lo esperado y la diferencia). |
| `isOpen` | solo lectura | Si el turno está abierto. |
| `isClosed` | solo lectura | Si el turno ya está cerrado. |

### Slots

| Slot | Contenido |
| --- | --- |
| `footer` | Lo que se pinta al lado de los botones de cierre. |

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-cash-open` | `{ shift, register, opening, currency }` | Se abrió el turno (queda registrado el efectivo inicial). |
| `iswc-cash-opening-change` | `{ shift, register, opening, currency }` | Cambió el efectivo inicial (antes de abrir). |
| `iswc-cash-close-x` | `{ shift, register, summary, currency }` | Se cerró el turno con el cierre X. |
| `iswc-cash-close-z` | `{ shift, summary, registers, currency }` | Se cerró el turno con el cierre Z. |
| `iswc-cash-blocked` | `{ shift, register, reason }` | El turno no se pudo abrir ni cerrar (y por qué). |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `setOpening(amount)` | Pone el efectivo inicial (no puede ser negativo). |
| `setCounted(amount)` | Pone el efectivo contado (no puede ser negativo). |
| `open()` | Abre el turno (con el efectivo inicial). |
| `closeX()` | Cierra el turno de esta caja (el cierre X). |
| `closeZ(registers?)` | Cierra el turno con la lectura de las cajas (el cierre Z). |

### CSS parts

| Part | Qué es |
| --- | --- |
| `base` | El contenedor del componente. |
| `header` | La cabecera (el turno, la caja y el estado). |
| `header-title` | El título con el turno y la caja. |
| `status` | La pastilla del estado del turno. |
| `opening` | La fila del efectivo inicial. |
| `opening-field` | El campo del efectivo inicial. |
| `movements` | El bloque de los movimientos del turno. |
| `movement` | Un movimiento del turno. |
| `movement-type` | La clase del movimiento (venta, pago, ingreso o egreso). |
| `movement-amount` | El importe del movimiento. |
| `totals` | El bloque de los totales. |
| `total` | Un total. |
| `total-label` | La etiqueta del total. |
| `total-value` | El valor del total. |
| `count` | La fila del efectivo contado. |
| `count-field` | El campo del efectivo contado. |
| `difference` | La diferencia entre lo contado y lo esperado. |
| `actions` | La fila de los botones de cierre. |
| `action` | Un botón (abrir, cierre X o cierre Z). |
| `notice` | Los avisos del turno. |
| `empty` | El aviso de que el turno no tiene movimientos. |
| `footer` | Lo que se pinta al lado de los botones. |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `loading` | Está leyendo la base de datos del navegador. |
| `open` | El turno está abierto. |
| `closed` | El turno se cerró (con X o con Z). |
| `balanced` | El conteo cuadra con lo esperado. |
| `difference` | Hay diferencia entre lo contado y lo esperado. |
| `readonly` | El turno es de solo lectura. |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-cash-bg` | `var(--iswc-bg)` | El fondo de las filas. |
| `--iswc-cash-surface` | `var(--iswc-bg-elev)` | El fondo de las tarjetas (movimientos y totales). |
| `--iswc-cash-text` | `var(--iswc-text)` | El color del texto. |
| `--iswc-cash-muted` | `var(--iswc-text-soft)` | El color del texto tenue. |
| `--iswc-cash-border` | `var(--iswc-border)` | El color de los bordes. |
| `--iswc-cash-radius` | `var(--iswc-radius-sm)` | El radio de las esquinas. |
| `--iswc-cash-accent` | `var(--iswc-accent)` | El color de acento (los botones de abrir y de cierre Z). |
| `--iswc-cash-success` | `var(--iswc-color-success)` | El color del turno abierto y del conteo que cuadra. |
| `--iswc-cash-danger` | `var(--iswc-color-danger)` | El color de la diferencia. |

## Comportamiento

- El turno tiene tres pasos: **abrir** (con el efectivo inicial), **contar** (el efectivo contado) y **cerrar**.
- El efectivo esperado es el efectivo inicial MÁS las ventas en efectivo, los ingresos de caja, MENOS los egresos de caja. Los pagos de otros medios (tarjeta o transferencia) NO son efectivo: no suman al esperado.
- La diferencia es el efectivo contado MENOS el efectivo esperado. Si es cero, el conteo cuadra.
- El **cierre X** cierra la caja de este turno. El **cierre Z** cierra el turno con la lectura de todas las cajas.
- Un turno cerrado no se puede volver a abrir ni a cerrar: el componente avisa con `iswc-cash-blocked` y dice por qué.
- El efectivo inicial tiene que ser mayor que cero para abrir el turno.

## Integración con formularios

El componente NO es un control de formulario: no tiene `name` ni `value`. Los importes se escriben en el `<iswc-money-input>` del catálogo (se reusa, no se reimplementa).

## Dependencias y componentes relacionados

- `<iswc-money-input>` — el campo de importe del catálogo (el efectivo inicial y el contado).
- `<iswc-cash-count>` — el conteo de efectivo por denominación (el arqueo).
- `<iswc-checkout-sheet>` — la hoja de cobro (las ventas del turno).

## Accesibilidad

- El estado del turno se pinta como texto (no solo con color) y los estados CSS son `:state()`.
- La diferencia se anuncia con `role="status"` y `aria-live="polite"`.
- Los botones son `<button type="button">` (se activan con Enter y con Espacio) y el foco se ve con `:focus-visible`.
- Los campos de importe son los del catálogo (`<iswc-money-input>`), con etiqueta y ayuda.

## Ejemplo avanzado

```html
<iswc-cash-session
  id="turno"
  base="iswc-demo-cash"
  shift="T-1"
  register="C-1"
  currency="COP"
  decimals="0"
></iswc-cash-session>
<script>
  const turno = document.querySelector('#turno');
  turno.addEventListener('iswc-cash-open', (e) => console.log('se abre con', e.detail.opening));
  turno.addEventListener('iswc-cash-close-x', (e) => console.log('cierre X', e.detail.summary));
  turno.addEventListener('iswc-cash-close-z', (e) => console.log('cierre Z', e.detail.registers));
</script>
```

## Errores comunes

- Dejar el `shift` o el `register` vacíos: el turno avisa con `iswc-cash-blocked` y no se abre.
- Poner el efectivo inicial en cero: no se puede abrir el turno (sin base no hay arqueo posible).
- Esperar que el cierre Z calcule lo contado de cada caja: el que llama a `closeZ()` le pasa la lectura de las cajas.
- Confundir el pago con tarjeta con efectivo: los pagos de otros medios no suman al efectivo esperado.

## Reglas para LLM

- Los datos vienen de la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado); la base manda sobre la propiedad `movements`.
- Las entidades son `sesion_caja` (la fila del turno) y `movimiento_caja` (los movimientos, con `turnoId`).
- Los tipos de movimiento son `sale`, `payment`, `in` y `out`; lo que no se reconoce se trata como ingreso de caja.
- Los importes nunca son negativos: el efectivo inicial y el contado se acotan en cero.
- El componente NO publica en YouTube ni manda avisos: solo pinta y avisa con sus eventos.

## Fuentes

- [JavaScript](./cash-session.ts)
- [Reglas del turno](./utils/cash-session.ts)
- [CSS](./cash-session.scss)
- [Preview](./cash-session.json)
